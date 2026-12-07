import { and, asc, eq, inArray, isNull, lt, ne } from "drizzle-orm";
import { z } from "zod";
import { db, schema, type Tx } from "@/server/db";
import type { Classification, Priority, TicketStatus } from "@/server/db/schema";
import { audit, type Actor } from "@/server/audit";
import { actorOf, can, isCustomer, requirePermission, scopeOf, type Viewer } from "@/server/access";
import { AppError, ForbiddenError, NotFoundError, assert } from "@/server/errors";
import { emitWebhook, links, notify, teamByLevel, type Recipient } from "@/server/notify";
import { getSetting } from "@/server/settings";
import { bugFixTarget, createCardForTicket, moveTicketCardTo } from "@/server/services/board";
import { defaultCustomerOrg } from "@/server/services/credit";
import { autoTitle } from "@/server/services/detect";
import { completeTimers, pauseTeamTimers, resumeTeamTimers, startTimer } from "@/server/services/sla";
import { PAUSING, getTicketForUpdate, nextTicketNumber, postMessage, transition, type TicketRow } from "@/server/services/ticket-core";
import { dayMinutes, loadCalendar } from "@/server/work-calendar";
import { CLASSIFICATION_LABEL, URGENCY_LABEL, fmtDateTime, fmtLongDate, fmtMandays } from "@/lib/labels";

// ---------------------------------------------------------------------------
// Visibilitas & hak per tiket
// ---------------------------------------------------------------------------

/** Cakupan data (PRD §5.1): Semua / Organisasi sendiri / Milik sendiri. Customer selalu maks. organisasi sendiri. */
export function canSeeTicket(v: Viewer, t: Pick<TicketRow, "orgId" | "reporterId" | "assigneeId">): boolean {
  if (!can(v, "tickets", "view")) return false;
  const scope = scopeOf(v, "tickets");
  if (isCustomer(v) && t.orgId !== v.orgId) return false;
  if (scope === "own") return t.reporterId === v.id || t.assigneeId === v.id;
  if (scope === "org") return t.orgId === v.orgId || !isCustomer(v);
  return true;
}

async function loadVisible(tx: Tx, v: Viewer, id: number) {
  const t = await getTicketForUpdate(tx, id);
  if (!canSeeTicket(v, t)) throw new NotFoundError("Tiket tidak ditemukan.");
  return t;
}

const requireTeam = (v: Viewer) => {
  if (v.orgType !== "vendor") throw new ForbiddenError();
};

// ---------------------------------------------------------------------------
// Halaman Buat Tiket (PRD §8)
// ---------------------------------------------------------------------------

export const createTicketInput = z.object({
  moduleId: z.number().int().positive(),
  type: z.enum(["BUG", "CR", "QUESTION"]),
  description: z.string().trim().min(5, "Ceritakan masalahnya minimal 5 karakter.").max(5000),
  expectedResult: z.string().trim().max(5000).default(""),
  title: z.string().trim().max(100).optional(),
  urgency: z.enum(["URGENT", "NORMAL", "LOW"]).default("NORMAL"),
  attachmentIds: z.array(z.number().int()).max(20).default([]),
  /** Tim membuat tiket atas nama pelapor customer. */
  reporterId: z.string().optional(),
});
export type CreateTicketInput = z.input<typeof createTicketInput>;

export async function createTicket(v: Viewer, raw: CreateTicketInput, opts: { replacesTicketId?: number; startAt?: "NEW" | "ANALYSIS"; tx?: Tx } = {}) {
  requirePermission(v, "tickets", "create");
  const input = createTicketInput.parse(raw);
  if (input.type !== "QUESTION") assert(input.expectedResult.length >= 3, "Hasil yang diharapkan wajib diisi.");
  const run = async (tx: Tx) => {
    const [mod] = await tx.select().from(schema.modules).where(and(eq(schema.modules.id, input.moduleId), eq(schema.modules.isActive, true)));
    if (!mod) throw new AppError("Modul tidak ditemukan.");

    let orgId = v.orgId;
    let reporterId = v.id;
    if (!isCustomer(v)) {
      orgId = await defaultCustomerOrg(tx);
      if (input.reporterId) {
        const [r] = await tx.select({ id: schema.users.id, orgId: schema.users.orgId }).from(schema.users).where(eq(schema.users.id, input.reporterId));
        if (!r) throw new AppError("Pelapor tidak ditemukan.");
        orgId = r.orgId;
        reporterId = r.id;
      }
    }

    const now = new Date();
    const number = await nextTicketNumber(tx, now);
    const start = opts.startAt ?? "NEW";
    const [t] = await tx
      .insert(schema.tickets)
      .values({
        number,
        orgId,
        reporterId,
        moduleId: mod.id,
        reportedAt: now,
        title: input.title?.trim() || autoTitle(mod.name, input.description),
        description: input.description,
        expectedResult: input.expectedResult,
        typeSuggested: input.type,
        urgency: input.urgency,
        status: start,
        classification: start === "ANALYSIS" ? "CR" : null,
        classificationStage: start === "ANALYSIS" ? "initial" : null,
        currentLevel: start === "ANALYSIS" ? "L2" : "L1",
        followUpNote: start === "ANALYSIS" ? "Menunggu analisis tim" : "Tiket diterima, menunggu ditinjau",
        replacesTicketId: opts.replacesTicketId ?? null,
        updatedBy: v.id,
      })
      .returning();

    if (input.attachmentIds.length) {
      await tx
        .update(schema.attachments)
        .set({ ownerId: t.id })
        .where(and(inArray(schema.attachments.id, input.attachmentIds), eq(schema.attachments.ownerType, "ticket"), eq(schema.attachments.ownerId, 0), eq(schema.attachments.uploadedBy, v.id)));
    }
    await tx.insert(schema.ticketEvents).values({ ticketId: t.id, actorId: v.id, fromStatus: "DRAFT", toStatus: start, note: opts.replacesTicketId ? "CR pengganti" : "Tiket dibuat" });
    await audit(tx, actorOf(v), { module: "Tiket", entity: "ticket", entityId: number, action: "create", newValue: { title: t.title, module: mod.name, type: input.type } });
    await tx.delete(schema.ticketDrafts).where(eq(schema.ticketDrafts.userId, v.id));

    // SLA respon awal & klasifikasi dimulai saat NEW (PRD §7.5).
    const sla = await getSetting("sla", tx);
    const cal = await loadCalendar(tx);
    if (start === "NEW") {
      const resp = await startTimer(tx, t.id, "response", sla.responseMinutes, cal, now);
      await startTimer(tx, t.id, "classify", Math.round(sla.classifyDays * dayMinutes(cal)), cal, now);
      const [rep] = await tx.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, reporterId));
      const [org] = await tx.select({ short: schema.organizations.shortName }).from(schema.organizations).where(eq(schema.organizations.id, orgId));
      const vars = { no_tiket: number, modul: mod.name, judul: t.title, pelapor: rep?.name ?? v.name, organisasi: org?.short ?? "", urgensi: URGENCY_LABEL[t.urgency], batas: fmtDateTime(resp.dueAt) };
      await notify(tx, "ticket_created", { to: [{ group: true }], vars, link: links.ticket(number) });
      await notify(tx, "l1_queue", { to: await teamByLevel(tx, "L1"), vars, link: links.ticket(number) });
    } else {
      await startTimer(tx, t.id, "classify", Math.round(sla.classifyDays * dayMinutes(cal)), cal, now);
      await notify(tx, "escalate_l2", { to: await teamByLevel(tx, "L2"), vars: { no_tiket: number, judul: t.title, modul: mod.name, catatan: "CR pengganti – langsung ke analisis" }, link: links.ticket(number) });
    }
    await emitWebhook(tx, "ticket.created", { number, title: t.title, module: mod.name, status: start, reportedAt: now.toISOString() });
    return t;
  };
  return opts.tx ? run(opts.tx) : db.transaction(run);
}

/** Draft halaman Buat Tiket - lanjut dari langkah terakhir (PRD §8.5 no. 5). */
export async function saveDraft(v: Viewer, answers: Record<string, unknown>, step: string) {
  await db
    .insert(schema.ticketDrafts)
    .values({ userId: v.id, answers, step, updatedAt: new Date() })
    .onConflictDoUpdate({ target: schema.ticketDrafts.userId, set: { answers, step, updatedAt: new Date() } });
}

export async function getDraft(v: Viewer) {
  const cfg = await getSetting("ticket");
  const [d] = await db.select().from(schema.ticketDrafts).where(eq(schema.ticketDrafts.userId, v.id));
  if (!d) return null;
  if (Date.now() - d.updatedAt.getTime() > cfg.draftExpiryDays * 86_400_000) {
    await db.delete(schema.ticketDrafts).where(eq(schema.ticketDrafts.id, d.id));
    return null;
  }
  return d;
}

export async function deleteDraft(v: Viewer) {
  await db.delete(schema.ticketDrafts).where(eq(schema.ticketDrafts.userId, v.id));
}

/** Hapus draft kedaluwarsa (worker harian). */
export async function purgeExpiredDrafts() {
  const cfg = await getSetting("ticket");
  await db.delete(schema.ticketDrafts).where(lt(schema.ticketDrafts.updatedAt, new Date(Date.now() - cfg.draftExpiryDays * 86_400_000)));
}

// ---------------------------------------------------------------------------
// Aksi pelapor (customer)
// ---------------------------------------------------------------------------

const editableByReporter: TicketStatus[] = ["NEW", "NEED_INFO"];

export async function updateByReporter(v: Viewer, id: number, patch: { title?: string; description?: string; expectedResult?: string; moduleId?: number; urgency?: "URGENT" | "NORMAL" | "LOW" }) {
  requirePermission(v, "tickets", "update");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    if (t.reporterId !== v.id && isCustomer(v)) throw new ForbiddenError("Hanya pelapor yang bisa mengubah tiket ini.");
    if (!editableByReporter.includes(t.status)) throw new AppError("Tiket hanya bisa diubah selama status Diterima / Butuh Info.", 409);
    if (patch.title !== undefined) assert(patch.title.trim().length >= 3 && patch.title.length <= 100, "Judul 3–100 karakter.");
    const [updated] = await tx.update(schema.tickets).set({ ...patch, updatedAt: new Date(), updatedBy: v.id }).where(eq(schema.tickets.id, id)).returning();
    await audit(tx, actorOf(v), { module: "Tiket", entity: "ticket", entityId: t.number, action: "update", oldValue: pickKeys(t, Object.keys(patch)), newValue: patch });
    return updated;
  });
}

/** Jenis efektif tiket untuk aturan batal: klasifikasi (L1/L2), atau jenis pilihan customer bila belum diklasifikasi. */
function effectiveKind(t: TicketRow): "QUESTION" | "BUG" | "CR" | null {
  if (t.classification === "QUESTION" || t.classification === "DATA_MASTER") return "QUESTION";
  if (t.classification === "BUG" || t.classification === "CR") return t.classification;
  return t.typeSuggested ?? null;
}

/**
 * Bisakah tiket dibatalkan lewat Batalkan Tiket (bukan Batalkan CR)? PRD §7.4, §8.5 no. 4, §11.5a:
 * - Diterima (NEW): pelapor / tim.
 * - Pertanyaan / Data Master: selama Sedang Ditinjau / Butuh Info.
 * - Bug: sebelum masuk developer (Sedang Ditinjau / Butuh Info / Analisis). Under Development dst. tidak bisa.
 * - CR yang sudah diklasifikasi memakai Batalkan CR (§11.5).
 */
export function cancellableAsTicket(t: Pick<TicketRow, "status" | "classification" | "typeSuggested">): boolean {
  if (t.status === "NEW") return true;
  if (t.classification === "CR") return false;
  const kind = effectiveKind(t as TicketRow);
  if (kind === "BUG") return ["TRIAGE", "NEED_INFO", "ANALYSIS"].includes(t.status);
  return ["TRIAGE", "NEED_INFO"].includes(t.status);
}

/** Pelapor / Approver organisasi tiket (customer) atau tim dengan izin Tiket → Ubah (L1, L2 untuk Bug di Analisis). */
export function mayCancelTicket(v: Viewer, t: Pick<TicketRow, "orgId" | "reporterId">) {
  if (!can(v, "tickets", "update")) return false;
  if (isCustomer(v)) return t.orgId === v.orgId && (t.reporterId === v.id || v.roleKey === "approver");
  return true;
}

export async function cancelTicket(v: Viewer, id: number, reason: string) {
  requirePermission(v, "tickets", "update");
  const why = reason.trim();
  assert(why.length >= 10, "Alasan pembatalan minimal 10 karakter.");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    if (!mayCancelTicket(v, t)) throw new ForbiddenError("Tiket dibatalkan oleh pelapor, Approver DSSP, atau tim Citius.");
    if (!cancellableAsTicket(t)) {
      if (t.classification === "CR") throw new AppError("Untuk CR gunakan Batalkan CR / Tutup CR.", 409);
      if (effectiveKind(t) === "BUG") throw new AppError("Bug yang sudah masuk developer tidak bisa dibatalkan. Bila sudah normal, tim menutupnya lewat Jawab & Tutup.", 409);
      throw new AppError("Tiket ini sudah tidak bisa dibatalkan.", 409);
    }
    const actor = actorOf(v);
    await postMessage(tx, id, why, { authorId: v.id, kind: "cancel" });
    const updated = await transition(tx, t, "CANCELLED", actor, { closeReason: why, extra: { followUpNote: "Tiket dibatalkan" } });
    // WA ke pelapor bila dibatalkan tim, ke L1 bila dibatalkan customer (PRD §11.5a, §10.2 no. 22).
    if (t.status !== "NEW") {
      const to: Recipient[] = isCustomer(v) ? await teamByLevel(tx, "L1") : t.reporterId ? [{ userId: t.reporterId }] : [];
      await notify(tx, "ticket_cancelled", { to, vars: { no_tiket: t.number, judul: t.title, oleh: v.name, alasan: why }, link: links.ticket(t.number) });
    }
    return updated;
  });
}

/**
 * Hapus tiket (PRD §12.6 kolom Aksi): soft delete + alasan, khusus izin Tiket → Hapus (bawaan Super Admin & L4),
 * tercatat di Audit Log. Untuk tiket duplikat / data uji: tiket yang sudah punya kartu Kanban, ruang lingkup CR, atau Release
 * diselesaikan lewat Batalkan / Tutup CR (§11.5) agar jejak kredit & rilis tetap utuh.
 */
export async function deleteTicket(v: Viewer, id: number, reason: string) {
  requirePermission(v, "tickets", "delete");
  if (isCustomer(v)) throw new ForbiddenError();
  assert(reason.trim().length >= 10, "Alasan minimal 10 karakter.");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    const [[card], [scope], [releaseItem]] = await Promise.all([
      tx.select({ id: schema.cards.id }).from(schema.cards).where(eq(schema.cards.ticketId, id)),
      tx.select({ id: schema.ticketScopes.id }).from(schema.ticketScopes).where(eq(schema.ticketScopes.ticketId, id)).limit(1),
      tx.select({ id: schema.releaseItems.id }).from(schema.releaseItems).where(eq(schema.releaseItems.ticketId, id)),
    ]);
    if (card || scope || releaseItem) throw new AppError("Tiket sudah masuk Kanban, ruang lingkup CR, atau Release - gunakan Batalkan / Tutup CR.", 409);
    const now = new Date();
    await completeTimers(tx, id, undefined, now);
    await tx.update(schema.tickets).set({ deletedAt: now, updatedAt: now, updatedBy: v.id }).where(eq(schema.tickets.id, id));
    await audit(tx, actorOf(v), {
      module: "Tiket",
      entity: "ticket",
      entityId: t.number,
      action: "delete",
      oldValue: { status: t.status, title: t.title },
      newValue: { deletedAt: now.toISOString(), reason: reason.trim() },
    });
    return { number: t.number };
  });
}

/** Customer menyatakan jawaban Pertanyaan/Data Master sudah menyelesaikan masalah (PRD §7.4 TRIAGE → CLOSED). */
export async function confirmResolved(v: Viewer, id: number) {
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    if (t.reporterId !== v.id && isCustomer(v)) throw new ForbiddenError();
    const [timer] = await tx.select().from(schema.slaTimers).where(and(eq(schema.slaTimers.ticketId, id), eq(schema.slaTimers.kind, "confirm"), isNull(schema.slaTimers.completedAt)));
    if (!timer) throw new AppError("Tiket ini tidak sedang menunggu konfirmasi.", 409);
    const closed = await transition(tx, t, "CLOSED", actorOf(v), { closeReason: "Dikonfirmasi selesai oleh pelapor" });
    await afterAnsweredClose(tx, t);
    await postMessage(tx, id, "Pelapor mengonfirmasi tiket selesai.", { authorId: null, kind: "system" });
    await notify(tx, "ticket_closed", { to: [{ userId: t.reporterId ?? v.id }], vars: { no_tiket: t.number, judul: t.title }, link: links.ticket(t.number) });
    return closed;
  });
}

/** UAT "Sesuai" → Menunggu Rilis; kartu ke Done (PRD §7.4, §9.2). */
export async function uatAccept(v: Viewer, id: number) {
  if (!isCustomer(v)) throw new ForbiddenError("Hanya customer yang melakukan UAT.");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    return acceptUat(tx, t, actorOf(v), false);
  });
}

/** Batas UAT lewat tanpa respon → otomatis dianggap sesuai (PRD §7.5, dijalankan worker). */
export async function autoAcceptUat(tx: Tx, id: number, actor: Actor) {
  const t = await getTicketForUpdate(tx, id);
  if (t.status !== "UAT") return null;
  return acceptUat(tx, t, actor, true);
}

async function acceptUat(tx: Tx, t: TicketRow, actor: Actor, auto: boolean) {
  if (t.status !== "UAT") throw new AppError("Tiket tidak sedang dalam tahap UAT.", 409);
  const updated = await transition(tx, t, "READY_RELEASE", actor, {
    note: auto ? "UAT tidak direspon sampai batas waktu – otomatis dianggap sesuai" : "UAT sesuai",
    extra: { followUpNote: "Lolos UAT, masuk rilis berikutnya" },
  });
  await completeTimers(tx, t.id, ["uat", "confirm"]);
  await moveTicketCardTo(tx, t.id, "done");
  await postMessage(tx, t.id, auto ? "UAT otomatis dianggap sesuai (tidak ada respon sampai batas waktu)." : "Hasil UAT: Sesuai ✅", { authorId: auto ? null : actor.userId, kind: "system" });
  return updated;
}

/** Pertanyaan/Data Master (atau Bug sudah normal, §11.5a) tidak dikonfirmasi PIC N HK → tutup otomatis (PRD §7.4). */
export async function autoCloseUnconfirmed(tx: Tx, id: number, actor: Actor) {
  const t = await getTicketForUpdate(tx, id);
  if (!["TRIAGE", "ANALYSIS", "IN_DEVELOPMENT", "UAT"].includes(t.status)) return null;
  const sla = await getSetting("sla", tx);
  const closed = await transition(tx, t, "CLOSED", actor, { closeReason: `Tidak ada konfirmasi pelapor dalam ${sla.confirmDays} hari kerja – ditutup otomatis` });
  await afterAnsweredClose(tx, t);
  if (t.reporterId) await notify(tx, "ticket_closed", { to: [{ userId: t.reporterId }], vars: { no_tiket: t.number, judul: t.title }, link: links.ticket(t.number) });
  return closed;
}

/** Bug yang ditutup lewat Jawab & Tutup: tanpa UAT, tidak masuk Release, kartu Kanban ke Done (PRD §11.5a). */
async function afterAnsweredClose(tx: Tx, t: TicketRow) {
  if (t.status === "IN_DEVELOPMENT" || t.status === "UAT") await moveTicketCardTo(tx, t.id, "done");
}

/** UAT "Belum Sesuai" + catatan → Under Development; kartu kembali ke To Do (PRD §7.4). */
export async function uatReject(v: Viewer, id: number, note: string) {
  assert(note.trim().length >= 10, "Jelaskan bagian yang belum sesuai (min. 10 karakter).");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    if (!isCustomer(v)) throw new ForbiddenError("Hanya customer yang melakukan UAT.");
    if (t.status !== "UAT") throw new AppError("Tiket tidak sedang dalam tahap UAT.", 409);
    const updated = await transition(tx, t, "IN_DEVELOPMENT", actorOf(v), { note: `UAT belum sesuai: ${note.trim()}`, extra: { followUpNote: "Hasil UAT belum sesuai – diperbaiki developer" } });
    await completeTimers(tx, id, ["uat", "confirm"]);
    await moveTicketCardTo(tx, id, "todo");
    await postMessage(tx, id, `Hasil UAT: Belum sesuai.\n${note.trim()}`, { authorId: v.id, kind: "comment" });
    const [card] = await tx.select({ id: schema.cards.id }).from(schema.cards).where(eq(schema.cards.ticketId, id));
    const assignees = card ? await tx.select({ userId: schema.cardAssignees.userId }).from(schema.cardAssignees).where(eq(schema.cardAssignees.cardId, card.id)) : [];
    const to: Recipient[] = assignees.length ? assignees : await teamByLevel(tx, "L2");
    await notify(tx, "ticket_reply", { to, vars: { no_tiket: t.number, judul: t.title, pengirim: v.name }, link: card ? links.card(card.id) : links.ticket(t.number) });
    return updated;
  });
}

// ---------------------------------------------------------------------------
// Diskusi (thread) - satu-satunya tempat komunikasi resmi (PRD §4.1 no. 5)
// ---------------------------------------------------------------------------

export type MentionCandidate = { id: string; name: string; detail: string; team: boolean };

/**
 * Siapa yang boleh di-mention (`@Nama`) di diskusi tiket: hanya orang yang bisa membaca pesannya.
 * - Tim: seluruh anggota Tim Citius aktif + user organisasi pelapor (kecuali pesan internal → tim saja).
 * - Customer: rekan seorganisasi + anggota tim yang sudah ikut membalas di tiket ini
 *   (daftar seluruh tim internal tidak dibuka ke customer).
 */
async function mentionCandidatesFor(tx: Tx, v: Viewer, t: TicketRow, internal: boolean): Promise<MentionCandidate[]> {
  const base = { id: schema.users.id, name: schema.users.name, jobTitle: schema.users.jobTitle, role: schema.roles.name, orgId: schema.users.orgId };
  const active = and(eq(schema.users.isActive, true), ne(schema.users.id, v.id));
  let team: { id: string; name: string; jobTitle: string; role: string }[];
  if (isCustomer(v)) {
    team = await tx
      .selectDistinct({ id: schema.users.id, name: schema.users.name, jobTitle: schema.users.jobTitle, role: schema.roles.name })
      .from(schema.ticketMessages)
      .innerJoin(schema.users, eq(schema.users.id, schema.ticketMessages.authorId))
      .innerJoin(schema.organizations, eq(schema.organizations.id, schema.users.orgId))
      .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
      .where(and(eq(schema.ticketMessages.ticketId, t.id), eq(schema.ticketMessages.isInternal, false), eq(schema.organizations.type, "vendor"), active));
  } else {
    team = await tx
      .select(base)
      .from(schema.users)
      .innerJoin(schema.organizations, eq(schema.organizations.id, schema.users.orgId))
      .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
      .where(and(eq(schema.organizations.type, "vendor"), active))
      .orderBy(asc(schema.users.name));
  }
  const customers = internal
    ? []
    : await tx
        .select(base)
        .from(schema.users)
        .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
        .where(and(eq(schema.users.orgId, t.orgId), active))
        .orderBy(asc(schema.users.name));
  return [
    ...customers.map((u) => ({ id: u.id, name: u.name, detail: u.jobTitle || u.role, team: false })),
    ...team.map((u) => ({ id: u.id, name: u.name, detail: u.role, team: true })),
  ];
}

/** Kandidat mention untuk kotak balasan (dimuat saat user mengetik `@`). */
export async function mentionCandidates(v: Viewer, id: number, internal = false) {
  if (internal && isCustomer(v)) throw new ForbiddenError();
  return db.transaction(async (tx) => mentionCandidatesFor(tx, v, await loadVisible(tx, v, id), internal));
}

const excerpt = (s: string, n = 120) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s).replace(/\s+/g, " ");

export async function addMessage(v: Viewer, id: number, input: { body: string; internal?: boolean; attachmentIds?: number[]; mentionIds?: string[] }) {
  const body = input.body.trim();
  assert(body.length > 0 || (input.attachmentIds?.length ?? 0) > 0, "Pesan kosong.");
  if (input.internal && isCustomer(v)) throw new ForbiddenError();
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    if (["CLOSED", "CANCELLED", "TERMINATED"].includes(t.status)) throw new AppError("Tiket sudah ditutup.", 409);
    const msg = await postMessage(tx, id, body, { authorId: v.id, internal: input.internal ?? false });
    if (input.attachmentIds?.length) {
      await tx
        .update(schema.attachments)
        .set({ ownerType: "message", ownerId: msg.id })
        .where(and(inArray(schema.attachments.id, input.attachmentIds), eq(schema.attachments.ownerId, 0), eq(schema.attachments.uploadedBy, v.id)));
    }
    await tx.update(schema.tickets).set({ updatedAt: new Date(), updatedBy: v.id }).where(eq(schema.tickets.id, id));

    // Mention: hanya kandidat sah yang namanya benar-benar tertulis "@Nama" di pesan.
    let mentioned: string[] = [];
    if (input.mentionIds?.length) {
      const allowed = await mentionCandidatesFor(tx, v, t, input.internal ?? false);
      mentioned = allowed.filter((c) => input.mentionIds!.includes(c.id) && body.includes(`@${c.name}`)).map((c) => c.id);
      if (mentioned.length) {
        await tx.insert(schema.ticketMessageMentions).values(mentioned.map((userId) => ({ messageId: msg.id, userId })));
        await notify(tx, "ticket_mention", {
          to: mentioned.map((userId) => ({ userId })),
          vars: { pengirim: v.name, no_tiket: t.number, judul: t.title, cuplikan: excerpt(body) },
          link: links.ticket(t.number),
        });
      }
    }
    // Yang sudah dapat notifikasi mention tidak dikirimi lagi "balasan baru".
    const notMentioned = (to: Recipient[]) => to.filter((r) => !("userId" in r) || !mentioned.includes(r.userId));

    if (isCustomer(v)) {
      // Balasan customer saat "Butuh Info" mengembalikan status sebelumnya (PRD §7.4).
      if (t.status === "NEED_INFO") {
        await transition(tx, t, t.statusBeforeInfo ?? "TRIAGE", actorOf(v), { note: "Customer membalas permintaan info" });
      }
      const to: Recipient[] = t.assigneeId ? [{ userId: t.assigneeId }] : await teamByLevel(tx, t.currentLevel === "L2" ? "L2" : "L1");
      const wa = await getSetting("whatsapp", tx);
      await notify(tx, "ticket_reply", { to: notMentioned(to), vars: { no_tiket: t.number, judul: t.title, pengirim: v.name }, link: links.ticket(t.number), dedupeKey: `reply:${t.id}`, delayMinutes: wa.replyDigestMinutes });
    } else if (!input.internal && t.reporterId && !mentioned.includes(t.reporterId)) {
      const wa = await getSetting("whatsapp", tx);
      await notify(tx, "ticket_reply", { to: [{ userId: t.reporterId }], vars: { no_tiket: t.number, judul: t.title, pengirim: "Tim Citius" }, link: links.ticket(t.number), dedupeKey: `reply:${t.id}`, delayMinutes: wa.replyDigestMinutes });
    }
    return msg;
  });
}

// ---------------------------------------------------------------------------
// Aksi tim (L1–L4)
// ---------------------------------------------------------------------------

/** L1 "Respon Awal": Status Respon otomatis dibanding SLA (PRD §7.7 kolom 10), NEW → TRIAGE + prioritas. */
export async function respond(v: Viewer, id: number, input: { priority: Priority; note?: string }) {
  requireTeam(v);
  requirePermission(v, "tickets", "update");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    const now = new Date();
    let patch: Partial<TicketRow> = { priority: input.priority };
    if (t.responseStatus === "PENDING") {
      const [timer] = await tx.select().from(schema.slaTimers).where(and(eq(schema.slaTimers.ticketId, id), eq(schema.slaTimers.kind, "response")));
      const onTime = !timer || now <= timer.dueAt;
      patch = { ...patch, responseStatus: onTime ? "ON_TIME" : "LATE", respondedAt: now, assigneeId: t.assigneeId ?? v.id };
      await completeTimers(tx, id, ["response"], now);
    }
    if (input.note?.trim()) {
      patch.followUpNote = input.note.trim();
      await postMessage(tx, id, input.note.trim(), { authorId: v.id, kind: "follow_up" });
    }
    const updated = t.status === "NEW" ? await transition(tx, t, "TRIAGE", actorOf(v), { note: `Respon awal · prioritas ${input.priority}`, extra: patch }) : (await tx.update(schema.tickets).set({ ...patch, updatedAt: now, updatedBy: v.id }).where(eq(schema.tickets.id, id)).returning())[0];
    await audit(tx, actorOf(v), { module: "Tiket", entity: "ticket", entityId: t.number, action: "update", oldValue: { priority: t.priority, responseStatus: t.responseStatus }, newValue: { priority: updated.priority, responseStatus: updated.responseStatus } });
    return updated;
  });
}

/** Klasifikasi awal L1 (Setujui = final, L2). */
export async function classify(v: Viewer, id: number, classification: Classification) {
  requireTeam(v);
  const final = can(v, "classification", "approve");
  if (!final) requirePermission(v, "classification", "update");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    if (["CLOSED", "CANCELLED", "TERMINATED"].includes(t.status)) throw new AppError("Tiket sudah ditutup.", 409);
    const stage = final && t.status !== "NEW" && t.status !== "TRIAGE" ? "final" : "initial";
    const [updated] = await tx.update(schema.tickets).set({ classification, classificationStage: stage, updatedAt: new Date(), updatedBy: v.id }).where(eq(schema.tickets.id, id)).returning();
    await completeTimers(tx, id, ["classify"]);
    await audit(tx, actorOf(v), { module: "Klasifikasi", entity: "ticket", entityId: t.number, action: stage === "final" ? "approve" : "update", oldValue: { classification: t.classification, stage: t.classificationStage }, newValue: { classification, stage } });
    if (t.reporterId && t.classification !== classification) {
      await notify(tx, "ticket_classified", { to: [{ userId: t.reporterId }], vars: { no_tiket: t.number, judul: t.title, klasifikasi: CLASSIFICATION_LABEL[classification] }, link: links.ticket(t.number) });
    }
    return updated;
  });
}

/** Tim minta info tambahan → NEED_INFO (SLA berhenti). */
export async function requestInfo(v: Viewer, id: number, question: string) {
  requireTeam(v);
  requirePermission(v, "tickets", "update");
  assert(question.trim().length >= 10, "Tulis pertanyaan untuk pelapor (min. 10 karakter).");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    const updated = await transition(tx, t, "NEED_INFO", actorOf(v), { note: question.trim(), extra: { followUpNote: question.trim() } });
    await postMessage(tx, id, question.trim(), { authorId: v.id, kind: "info_request" });
    if (t.reporterId) {
      await notify(tx, "need_info", { to: [{ userId: t.reporterId }], vars: { no_tiket: t.number, judul: t.title, pertanyaan: question.trim() }, link: links.ticket(t.number) });
    }
    return updated;
  });
}

/** L1 eskalasi ke L2 (TRIAGE → ANALYSIS). */
export async function escalate(v: Viewer, id: number, note: string) {
  requireTeam(v);
  requirePermission(v, "classification", "update");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    if (t.status === "NEW") throw new AppError("Beri respon awal & prioritas sebelum eskalasi.", 409);
    const updated = await transition(tx, t, "ANALYSIS", actorOf(v), { note: note || "Eskalasi ke L2", extra: { currentLevel: "L2" } });
    const [mod] = await tx.select({ name: schema.modules.name }).from(schema.modules).where(eq(schema.modules.id, t.moduleId));
    await notify(tx, "escalate_l2", { to: await teamByLevel(tx, "L2"), vars: { no_tiket: t.number, judul: t.title, modul: mod?.name ?? "", catatan: note || "—" }, link: links.ticket(t.number) });
    return updated;
  });
}

/** Bug Under Development / UAT yang ternyata sudah normal / bukan bug - Jawab & Tutup oleh L2 / developer (PRD §11.5a). */
export function isBugAnswerable(t: Pick<TicketRow, "status" | "classification">) {
  return t.classification === "BUG" && (t.status === "IN_DEVELOPMENT" || t.status === "UAT");
}

/** Izin Jawab & Tutup: Pertanyaan/Data Master = Tiket → Ubah (L1/L2); Bug di developer = juga Klasifikasi → Ubah (L3). */
export function mayAnswer(v: Viewer, t: Pick<TicketRow, "status" | "classification">) {
  if (isCustomer(v)) return false;
  if (isBugAnswerable(t)) return can(v, "tickets", "update") || can(v, "classification", "update");
  return can(v, "tickets", "update") && (t.status === "TRIAGE" || t.status === "ANALYSIS") && (t.classification === "QUESTION" || t.classification === "DATA_MASTER");
}

/** L1/L2 menjawab Pertanyaan/Data Master (atau Bug sudah normal) → tunggu konfirmasi PIC (auto-close N HK). */
export async function answer(v: Viewer, id: number, text: string) {
  requireTeam(v);
  assert(text.trim().length >= 10, "Jawaban minimal 10 karakter.");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    const bug = isBugAnswerable(t);
    if (!bug) {
      requirePermission(v, "tickets", "update");
      if (t.status !== "TRIAGE" && t.status !== "ANALYSIS") throw new AppError("Jawab & Tutup hanya untuk tiket yang sedang ditinjau, atau Bug yang sedang dikerjakan / UAT.", 409);
      if (t.classification !== "QUESTION" && t.classification !== "DATA_MASTER") throw new AppError("Klasifikasikan tiket sebagai Pertanyaan / Data Master dulu.", 409);
    } else if (!mayAnswer(v, t)) {
      throw new ForbiddenError("Jawab & Tutup Bug dilakukan oleh L2 / developer.");
    }
    await postMessage(tx, id, text.trim(), { authorId: v.id, kind: "answer" });
    const sla = await getSetting("sla", tx);
    const cal = await loadCalendar(tx);
    await startTimer(tx, id, "confirm", Math.round(sla.confirmDays * dayMinutes(cal)), cal);
    await completeTimers(tx, id, bug ? ["uat"] : ["classify", "response"]);
    const [updated] = await tx.update(schema.tickets).set({ followUpNote: "Sudah dijawab – mohon konfirmasi", updatedAt: new Date(), updatedBy: v.id }).where(eq(schema.tickets.id, id)).returning();
    if (t.reporterId) {
      await notify(tx, "ticket_confirm", { to: [{ userId: t.reporterId }], vars: { no_tiket: t.number, judul: t.title, batas_hari: sla.confirmDays }, link: links.ticket(t.number) });
    }
    return updated;
  });
}

/** L2 tetapkan klasifikasi final dari ANALYSIS: Bug → Kanban, CR → penyusunan ruang lingkup di tiket (PRD §7.4). */
export async function decide(v: Viewer, id: number, input: { classification: "BUG" | "CR"; baselineRef?: string }) {
  requireTeam(v);
  requirePermission(v, "classification", "approve");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    if (t.status !== "ANALYSIS") throw new AppError("Tiket belum dalam tahap analisis.", 409);
    const actor = actorOf(v);
    const extra: Partial<TicketRow> = { classification: input.classification, classificationStage: "final", baselineRef: input.baselineRef?.trim() || t.baselineRef };
    await completeTimers(tx, id, ["classify"]);
    if (input.classification === "BUG") {
      const updated = await transition(tx, t, "IN_DEVELOPMENT", actor, { note: "Ditetapkan Bug", extra: { ...extra, currentLevel: "L3", followUpNote: "Sedang diperbaiki developer" } });
      const { minutes, cal } = await bugFixTarget(tx, updated.priority);
      const timer = await startTimer(tx, id, "fix", minutes, cal);
      await createCardForTicket(tx, updated, actor, { dueDate: timer.dueAt.toISOString().slice(0, 10) });
      await notifyInDev(tx, updated);
      await notifyClassified(tx, t, "BUG");
      return updated;
    }
    const updated = await transition(tx, t, "SCOPE_DRAFTING", actor, { note: "Ditetapkan CR – penyusunan ruang lingkup", extra: { ...extra, currentLevel: "L2", followUpNote: "Menyiapkan ruang lingkup CR" } });
    const sla = await getSetting("sla", tx);
    const cal = await loadCalendar(tx);
    await startTimer(tx, id, "scope_draft", Math.round(sla.scopeDraftDays * dayMinutes(cal)), cal);
    await notifyClassified(tx, t, "CR");
    return updated;
  });
}

async function notifyClassified(tx: Tx, t: TicketRow, c: Classification) {
  if (!t.reporterId || t.classification === c) return;
  await notify(tx, "ticket_classified", { to: [{ userId: t.reporterId }], vars: { no_tiket: t.number, judul: t.title, klasifikasi: CLASSIFICATION_LABEL[c] }, link: links.ticket(t.number) });
}

/** Tiket Under Development → pelapor; CR berisi mandays & jadwal dari developer, ruang lingkup kini terkunci (PRD §10.2 no. 14). */
export async function notifyInDev(tx: Tx, t: TicketRow) {
  if (!t.reporterId) return;
  const detail =
    t.classification === "CR" && t.mandays != null
      ? `\nMandays (developer): ${fmtMandays(t.mandays)} · Jadwal: ${fmtLongDate(t.scheduleStart)} – ${fmtLongDate(t.scheduleEnd)}\nRuang lingkup kini terkunci.`
      : "";
  await notify(tx, "ticket_in_dev", { to: [{ userId: t.reporterId }], vars: { no_tiket: t.number, judul: t.title, detail_cr: detail }, link: links.ticket(t.number) });
}

/**
 * Kolom tim (PRD §7.7 "Diisi oleh"): Acuan Baseline/CR = L2 (Setujui klasifikasi), Catatan Tindak Lanjut = L1,
 * Analisis Developer = L3 (Klasifikasi → Ubah), prioritas/assignee/gangguan sisi DSSP = tim.
 */
export async function updateTeamFields(
  v: Viewer,
  id: number,
  patch: { baselineRef?: string | null; followUpNote?: string; developerAnalysis?: string | null; priority?: Priority; assigneeId?: string | null; customerSideIssue?: boolean },
) {
  requireTeam(v);
  if (patch.baselineRef !== undefined) requirePermission(v, "classification", "approve", "Acuan Baseline / CR diisi oleh L2 – SPV.");
  if (patch.developerAnalysis !== undefined) requirePermission(v, "classification", "update", "Analisis Developer diisi oleh L3.");
  if (patch.followUpNote !== undefined || patch.priority !== undefined || patch.assigneeId !== undefined || patch.customerSideIssue !== undefined) requirePermission(v, "tickets", "update");
  return db.transaction(async (tx) => {
    const t = await loadVisible(tx, v, id);
    const [updated] = await tx.update(schema.tickets).set({ ...patch, updatedAt: new Date(), updatedBy: v.id }).where(eq(schema.tickets.id, id)).returning();
    if (patch.followUpNote !== undefined && patch.followUpNote.trim() && patch.followUpNote !== t.followUpNote) {
      // Setiap perubahan Catatan Tindak Lanjut juga diposting ke thread (PRD §7.7 kolom 12).
      await postMessage(tx, id, patch.followUpNote.trim(), { authorId: v.id, kind: "follow_up" });
    }
    if (patch.customerSideIssue !== undefined && patch.customerSideIssue !== t.customerSideIssue) {
      const cal = await loadCalendar(tx);
      if (patch.customerSideIssue) await pauseTeamTimers(tx, id);
      else if (!PAUSING.includes(t.status)) await resumeTeamTimers(tx, id, cal);
      await tx.update(schema.tickets).set({ slaPaused: patch.customerSideIssue }).where(eq(schema.tickets.id, id));
      await postMessage(tx, id, patch.customerSideIssue ? "Gangguan di sisi DSSP – SLA dihentikan sementara." : "Akses pulih – SLA dilanjutkan.", { authorId: null, kind: "system", internal: true });
    }
    if (patch.priority && patch.priority !== t.priority) {
      await tx.update(schema.cards).set({ priority: patch.priority }).where(eq(schema.cards.ticketId, id));
    }
    await audit(tx, actorOf(v), { module: "Tiket", entity: "ticket", entityId: t.number, action: "update", oldValue: pickKeys(t, Object.keys(patch)), newValue: patch });
    return updated;
  });
}

/** Jadwal kartu Bug baru dari tiket Bug hasil import (dipakai import service). */
export async function ensureBugCard(tx: Tx, t: TicketRow, actor: Actor) {
  const { minutes, cal } = await bugFixTarget(tx, t.priority);
  const timer = await startTimer(tx, t.id, "fix", minutes, cal);
  await createCardForTicket(tx, t, actor, { dueDate: timer.dueAt.toISOString().slice(0, 10) });
}

function pickKeys<T extends object>(o: T, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, (o as Record<string, unknown>)[k]]));
}
