import { and, asc, desc, eq, isNotNull, ne } from "drizzle-orm";
import { z } from "zod";
import { db, schema, type Tx } from "@/server/db";
import type { ScopeDecision, TicketStatus } from "@/server/db/schema";
import { audit, SYSTEM_ACTOR, type Actor } from "@/server/audit";
import { actorOf, can, isCustomer, requirePermission, type Viewer } from "@/server/access";
import { AppError, ForbiddenError, NotFoundError, assert } from "@/server/errors";
import { emitWebhook, links, notify, orgApprovers, teamByLevel, type Recipient } from "@/server/notify";
import { getSetting } from "@/server/settings";
import { createCardForTicket } from "@/server/services/board";
import { allocateTicket, getBalance, unallocateTicket } from "@/server/services/credit";
import { completeTimers, startTimer } from "@/server/services/sla";
import { getTicketForUpdate, postMessage, transition, type TicketRow } from "@/server/services/ticket-core";
import { canSeeTicket, notifyInDev } from "@/server/services/tickets";
import { dayMinutes, loadCalendar } from "@/server/work-calendar";
import { fmtLongDate, fmtMandays } from "@/lib/labels";

/**
 * Ruang lingkup CR di dalam tiket - pengganti MoU (PRD v1.7 §11.1–11.2, §11.5).
 *
 * - L2 menyusun & mengajukan; kartu Ruang Lingkup tampil di Diskusi (pesan `kind = 'scope'`).
 * - PIC tiket / Approver DSSP: Setujui · Minta Revisi · Batalkan Persetujuan - hanya sebelum Under Development.
 * - L2/L3 bisa mengedit kapan saja → versi baru + catatan wajib. Edit atas ruang lingkup yang SUDAH disetujui
 *   (belum Under Development) wajib disetujui ulang DSSP (keputusan 07-12-2026).
 * - Mandays & jadwal ditentukan developer (L3) setelah disetujui, tanpa persetujuan customer; terkunci sejak
 *   Under Development (keputusan 07-12-2026). Menyimpan mandays memicu cek saldo → Under Development / Menunggu Kredit.
 * - Persetujuan tanpa batas waktu: tidak ada tutup otomatis, hanya pengingat WA mingguan (jobs.ts).
 */

type ScopeRow = typeof schema.ticketScopes.$inferSelect;

export const scopeInput = z.object({
  inScope: z.array(z.string().trim().min(1).max(500)).min(1, "Isi minimal 1 item yang termasuk perubahan.").max(50),
  outOfScope: z.array(z.string().trim().min(1).max(500)).max(50).default([]),
  baselineRef: z.string().trim().max(200).nullish(),
  note: z.string().trim().max(2000).nullish(),
});
export type ScopeInput = z.input<typeof scopeInput>;

/** Status tiket di mana ruang lingkup terkunci untuk DSSP (PRD §11.2 tabel "Hak DSSP"). */
export const SCOPE_LOCKED: TicketStatus[] = ["IN_DEVELOPMENT", "UAT", "READY_RELEASE", "CLOSED", "TERMINATED"];
/** Tim boleh mengedit ruang lingkup yang sudah diajukan (versi baru) di status ini. */
export const SCOPE_TEAM_EDITABLE: TicketStatus[] = ["SCOPE_WAITING_APPROVAL", "SCOPE_APPROVED", "WAITING_CREDIT", "DISPUTE", "IN_DEVELOPMENT", "UAT", "READY_RELEASE"];
/** Disetujui tapi belum dikerjakan - DSSP masih bisa Batalkan Persetujuan / Minta Revisi. */
const APPROVED_NOT_STARTED: TicketStatus[] = ["SCOPE_APPROVED", "WAITING_CREDIT"];

const DECISION_LABEL: Record<ScopeDecision, string> = {
  approve: "DISETUJUI",
  request_revision: "DIMINTA REVISI",
  cancel_approval: "PERSETUJUAN DIBATALKAN",
  dispute_approve: "DISETUJUI MANAJEMEN",
  dispute_revise: "DIKEMBALIKAN UNTUK REVISI (MANAJEMEN)",
  dispute_close: "DITUTUP MANAJEMEN",
};

// ---------------------------------------------------------------------------
// Baca
// ---------------------------------------------------------------------------

export async function activeScope(tx: Tx, ticketId: number): Promise<ScopeRow | null> {
  const [s] = await tx
    .select()
    .from(schema.ticketScopes)
    .where(and(eq(schema.ticketScopes.ticketId, ticketId), ne(schema.ticketScopes.status, "superseded")))
    .for("update");
  return s ?? null;
}

async function nextVersion(tx: Tx, ticketId: number) {
  const [last] = await tx.select({ v: schema.ticketScopes.version }).from(schema.ticketScopes).where(eq(schema.ticketScopes.ticketId, ticketId)).orderBy(desc(schema.ticketScopes.version)).limit(1);
  return (last?.v ?? 0) + 1;
}

/** Data kartu Ruang Lingkup untuk detail tiket (customer tidak melihat draft tim & IP/perangkat). */
export async function scopeView(v: Viewer, t: TicketRow) {
  const team = !isCustomer(v);
  const versions = await db
    .select({ s: schema.ticketScopes, createdByName: schema.users.name })
    .from(schema.ticketScopes)
    .leftJoin(schema.users, eq(schema.users.id, schema.ticketScopes.createdBy))
    .where(eq(schema.ticketScopes.ticketId, t.id))
    .orderBy(asc(schema.ticketScopes.version));
  const decisions = await db.select().from(schema.scopeDecisions).where(eq(schema.scopeDecisions.ticketId, t.id)).orderBy(asc(schema.scopeDecisions.createdAt), asc(schema.scopeDecisions.id));
  const [setBy] = t.mandaysSetBy ? await db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, t.mandaysSetBy)) : [];
  const visible = versions.filter((x) => team || x.s.status !== "draft");
  const active = versions.find((x) => x.s.status !== "superseded")?.s ?? null;
  return {
    locked: SCOPE_LOCKED.includes(t.status),
    activeVersion: active && (team || active.status !== "draft") ? active.version : null,
    versions: visible.map(({ s, createdByName }) => ({
      id: s.id,
      version: s.version,
      status: s.status,
      inScope: s.inScope,
      outOfScope: s.outOfScope,
      baselineRef: s.baselineRef,
      note: s.note,
      editNote: s.editNote,
      submittedAt: s.submittedAt?.toISOString() ?? null,
      approvedAt: s.approvedAt?.toISOString() ?? null,
      lockedAt: s.lockedAt?.toISOString() ?? null,
      createdBy: createdByName ?? "—",
      createdAt: s.createdAt.toISOString(),
    })),
    decisions: decisions.map((d) => ({
      id: d.id,
      scopeId: d.scopeId,
      version: d.version,
      decision: d.decision,
      reason: d.reason,
      userName: d.userName,
      userTitle: d.userTitle,
      createdAt: d.createdAt.toISOString(),
      ip: team ? d.ip : null,
      userAgent: team ? d.userAgent : null,
    })),
    mandays: t.mandays == null ? null : Number(t.mandays),
    scheduleStart: t.scheduleStart,
    scheduleEnd: t.scheduleEnd,
    mandaysSetBy: setBy?.name ?? null,
    mandaysSetAt: t.mandaysSetAt?.toISOString() ?? null,
  };
}

// ---------------------------------------------------------------------------
// Penerima notifikasi
// ---------------------------------------------------------------------------

/** PIC tiket + Approver DSSP organisasi tiket (PRD §10.2 no. 8–9). */
async function customerSigners(tx: Tx, t: TicketRow): Promise<Recipient[]> {
  const approvers = await orgApprovers(tx, t.orgId);
  const out: Recipient[] = t.reporterId ? [{ userId: t.reporterId }] : [];
  for (const a of approvers) if (!("userId" in a) || a.userId !== t.reporterId) out.push(a);
  return out;
}

async function teamL2L3(tx: Tx): Promise<Recipient[]> {
  return [...(await teamByLevel(tx, "L2")), ...(await teamByLevel(tx, "L3"))];
}

function itemsList(items: string[]) {
  return items.map((i) => `• ${i}`).join("\n");
}

// ---------------------------------------------------------------------------
// Penyusunan & pengajuan (L2)
// ---------------------------------------------------------------------------

function assertTeam(v: Viewer) {
  if (isCustomer(v)) throw new ForbiddenError("Ruang lingkup disusun tim Citius.");
}

async function loadCR(tx: Tx, v: Viewer, ticketId: number) {
  const t = await getTicketForUpdate(tx, ticketId);
  if (!canSeeTicket(v, t)) throw new NotFoundError("Tiket tidak ditemukan.");
  if (t.classification !== "CR") throw new AppError("Ruang lingkup hanya untuk tiket CR.", 409);
  return t;
}

/** Simpan draft ruang lingkup (belum terlihat customer). Versi yang pernah diajukan tidak diubah - dibuat versi baru. */
export async function saveScopeDraft(v: Viewer, ticketId: number, raw: ScopeInput) {
  assertTeam(v);
  requirePermission(v, "scope", "create", "Ruang lingkup disusun oleh L2 – SPV.");
  const input = scopeInput.parse(raw);
  return db.transaction(async (tx) => {
    const t = await loadCR(tx, v, ticketId);
    if (t.status !== "SCOPE_DRAFTING") throw new AppError("Draft ruang lingkup hanya bisa disimpan saat tahap penyusunan.", 409);
    const s = await upsertDraft(tx, t, input, v.id);
    await audit(tx, actorOf(v), { module: "Ruang Lingkup CR", entity: "ticket_scope", entityId: `${t.number} v${s.version}`, action: "update", newValue: { ...input, status: "draft" } });
    return s;
  });
}

async function upsertDraft(tx: Tx, t: TicketRow, input: z.output<typeof scopeInput>, userId: string) {
  const values = { inScope: input.inScope, outOfScope: input.outOfScope, baselineRef: input.baselineRef ?? t.baselineRef ?? null, note: input.note ?? null };
  const active = await activeScope(tx, t.id);
  if (active?.status === "draft") {
    const [s] = await tx.update(schema.ticketScopes).set(values).where(eq(schema.ticketScopes.id, active.id)).returning();
    return s;
  }
  if (active) await tx.update(schema.ticketScopes).set({ status: "superseded" }).where(eq(schema.ticketScopes.id, active.id));
  const [s] = await tx
    .insert(schema.ticketScopes)
    .values({ ticketId: t.id, version: await nextVersion(tx, t.id), ...values, status: "draft", createdBy: userId })
    .returning();
  return s;
}

/** Ajukan Ruang Lingkup (PRD §7.4 SCOPE_DRAFTING → SCOPE_WAITING_APPROVAL): kartu di Diskusi + WA japri PIC/Approver. */
export async function submitScope(v: Viewer, ticketId: number, raw: ScopeInput) {
  assertTeam(v);
  requirePermission(v, "scope", "create", "Ruang lingkup diajukan oleh L2 – SPV.");
  const input = scopeInput.parse(raw);
  return db.transaction(async (tx) => {
    const t = await loadCR(tx, v, ticketId);
    if (t.status !== "SCOPE_DRAFTING") throw new AppError("Ruang lingkup hanya bisa diajukan saat tahap penyusunan.", 409);
    const actor = actorOf(v);
    const draft = await upsertDraft(tx, t, input, v.id);
    const now = new Date();
    const [s] = await tx.update(schema.ticketScopes).set({ status: "submitted", submittedAt: now }).where(eq(schema.ticketScopes.id, draft.id)).returning();
    await postMessage(tx, t.id, s.note ?? `Ruang lingkup v${s.version} diajukan`, { authorId: v.id, kind: "scope", scopeId: s.id });
    const updated = await transition(tx, t, "SCOPE_WAITING_APPROVAL", actor, {
      note: `Ruang lingkup v${s.version} diajukan`,
      extra: { followUpNote: "Ruang lingkup diajukan – mohon tinjau & setujui di Diskusi", baselineRef: s.baselineRef ?? t.baselineRef },
    });
    await completeTimers(tx, t.id, ["scope_draft"]);
    await startReminder(tx, t.id);
    await audit(tx, actor, { module: "Ruang Lingkup CR", entity: "ticket_scope", entityId: `${t.number} v${s.version}`, action: "update", oldValue: { status: "draft" }, newValue: { status: "submitted", inScope: s.inScope, outOfScope: s.outOfScope } });
    await notify(tx, "scope_submitted", { to: await customerSigners(tx, t), vars: { no_tiket: t.number, judul: t.title, versi: s.version, daftar_item: itemsList(s.inScope) }, link: links.ticket(t.number) });
    return { ticket: updated, scope: s };
  });
}

/** Pengingat mingguan selama menunggu persetujuan (PRD §11.2 no. 6) - jadwal pertama; worker mengirim berkala. */
async function startReminder(tx: Tx, ticketId: number) {
  const sla = await getSetting("sla", tx);
  const cal = await loadCalendar(tx);
  await startTimer(tx, ticketId, "scope_approval", Math.round(sla.scopeReminderDays * dayMinutes(cal)), cal);
}

async function startDrafting(tx: Tx, ticketId: number) {
  const sla = await getSetting("sla", tx);
  const cal = await loadCalendar(tx);
  await startTimer(tx, ticketId, "scope_draft", Math.round(sla.scopeDraftDays * dayMinutes(cal)), cal);
}

// ---------------------------------------------------------------------------
// Edit oleh tim Citius (L2/L3) - versi baru + catatan wajib
// ---------------------------------------------------------------------------

export async function editScope(v: Viewer, ticketId: number, raw: ScopeInput & { editNote: string }) {
  assertTeam(v);
  if (!can(v, "scope", "update") && !can(v, "scope", "create")) throw new ForbiddenError("Ruang lingkup diedit oleh L2 / L3.");
  const input = scopeInput.parse(raw);
  const editNote = (raw.editNote ?? "").trim();
  assert(editNote.length >= 10, "Tuliskan catatan perubahan (min. 10 karakter).");
  return db.transaction(async (tx) => {
    const t = await loadCR(tx, v, ticketId);
    if (!SCOPE_TEAM_EDITABLE.includes(t.status)) throw new AppError("Ruang lingkup belum diajukan atau tiket sudah ditutup.", 409);
    const actor = actorOf(v);
    const prev = await activeScope(tx, t.id);
    if (prev) await tx.update(schema.ticketScopes).set({ status: "superseded" }).where(eq(schema.ticketScopes.id, prev.id));
    const locked = SCOPE_LOCKED.includes(t.status);
    // Disetujui tapi belum dikerjakan → wajib disetujui ulang (keputusan 07-12-2026).
    const reapprove = APPROVED_NOT_STARTED.includes(t.status);
    const now = new Date();
    const [s] = await tx
      .insert(schema.ticketScopes)
      .values({
        ticketId: t.id,
        version: await nextVersion(tx, t.id),
        inScope: input.inScope,
        outOfScope: input.outOfScope,
        baselineRef: input.baselineRef ?? prev?.baselineRef ?? t.baselineRef ?? null,
        note: input.note ?? prev?.note ?? null,
        editNote,
        // Setelah Under Development versi baru langsung berlaku (terkunci untuk DSSP, tanpa persetujuan ulang).
        status: locked ? "approved" : "submitted",
        submittedAt: now,
        lockedAt: locked ? now : null,
        createdBy: v.id,
      })
      .returning();
    await postMessage(tx, t.id, editNote, { authorId: v.id, kind: "scope", scopeId: s.id });
    if (reapprove) {
      await unallocateTicket(tx, t.id, "ruang lingkup diedit – menunggu persetujuan ulang", actor);
      await transition(tx, t, "SCOPE_WAITING_APPROVAL", actor, { note: `Ruang lingkup diedit (v${s.version}) – wajib disetujui ulang`, extra: { currentLevel: "L2", followUpNote: "Ruang lingkup diedit – mohon setujui ulang di Diskusi" } });
      await startReminder(tx, t.id);
    } else if (t.status === "SCOPE_WAITING_APPROVAL") {
      await startReminder(tx, t.id);
    }
    await audit(tx, actor, {
      module: "Ruang Lingkup CR",
      entity: "ticket_scope",
      entityId: `${t.number} v${s.version}`,
      action: "update",
      oldValue: prev ? { version: prev.version, inScope: prev.inScope, outOfScope: prev.outOfScope } : null,
      newValue: { version: s.version, inScope: s.inScope, outOfScope: s.outOfScope, editNote, reapprove },
    });
    const pic: Recipient[] = t.reporterId ? [{ userId: t.reporterId }] : [];
    await notify(tx, "scope_edited", {
      to: [...pic, ...(await teamL2L3(tx)), { group: true }],
      vars: { no_tiket: t.number, judul: t.title, versi: s.version, catatan: editNote, tindakan: reapprove || t.status === "SCOPE_WAITING_APPROVAL" ? "\nMohon tinjau & setujui versi terbaru." : "" },
      link: links.ticket(t.number),
    });
    return { scope: s, reapprove };
  });
}

// ---------------------------------------------------------------------------
// Keputusan DSSP - cukup klik tombol (PRD §11.2)
// ---------------------------------------------------------------------------

/** PIC tiket atau Approver DSSP (organisasi yang sama) dengan izin Ruang Lingkup → Setujui. */
export function mayDecideScope(v: Viewer, t: Pick<TicketRow, "orgId" | "reporterId">) {
  return isCustomer(v) && can(v, "scope", "approve") && t.orgId === v.orgId && (t.reporterId === v.id || v.roleKey === "approver");
}

async function recordDecision(tx: Tx, v: Viewer, t: TicketRow, s: ScopeRow, decision: ScopeDecision, reason: string | null) {
  await tx.insert(schema.scopeDecisions).values({
    scopeId: s.id,
    ticketId: t.id,
    version: s.version,
    userId: v.id,
    userName: v.name,
    userTitle: v.jobTitle || v.roleName,
    decision,
    reason,
    ip: v.ip ?? null,
    userAgent: v.userAgent ?? null,
  });
  await postMessage(tx, t.id, reason ?? "", { authorId: v.id, kind: "scope_decision", scopeId: s.id });
  await audit(tx, actorOf(v), {
    module: "Ruang Lingkup CR",
    entity: "ticket_scope",
    entityId: `${t.number} v${s.version}`,
    action: decision === "approve" || decision === "dispute_approve" ? "approve" : "update",
    oldValue: { ticketStatus: t.status, scopeStatus: s.status },
    newValue: { decision, reason, version: s.version, ip: v.ip ?? null },
  });
}

export async function decideScope(v: Viewer, ticketId: number, input: { decision: "approve" | "request_revision" | "cancel_approval"; reason?: string }) {
  requirePermission(v, "scope", "approve");
  if (!isCustomer(v)) throw new ForbiddenError("Persetujuan ruang lingkup dilakukan PIC / Approver DSSP.");
  const reason = input.reason?.trim() ?? "";
  if (input.decision !== "approve") assert(reason.length >= 10, "Tuliskan alasan (min. 10 karakter).");
  return db.transaction(async (tx) => {
    const t = await loadCR(tx, v, ticketId);
    if (!mayDecideScope(v, t)) throw new ForbiddenError("Ruang lingkup disetujui oleh PIC tiket atau Approver DSSP.");
    if (SCOPE_LOCKED.includes(t.status)) throw new AppError("Ruang lingkup sudah terkunci sejak Under Development. Gunakan Ubah Permintaan atau Tutup CR.", 409, "scope_locked");
    const s = await activeScope(tx, t.id);
    if (!s || s.status === "draft") throw new AppError("Belum ada ruang lingkup yang diajukan.", 409);
    const actor = actorOf(v);
    const team = [...(await teamL2L3(tx)), { group: true } as const];
    const vars = (d: ScopeDecision) => ({ no_tiket: t.number, judul: t.title, versi: s.version, keputusan: DECISION_LABEL[d], oleh: v.name, alasan: reason ? `\nAlasan: ${reason}` : "" });

    if (input.decision === "approve") {
      if (t.status !== "SCOPE_WAITING_APPROVAL" || s.status !== "submitted") throw new AppError("Ruang lingkup ini tidak sedang menunggu persetujuan.", 409);
      const now = new Date();
      await tx.update(schema.ticketScopes).set({ status: "approved", approvedAt: now, approvedBy: v.id }).where(eq(schema.ticketScopes.id, s.id));
      await recordDecision(tx, v, t, s, "approve", null);
      await completeTimers(tx, t.id, ["scope_approval"]);
      const updated = await transition(tx, t, "SCOPE_APPROVED", actor, { note: `Ruang lingkup v${s.version} disetujui ${v.name}`, extra: { currentLevel: "L3", followUpNote: "Ruang lingkup disetujui – developer menentukan mandays & jadwal" } });
      await notify(tx, "scope_decided", { to: team, vars: vars("approve"), link: links.ticket(t.number) });
      await notify(tx, "scope_mandays_request", { to: await teamByLevel(tx, "L3"), vars: { no_tiket: t.number, judul: t.title, oleh: v.name }, link: links.ticket(t.number) });
      await emitWebhook(tx, "scope.approved", { number: t.number, version: s.version, approvedBy: v.name, at: now.toISOString() });
      return updated;
    }

    if (input.decision === "request_revision") {
      if (t.status !== "SCOPE_WAITING_APPROVAL" && !APPROVED_NOT_STARTED.includes(t.status)) throw new AppError("Minta revisi hanya sebelum Under Development.", 409);
      await reopen(tx, s);
      await recordDecision(tx, v, t, s, "request_revision", reason);
      await unallocateTicket(tx, t.id, "ruang lingkup diminta revisi", actor);
      await completeTimers(tx, t.id, ["scope_approval"]);
      const updated = await transition(tx, t, "SCOPE_DRAFTING", actor, { note: `Minta revisi ruang lingkup v${s.version}: ${reason}`, extra: { currentLevel: "L2", followUpNote: "Ruang lingkup diminta revisi – sedang ditinjau tim" } });
      await startDrafting(tx, t.id);
      await notify(tx, "scope_decided", { to: team, vars: vars("request_revision"), link: links.ticket(t.number) });
      return updated;
    }

    // Batalkan Persetujuan → kembali menunggu persetujuan.
    if (!APPROVED_NOT_STARTED.includes(t.status)) throw new AppError("Persetujuan hanya bisa dibatalkan setelah disetujui dan sebelum Under Development.", 409);
    await reopen(tx, s);
    await recordDecision(tx, v, t, s, "cancel_approval", reason);
    await unallocateTicket(tx, t.id, "persetujuan ruang lingkup dibatalkan", actor);
    const updated = await transition(tx, t, "SCOPE_WAITING_APPROVAL", actor, { note: `Persetujuan ruang lingkup v${s.version} dibatalkan: ${reason}`, extra: { currentLevel: "L2", followUpNote: "Persetujuan ruang lingkup dibatalkan customer" } });
    await startReminder(tx, t.id);
    await notify(tx, "scope_decided", { to: team, vars: vars("cancel_approval"), link: links.ticket(t.number) });
    return updated;
  });
}

/** Versi yang sudah disetujui kembali berstatus "diajukan" (persetujuan dicabut / diminta revisi). */
async function reopen(tx: Tx, s: ScopeRow) {
  await tx.update(schema.ticketScopes).set({ status: "submitted", approvedAt: null, approvedBy: null }).where(eq(schema.ticketScopes.id, s.id));
}

// ---------------------------------------------------------------------------
// Sengketa (L2 → L4)
// ---------------------------------------------------------------------------

export async function escalateScopeDispute(v: Viewer, ticketId: number, note: string) {
  assertTeam(v);
  requirePermission(v, "scope", "create");
  assert(note.trim().length >= 10, "Tuliskan alasan eskalasi (min. 10 karakter).");
  return db.transaction(async (tx) => {
    const t = await loadCR(tx, v, ticketId);
    if (t.status !== "SCOPE_DRAFTING" && t.status !== "SCOPE_WAITING_APPROVAL") throw new AppError("Sengketa hanya untuk ruang lingkup yang belum disepakati.", 409);
    const [last] = await tx.select().from(schema.scopeDecisions).where(and(eq(schema.scopeDecisions.ticketId, t.id), eq(schema.scopeDecisions.decision, "request_revision"))).orderBy(desc(schema.scopeDecisions.createdAt)).limit(1);
    await completeTimers(tx, t.id, ["scope_draft", "scope_approval"]);
    const updated = await transition(tx, t, "DISPUTE", actorOf(v), { note: `Eskalasi sengketa ke Manajemen: ${note.trim()}`, extra: { currentLevel: "L4", followUpNote: "Sedang ditinjau manajemen" } });
    await notify(tx, "scope_dispute", { to: await teamByLevel(tx, "L4"), vars: { no_tiket: t.number, judul: t.title, alasan: last?.reason ?? note.trim() }, link: links.ticket(t.number) });
    return updated;
  });
}

/** Keputusan final L4 (PRD §7.4 DISPUTE → SCOPE_APPROVED / SCOPE_DRAFTING / CLOSED). */
export async function resolveScopeDispute(v: Viewer, ticketId: number, input: { outcome: "approve" | "revise" | "close"; note: string }) {
  assertTeam(v);
  requirePermission(v, "scope", "approve", "Sengketa diputuskan oleh L4 – Management.");
  const note = input.note.trim();
  assert(note.length >= 10, "Catat keputusan final (min. 10 karakter).");
  return db.transaction(async (tx) => {
    const t = await loadCR(tx, v, ticketId);
    if (t.status !== "DISPUTE") throw new AppError("Tiket tidak sedang sengketa.", 409);
    const actor = actorOf(v);
    const s = await activeScope(tx, t.id);
    const decision: ScopeDecision = input.outcome === "approve" ? "dispute_approve" : input.outcome === "revise" ? "dispute_revise" : "dispute_close";
    if (s) await recordDecision(tx, v, t, s, decision, note);
    const team = [...(await teamL2L3(tx)), { group: true } as const];
    const pic: Recipient[] = t.reporterId ? [{ userId: t.reporterId }] : [];
    const vars = { no_tiket: t.number, judul: t.title, versi: s?.version ?? "-", keputusan: DECISION_LABEL[decision], oleh: v.name, alasan: `\nKeputusan: ${note}` };
    if (input.outcome === "approve") {
      if (!s || s.status === "draft") throw new AppError("Belum ada ruang lingkup yang diajukan untuk disetujui.", 409);
      await tx.update(schema.ticketScopes).set({ status: "approved", approvedAt: new Date(), approvedBy: v.id }).where(eq(schema.ticketScopes.id, s.id));
      const updated = await transition(tx, t, "SCOPE_APPROVED", actor, { note: `Keputusan manajemen: ${note}`, extra: { currentLevel: "L3", followUpNote: "Ruang lingkup diputuskan manajemen – developer menentukan mandays & jadwal" } });
      await notify(tx, "scope_decided", { to: [...pic, ...team], vars, link: links.ticket(t.number) });
      await notify(tx, "scope_mandays_request", { to: await teamByLevel(tx, "L3"), vars: { no_tiket: t.number, judul: t.title, oleh: v.name }, link: links.ticket(t.number) });
      return updated;
    }
    if (input.outcome === "revise") {
      const updated = await transition(tx, t, "SCOPE_DRAFTING", actor, { note: `Keputusan manajemen: ${note}`, extra: { currentLevel: "L2", followUpNote: "Ruang lingkup direvisi sesuai keputusan manajemen" } });
      await startDrafting(tx, t.id);
      await notify(tx, "scope_decided", { to: [...pic, ...team], vars, link: links.ticket(t.number) });
      return updated;
    }
    const updated = await transition(tx, t, "CLOSED", actor, { closeReason: `Keputusan final manajemen: ${note}` });
    await notify(tx, "scope_decided", { to: [...pic, ...team], vars, link: links.ticket(t.number) });
    return updated;
  });
}

// ---------------------------------------------------------------------------
// Mandays & jadwal oleh developer (L3) → cek kredit → Under Development / Menunggu Kredit
// ---------------------------------------------------------------------------

export const mandaysInput = z
  .object({
    mandays: z.number().positive("Mandays harus lebih dari 0.").max(999),
    scheduleStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Isi tanggal mulai."),
    scheduleEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Isi tanggal selesai."),
  })
  .refine((x) => x.scheduleStart <= x.scheduleEnd, { message: "Tanggal selesai tidak boleh sebelum tanggal mulai.", path: ["scheduleEnd"] })
  .refine((x) => Math.round(x.mandays * 10) === x.mandays * 10, { message: "Mandays maksimal 1 angka desimal (mis. 0,5).", path: ["mandays"] });

export async function setMandays(v: Viewer, ticketId: number, raw: z.input<typeof mandaysInput>) {
  assertTeam(v);
  requirePermission(v, "scope", "update", "Mandays & jadwal ditentukan developer (L3).");
  const input = mandaysInput.parse(raw);
  return db.transaction(async (tx) => {
    const t = await loadCR(tx, v, ticketId);
    if (SCOPE_LOCKED.includes(t.status)) throw new AppError("Mandays terkunci sejak Under Development.", 409, "mandays_locked");
    if (!APPROVED_NOT_STARTED.includes(t.status)) throw new AppError("Mandays & jadwal diisi setelah ruang lingkup disetujui DSSP.", 409);
    const actor = actorOf(v);
    const now = new Date();
    const [updated] = await tx
      .update(schema.tickets)
      .set({ mandays: input.mandays.toFixed(1), scheduleStart: input.scheduleStart, scheduleEnd: input.scheduleEnd, mandaysSetBy: v.id, mandaysSetAt: now, updatedAt: now, updatedBy: v.id })
      .where(eq(schema.tickets.id, t.id))
      .returning();
    await postMessage(tx, t.id, `${fmtMandays(input.mandays)} · ${fmtLongDate(input.scheduleStart)} – ${fmtLongDate(input.scheduleEnd)}`, { authorId: v.id, kind: "mandays" });
    await audit(tx, actor, {
      module: "Ruang Lingkup CR",
      entity: "ticket",
      entityId: t.number,
      action: "update",
      oldValue: { mandays: t.mandays, scheduleStart: t.scheduleStart, scheduleEnd: t.scheduleEnd },
      newValue: { mandays: input.mandays, scheduleStart: input.scheduleStart, scheduleEnd: input.scheduleEnd },
    });
    const status = await startIfCreditAvailable(tx, updated, actor);
    return { status };
  });
}

/** Saldo cukup (mandays ≤ Tersedia − alokasi CR lain, PRD §11.4) → Under Development; kurang → Menunggu Kredit. */
async function startIfCreditAvailable(tx: Tx, t: TicketRow, actor: Actor): Promise<"started" | "waiting_credit"> {
  const need = Number(t.mandays ?? 0);
  const bal = await getBalance(tx, t.orgId);
  if (need > bal.free) {
    if (t.status !== "WAITING_CREDIT") {
      await transition(tx, t, "WAITING_CREDIT", actor, { note: `Saldo kredit kurang (tersedia ${bal.free} md, perlu ${need} md)`, extra: { followUpNote: "Menunggu kredit / antre periode berikut" } });
    }
    return "waiting_credit";
  }
  await allocateTicket(tx, t.id, actor);
  const updated = await transition(tx, t, "IN_DEVELOPMENT", actor, { note: `Mandays ${fmtMandays(need)} dialokasikan – mulai dikerjakan`, extra: { currentLevel: "L3", followUpNote: "Sedang dikerjakan developer" } });
  // Ruang lingkup terkunci untuk DSSP sejak Under Development (PRD §11.2).
  await tx
    .update(schema.ticketScopes)
    .set({ lockedAt: new Date() })
    .where(and(eq(schema.ticketScopes.ticketId, t.id), ne(schema.ticketScopes.status, "superseded")));
  await createCardForTicket(tx, updated, actor, { mandays: t.mandays, dueDate: t.scheduleEnd });
  await notifyInDev(tx, updated);
  return "started";
}

/** Setelah top-up / pergantian periode: CR yang menunggu kredit diproses urut terlama (service kredit / worker). */
export async function processWaitingCredit(tx: Tx, orgId: number, actor: Actor = SYSTEM_ACTOR) {
  const waiting = await tx
    .select()
    .from(schema.tickets)
    .where(and(eq(schema.tickets.orgId, orgId), eq(schema.tickets.status, "WAITING_CREDIT"), isNotNull(schema.tickets.mandays)))
    .orderBy(asc(schema.tickets.mandaysSetAt), asc(schema.tickets.id));
  for (const w of waiting) {
    const t = await getTicketForUpdate(tx, w.id);
    if ((await startIfCreditAvailable(tx, t, actor)) === "waiting_credit") break;
  }
}

// ---------------------------------------------------------------------------
// Pengingat mingguan (worker)
// ---------------------------------------------------------------------------

/** Kirim pengingat ruang lingkup belum disepakati ke PIC + Approver, tembusan L2 (PRD §10.2 no. 9). */
export async function sendScopeReminder(ticketId: number, workDays: number) {
  await db.transaction(async (tx) => {
    const t = await getTicketForUpdate(tx, ticketId);
    if (t.status !== "SCOPE_WAITING_APPROVAL") return;
    const s = await activeScope(tx, t.id);
    const weeks = Math.round(workDays / 5);
    const lama = weeks >= 1 && workDays % 5 === 0 ? `${weeks} minggu` : `${workDays} hari kerja`;
    await notify(tx, "scope_reminder", {
      to: [...(await customerSigners(tx, t)), ...(await teamByLevel(tx, "L2"))],
      vars: { no_tiket: t.number, judul: t.title, tgl_diajukan: s?.submittedAt ? fmtLongDate(s.submittedAt) : "—", lama },
      link: links.ticket(t.number),
    });
  });
}

