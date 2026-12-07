import { eq, sql } from "drizzle-orm";
import { schema, type Tx } from "@/server/db";
import type { TicketStatus } from "@/server/db/schema";
import { audit, type Actor } from "@/server/audit";
import { AppError, NotFoundError } from "@/server/errors";
import { emitWebhook } from "@/server/notify";
import { completeTimers, pauseTeamTimers, resumeTeamTimers } from "@/server/services/sla";
import { loadCalendar } from "@/server/work-calendar";
import { fmtIso } from "@/lib/labels";

export type TicketRow = typeof schema.tickets.$inferSelect;

/**
 * Aturan transisi status (PRD §7.4). Kunci = status asal, nilai = status tujuan yang sah.
 * Service tingkat atas memeriksa SIAPA yang boleh memicu; tabel ini menjaga urutan alur.
 */
const TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  DRAFT: ["NEW"],
  NEW: ["TRIAGE", "CANCELLED", "NEED_INFO", "ANALYSIS"],
  TRIAGE: ["NEED_INFO", "ANALYSIS", "CLOSED", "CANCELLED"],
  NEED_INFO: ["NEW", "TRIAGE", "ANALYSIS", "CANCELLED"],
  ANALYSIS: ["NEED_INFO", "IN_DEVELOPMENT", "SCOPE_DRAFTING", "CLOSED", "CANCELLED"],
  // Ruang lingkup CR di tiket (PRD v1.7 §7.4, §11.1–11.2). Kembali ke SCOPE_WAITING_APPROVAL / SCOPE_DRAFTING dari
  // SCOPE_APPROVED / WAITING_CREDIT = Batalkan Persetujuan / Minta Revisi (DSSP) atau edit tim yang wajib disetujui ulang.
  SCOPE_DRAFTING: ["SCOPE_WAITING_APPROVAL", "DISPUTE", "CANCELLED"],
  SCOPE_WAITING_APPROVAL: ["SCOPE_APPROVED", "SCOPE_DRAFTING", "DISPUTE", "CANCELLED"],
  SCOPE_APPROVED: ["IN_DEVELOPMENT", "WAITING_CREDIT", "SCOPE_WAITING_APPROVAL", "SCOPE_DRAFTING", "CANCELLED"],
  DISPUTE: ["SCOPE_APPROVED", "SCOPE_DRAFTING", "CLOSED", "CANCELLED"],
  WAITING_CREDIT: ["IN_DEVELOPMENT", "SCOPE_WAITING_APPROVAL", "SCOPE_DRAFTING", "CANCELLED"],
  // → CLOSED: Bug yang ternyata sudah normal / bukan bug - Jawab & Tutup + konfirmasi PIC (PRD §11.5a).
  IN_DEVELOPMENT: ["UAT", "TERMINATED", "CLOSED"],
  UAT: ["IN_DEVELOPMENT", "READY_RELEASE", "TERMINATED", "CLOSED"],
  READY_RELEASE: ["CLOSED", "TERMINATED"],
  CLOSED: [],
  CANCELLED: [],
  TERMINATED: [],
};

/** Status di mana SLA tim berhenti (PRD §7.5). */
export const PAUSING: TicketStatus[] = ["NEED_INFO", "SCOPE_WAITING_APPROVAL", "UAT", "WAITING_CREDIT"];
export const FINAL_STATUSES: TicketStatus[] = ["CLOSED", "CANCELLED", "TERMINATED"];

export function canTransition(from: TicketStatus, to: TicketStatus) {
  return TRANSITIONS[from].includes(to);
}

export async function getTicketForUpdate(tx: Tx, id: number): Promise<TicketRow> {
  const [t] = await tx.select().from(schema.tickets).where(eq(schema.tickets.id, id)).for("update");
  if (!t || t.deletedAt) throw new NotFoundError("Tiket tidak ditemukan.");
  return t;
}

export async function getTicketByNumber(tx: Tx, number: string): Promise<TicketRow> {
  const [t] = await tx.select().from(schema.tickets).where(eq(schema.tickets.number, number));
  if (!t || t.deletedAt) throw new NotFoundError(`Tiket ${number} tidak ditemukan.`);
  return t;
}

/**
 * Ubah status tiket + timeline + audit + SLA + webhook. Semua perubahan status lewat fungsi ini.
 */
export async function transition(
  tx: Tx,
  t: TicketRow,
  to: TicketStatus,
  actor: Actor,
  opts: { note?: string; closeReason?: string; force?: boolean; extra?: Partial<TicketRow> } = {},
): Promise<TicketRow> {
  const from = t.status;
  if (from === to && !opts.extra) return t;
  if (from !== to && !opts.force && !canTransition(from, to)) {
    throw new AppError(`Status tiket ${t.number} tidak bisa diubah dari ${from} ke ${to}.`, 409, "invalid_transition");
  }
  const now = new Date();
  const patch: Partial<TicketRow> = {
    ...opts.extra,
    status: to,
    updatedAt: now,
    updatedBy: actor.userId,
  };
  if (to === "NEED_INFO") patch.statusBeforeInfo = from;
  if (FINAL_STATUSES.includes(to)) {
    patch.closedAt = now;
    if (opts.closeReason) patch.closeReason = opts.closeReason;
  }
  const [updated] = await tx.update(schema.tickets).set(patch).where(eq(schema.tickets.id, t.id)).returning();

  if (from !== to) {
    await tx.insert(schema.ticketEvents).values({ ticketId: t.id, actorId: actor.userId, fromStatus: from, toStatus: to, note: opts.note ?? opts.closeReason ?? null });
    await audit(tx, actor, { module: "Tiket", entity: "ticket", entityId: t.number, action: "update", oldValue: { status: from }, newValue: { status: to, note: opts.note ?? opts.closeReason } });
    await emitWebhook(tx, "ticket.status_changed", { number: t.number, from, to, at: now.toISOString() });

    // SLA tim: jeda / lanjut / selesai.
    if (FINAL_STATUSES.includes(to)) {
      await completeTimers(tx, t.id, undefined, now);
    } else {
      const pause = PAUSING.includes(to) || updated.customerSideIssue;
      if (pause && !PAUSING.includes(from)) await pauseTeamTimers(tx, t.id, now);
      if (!pause && (PAUSING.includes(from) || t.customerSideIssue)) await resumeTeamTimers(tx, t.id, await loadCalendar(tx), now);
    }
  }
  return updated;
}

/**
 * Jenis pesan diskusi. `scope` = kartu Ruang Lingkup (diajukan / diedit), `scope_decision` = keputusan DSSP / L4 atas
 * suatu versi, `mandays` = mandays & jadwal dari developer (PRD §11.1–11.2), `cancel` = alasan pembatalan.
 */
export type MessageKind = "comment" | "system" | "uat_note" | "follow_up" | "answer" | "info_request" | "cancel" | "scope" | "scope_decision" | "mandays";

/** Pesan di thread tiket. `authorId: null` = pesan sistem. */
export async function postMessage(
  tx: Tx,
  ticketId: number,
  body: string,
  opts: { authorId: string | null; internal?: boolean; kind?: MessageKind; scopeId?: number } = { authorId: null },
) {
  const [m] = await tx
    .insert(schema.ticketMessages)
    .values({ ticketId, authorId: opts.authorId, body, isInternal: opts.internal ?? false, kind: opts.kind ?? "comment", scopeId: opts.scopeId ?? null })
    .returning();
  return m;
}

/**
 * Nomor berikutnya dari tabel `counters` (atomic UPDATE … RETURNING).
 * Tiket: `C-YYMM/NNNN` - YYMM dari Tgl Lapor, NNNN berjalan & tidak reset per bulan (PRD §7.7).
 */
export async function nextNumber(tx: Tx, key: "ticket"): Promise<number> {
  const [r] = await tx
    .insert(schema.counters)
    .values({ key, value: 1 })
    .onConflictDoUpdate({ target: schema.counters.key, set: { value: sql`${schema.counters.value} + 1` } })
    .returning({ value: schema.counters.value });
  return r.value;
}

const yymm = (d: Date) => fmtIso(d).slice(2, 7).replace("-", "");

export async function nextTicketNumber(tx: Tx, reportedAt: Date) {
  const n = await nextNumber(tx, "ticket");
  return `C-${yymm(reportedAt)}/${String(n).padStart(4, "0")}`;
}
