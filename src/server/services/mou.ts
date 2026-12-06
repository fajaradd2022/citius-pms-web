import { createHash } from "node:crypto";
import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db, schema, type Tx, outer } from "@/server/db";
import type { MouStatus } from "@/server/db/schema";
import { audit, SYSTEM_ACTOR, type Actor } from "@/server/audit";
import { actorOf, can, isCustomer, requirePermission, type Viewer } from "@/server/access";
import { AppError, ForbiddenError, NotFoundError, assert } from "@/server/errors";
import { emitWebhook, links, notify, orgApprovers, teamByLevel, type Recipient } from "@/server/notify";
import { getSetting } from "@/server/settings";
import { createCardForTicket } from "@/server/services/board";
import { allocateItem, getBalance } from "@/server/services/credit";
import { completeTimers, startTimer } from "@/server/services/sla";
import { getTicketForUpdate, nextMouNumber, transition } from "@/server/services/ticket-core";
import { notifyInDev } from "@/server/services/tickets";
import { addWorkMinutes, dayMinutes, loadCalendar } from "@/server/work-calendar";
import { fmtLongDate, fmtMandays } from "@/lib/labels";

/** MoU untuk satu atau beberapa CR (PRD §11.1–11.2). */

type MouRow = typeof schema.mous.$inferSelect;
const num = (v: string | null | undefined) => Number(v ?? 0);

async function loadMou(tx: Tx, id: number, lock = false): Promise<MouRow> {
  const q = tx.select().from(schema.mous).where(eq(schema.mous.id, id));
  const [m] = lock ? await q.for("update") : await q;
  if (!m) throw new NotFoundError("MoU tidak ditemukan.");
  return m;
}

async function activeItems(tx: Tx, mouId: number) {
  return tx
    .select({ item: schema.mouItems, ticket: schema.tickets, moduleName: schema.modules.name })
    .from(schema.mouItems)
    .innerJoin(schema.tickets, eq(schema.tickets.id, schema.mouItems.ticketId))
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(and(eq(schema.mouItems.mouId, mouId), isNull(schema.mouItems.removedAt)))
    .orderBy(asc(schema.mouItems.position), asc(schema.mouItems.id));
}

function assertVisible(v: Viewer, m: MouRow) {
  requirePermission(v, "mou", "view");
  if (isCustomer(v) && m.orgId !== v.orgId) throw new NotFoundError("MoU tidak ditemukan.");
  // Customer tidak melihat MoU yang masih disusun tim.
  if (isCustomer(v) && m.status === "draft") throw new NotFoundError("MoU tidak ditemukan.");
}

/** Hitung ulang total mandays & jadwal keseluruhan dari item aktif. */
async function recomputeTotals(tx: Tx, mouId: number) {
  const items = await activeItems(tx, mouId);
  const total = items.reduce((s, i) => s + num(i.item.mandays), 0);
  const starts = items.map((i) => i.item.scheduleStart).filter(Boolean).sort() as string[];
  const ends = items.map((i) => i.item.scheduleEnd).filter(Boolean).sort() as string[];
  await tx
    .update(schema.mous)
    .set({ totalMandays: total.toFixed(1), scheduleStart: starts[0] ?? null, scheduleEnd: ends.at(-1) ?? null, updatedAt: new Date() })
    .where(eq(schema.mous.id, mouId));
  return { items, total };
}

/** Hash isi dokumen MoU (bukan byte PDF) - dicatat di jejak tanda tangan (PRD §11.2 no. 4). */
function documentHash(m: MouRow, items: Awaited<ReturnType<typeof activeItems>>, terms: string) {
  const canonical = JSON.stringify({
    number: m.number,
    revision: m.revision,
    terms,
    items: items.map((i) => ({ ticket: i.ticket.number, title: i.ticket.title, scope: i.item.scope, outOfScope: i.item.outOfScope, mandays: num(i.item.mandays), start: i.item.scheduleStart, end: i.item.scheduleEnd })),
  });
  return createHash("sha256").update(canonical).digest("hex");
}

// ---------------------------------------------------------------------------
// Baca
// ---------------------------------------------------------------------------

export async function listMous(v: Viewer, filter: { status?: MouStatus[] } = {}) {
  requirePermission(v, "mou", "view");
  const conds = [];
  if (isCustomer(v)) conds.push(eq(schema.mous.orgId, v.orgId), sql`${schema.mous.status} <> 'draft'`);
  if (filter.status?.length) conds.push(inArray(schema.mous.status, filter.status));
  const rows = await db
    .select({
      id: schema.mous.id,
      number: schema.mous.number,
      revision: schema.mous.revision,
      status: schema.mous.status,
      totalMandays: schema.mous.totalMandays,
      scheduleStart: schema.mous.scheduleStart,
      scheduleEnd: schema.mous.scheduleEnd,
      signerRole: schema.mous.signerRole,
      sentAt: schema.mous.sentAt,
      signDueAt: schema.mous.signDueAt,
      signedAt: schema.mous.signedAt,
      createdAt: schema.mous.createdAt,
      itemCount: sql<number>`(select count(*)::int from ${schema.mouItems} mi where mi.mou_id = ${outer("mous")} and mi.removed_at is null)`,
      tickets: sql<string[]>`coalesce((select array_agg(t.number order by mi.position) from ${schema.mouItems} mi join ${schema.tickets} t on t.id = mi.ticket_id where mi.mou_id = ${outer("mous")} and mi.removed_at is null), '{}')`,
    })
    .from(schema.mous)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(sql`case when ${schema.mous.status} = 'waiting_sign' then 0 else 1 end`, desc(schema.mous.createdAt));
  return rows.map((r) => ({ ...r, canSign: r.status === "waiting_sign" && canSignTotal(v, num(r.totalMandays), r.signerRole) }));
}

function canSignTotal(v: Viewer, _total: number, signerRole: string | null) {
  if (!isCustomer(v) || !can(v, "mou", "approve")) return false;
  // Total > batas → hanya Approver; ≤ batas → PIC (Approver punya semua hak PIC) - PRD §11.1.
  return signerRole === "approver" ? v.roleKey === "approver" : true;
}

export async function getMou(v: Viewer, number: string) {
  const [m] = await db.select().from(schema.mous).where(eq(schema.mous.number, number));
  if (!m) throw new NotFoundError(`MoU ${number} tidak ditemukan.`);
  assertVisible(v, m);
  const items = await activeItems(db, m.id);
  const signatures = await db.select().from(schema.mouSignatures).where(eq(schema.mouSignatures.mouId, m.id)).orderBy(desc(schema.mouSignatures.signedAt));
  const balance = await db.transaction((tx) => getBalance(tx, m.orgId));
  const cfg = await getSetting("mou");
  const total = num(m.totalMandays);
  const team = !isCustomer(v);
  return {
    ...m,
    totalMandays: total,
    terms: m.terms ?? cfg.terms,
    picMaxMandays: cfg.picMaxMandays,
    items: items.map((i) => ({
      id: i.item.id,
      ticketId: i.ticket.id,
      ticketNumber: i.ticket.number,
      ticketStatus: i.ticket.status,
      title: i.ticket.title,
      module: i.moduleName,
      scope: i.item.scope,
      outOfScope: i.item.outOfScope,
      mandays: i.item.mandays == null ? null : num(i.item.mandays),
      scheduleStart: i.item.scheduleStart,
      scheduleEnd: i.item.scheduleEnd,
    })),
    // Kredit: saldo sebelum, total MoU, saldo sesudah (PRD §11.1 tabel "Isi MoU").
    credit: { before: balance.available, total, after: balance.available - total, free: balance.free },
    signatures: signatures.map((s) => ({ ...s, ip: team ? s.ip : null, userAgent: team ? s.userAgent : null })),
    can: {
      sign: m.status === "waiting_sign" && canSignTotal(v, total, m.signerRole) && m.orgId === v.orgId,
      edit: team && (m.status === "draft") && (can(v, "mou", "update") || can(v, "mou", "create")),
      editScope: team && m.status === "draft" && can(v, "mou", "create"),
      editMandays: team && m.status === "draft" && can(v, "mou", "update"),
      send: team && m.status === "draft" && can(v, "mou", "create"),
      revise: team && m.status === "rejected" && can(v, "mou", "create"),
      escalate: team && m.status === "rejected" && can(v, "mou", "create"),
      resolveDispute: team && m.status === "dispute" && can(v, "mou", "approve"),
    },
  };
}

/** Tiket CR berstatus Penyusunan MoU yang belum ada di MoU aktif (pilihan "Buat MoU" / tambah ke draft). */
export async function draftableTickets(v: Viewer) {
  requirePermission(v, "mou", "create");
  return db
    .select({ id: schema.tickets.id, number: schema.tickets.number, title: schema.tickets.title, module: schema.modules.name, orgId: schema.tickets.orgId, reportedAt: schema.tickets.reportedAt })
    .from(schema.tickets)
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(
      and(
        eq(schema.tickets.status, "MOU_DRAFTING"),
        eq(schema.tickets.classification, "CR"),
        isNull(schema.tickets.deletedAt),
        sql`not exists (select 1 from ${schema.mouItems} mi where mi.ticket_id = ${outer("tickets")} and mi.removed_at is null)`,
      ),
    )
    .orderBy(asc(schema.tickets.id));
}

// ---------------------------------------------------------------------------
// Penyusunan (L2) & bobot (L3)
// ---------------------------------------------------------------------------

async function assertEligibleTickets(tx: Tx, ticketIds: number[], orgId?: number) {
  assert(ticketIds.length > 0, "Pilih minimal 1 tiket CR.");
  const found = await tx.select().from(schema.tickets).where(inArray(schema.tickets.id, ticketIds));
  assert(found.length === new Set(ticketIds).size, "Ada tiket yang tidak ditemukan.");
  // Urutan item MoU mengikuti urutan pilihan pengguna (bukan urutan fisik baris di PostgreSQL).
  const ts = [...new Set(ticketIds)].map((id) => found.find((t) => t.id === id)!);
  for (const t of ts) {
    if (t.classification !== "CR" || t.status !== "MOU_DRAFTING") throw new AppError(`${t.number} bukan CR berstatus Penyusunan MoU.`, 409);
  }
  const orgs = new Set(ts.map((t) => t.orgId));
  if (orgs.size > 1 || (orgId && !orgs.has(orgId))) throw new AppError("Semua tiket dalam 1 MoU harus dari organisasi yang sama.", 409);
  const busy = await tx
    .select({ number: schema.tickets.number })
    .from(schema.mouItems)
    .innerJoin(schema.tickets, eq(schema.tickets.id, schema.mouItems.ticketId))
    .where(and(inArray(schema.mouItems.ticketId, ticketIds), isNull(schema.mouItems.removedAt)));
  if (busy.length) throw new AppError(`1 tiket CR hanya boleh ada di 1 MoU aktif: ${busy.map((b) => b.number).join(", ")}.`, 409);
  return ts;
}

export async function createMou(v: Viewer, ticketIds: number[]) {
  requirePermission(v, "mou", "create");
  return db.transaction(async (tx) => {
    const ts = await assertEligibleTickets(tx, ticketIds);
    const number = await nextMouNumber(tx);
    const [m] = await tx.insert(schema.mous).values({ number, orgId: ts[0].orgId, createdBy: v.id, terms: (await getSetting("mou", tx)).terms }).returning();
    await tx.insert(schema.mouItems).values(ts.map((t, i) => ({ mouId: m.id, ticketId: t.id, scope: t.expectedResult, position: i })));
    await tx.update(schema.tickets).set({ baselineRef: sql`coalesce(${schema.tickets.baselineRef}, ${"CR " + number})` }).where(inArray(schema.tickets.id, ticketIds));
    await audit(tx, actorOf(v), { module: "MoU", entity: "mou", entityId: number, action: "create", newValue: { tickets: ts.map((t) => t.number) } });
    await requestMandays(tx, m, ts.length);
    return m;
  });
}

async function requestMandays(tx: Tx, m: MouRow, count: number) {
  const [timer] = await tx
    .select({ dueAt: schema.slaTimers.dueAt })
    .from(schema.slaTimers)
    .innerJoin(schema.mouItems, eq(schema.mouItems.ticketId, schema.slaTimers.ticketId))
    .where(and(eq(schema.mouItems.mouId, m.id), eq(schema.slaTimers.kind, "mou_draft"), isNull(schema.slaTimers.completedAt)))
    .orderBy(asc(schema.slaTimers.dueAt))
    .limit(1);
  await notify(tx, "mou_mandays_request", { to: await teamByLevel(tx, "L3"), vars: { no_mou: m.number, jumlah_cr: count, batas: timer ? fmtLongDate(timer.dueAt) : "—" }, link: links.mou(m.number) });
}

export async function addTickets(v: Viewer, mouId: number, ticketIds: number[]) {
  requirePermission(v, "mou", "create");
  return db.transaction(async (tx) => {
    const m = await loadMou(tx, mouId, true);
    if (m.status !== "draft") throw new AppError("Tiket hanya bisa ditambahkan ke MoU draft.", 409);
    const ts = await assertEligibleTickets(tx, ticketIds, m.orgId);
    const [r] = await tx.select({ max: sql<number>`coalesce(max(${schema.mouItems.position}), -1)` }).from(schema.mouItems).where(eq(schema.mouItems.mouId, mouId));
    await tx.insert(schema.mouItems).values(ts.map((t, i) => ({ mouId, ticketId: t.id, scope: t.expectedResult, position: Number(r.max) + 1 + i })));
    await recomputeTotals(tx, mouId);
    await audit(tx, actorOf(v), { module: "MoU", entity: "mou", entityId: m.number, action: "update", newValue: { added: ts.map((t) => t.number) } });
  });
}

export async function removeTicket(v: Viewer, mouId: number, ticketId: number) {
  requirePermission(v, "mou", "create");
  return db.transaction(async (tx) => {
    const m = await loadMou(tx, mouId, true);
    if (m.status !== "draft") throw new AppError("Item hanya bisa dikeluarkan saat MoU masih draft.", 409);
    await tx.update(schema.mouItems).set({ removedAt: new Date() }).where(and(eq(schema.mouItems.mouId, mouId), eq(schema.mouItems.ticketId, ticketId), isNull(schema.mouItems.removedAt)));
    const { items } = await recomputeTotals(tx, mouId);
    if (items.length === 0) await tx.update(schema.mous).set({ status: "cancelled" }).where(eq(schema.mous.id, mouId));
    await audit(tx, actorOf(v), { module: "MoU", entity: "mou", entityId: m.number, action: "update", newValue: { removedTicketId: ticketId } });
  });
}

/** Ruang lingkup = L2 (Buat); mandays & jadwal = L3 (Ubah) - PRD §11.1 tabel "Isi MoU". */
export async function updateItem(v: Viewer, itemId: number, patch: { scope?: string; outOfScope?: string; mandays?: number | null; scheduleStart?: string | null; scheduleEnd?: string | null }) {
  if (patch.scope !== undefined || patch.outOfScope !== undefined) requirePermission(v, "mou", "create", "Ruang lingkup diisi oleh L2 – SPV.");
  if (patch.mandays !== undefined || patch.scheduleStart !== undefined || patch.scheduleEnd !== undefined) requirePermission(v, "mou", "update", "Mandays & jadwal diisi oleh L3.");
  if (patch.mandays != null) assert(patch.mandays > 0 && patch.mandays <= 999, "Mandays harus lebih dari 0.");
  if (patch.scheduleStart && patch.scheduleEnd) assert(patch.scheduleStart <= patch.scheduleEnd, "Tanggal selesai tidak boleh sebelum tanggal mulai.");
  return db.transaction(async (tx) => {
    const [item] = await tx.select().from(schema.mouItems).where(eq(schema.mouItems.id, itemId));
    if (!item || item.removedAt) throw new NotFoundError();
    const m = await loadMou(tx, item.mouId, true);
    if (m.status !== "draft") throw new AppError("MoU yang sudah dikirim tidak bisa diubah. Gunakan revisi.", 409);
    const set: Partial<typeof schema.mouItems.$inferInsert> = {};
    if (patch.scope !== undefined) set.scope = patch.scope;
    if (patch.outOfScope !== undefined) set.outOfScope = patch.outOfScope;
    if (patch.mandays !== undefined) set.mandays = patch.mandays == null ? null : patch.mandays.toFixed(1);
    if (patch.scheduleStart !== undefined) set.scheduleStart = patch.scheduleStart;
    if (patch.scheduleEnd !== undefined) set.scheduleEnd = patch.scheduleEnd;
    await tx.update(schema.mouItems).set(set).where(eq(schema.mouItems.id, itemId));
    await recomputeTotals(tx, m.id);
    await audit(tx, actorOf(v), { module: "MoU", entity: "mou_item", entityId: itemId, action: "update", oldValue: { scope: item.scope, mandays: item.mandays, start: item.scheduleStart, end: item.scheduleEnd }, newValue: patch });
  });
}

export async function updateTerms(v: Viewer, mouId: number, terms: string) {
  requirePermission(v, "mou", "create");
  return db.transaction(async (tx) => {
    const m = await loadMou(tx, mouId, true);
    if (m.status !== "draft") throw new AppError("MoU yang sudah dikirim tidak bisa diubah.", 409);
    await tx.update(schema.mous).set({ terms, updatedAt: new Date() }).where(eq(schema.mous.id, mouId));
    await audit(tx, actorOf(v), { module: "MoU", entity: "mou", entityId: m.number, action: "update", oldValue: { terms: m.terms }, newValue: { terms } });
  });
}

// ---------------------------------------------------------------------------
// Kirim → tanda tangan
// ---------------------------------------------------------------------------

/** Kirim MoU untuk ditandatangani (PRD §7.4 MOU_DRAFTING → MOU_WAITING_SIGN, semua tiket bersamaan). */
export async function sendMou(v: Viewer, mouId: number) {
  requirePermission(v, "mou", "create");
  return db.transaction(async (tx) => {
    const m = await loadMou(tx, mouId, true);
    if (m.status !== "draft") throw new AppError("Hanya MoU draft yang bisa dikirim.", 409);
    return dispatchForSigning(tx, m, actorOf(v));
  });
}

async function dispatchForSigning(tx: Tx, m: MouRow, actor: Actor) {
  const { items, total } = await recomputeTotals(tx, m.id);
  assert(items.length > 0, "MoU belum punya item CR.");
  for (const i of items) {
    if (!i.item.scope.trim()) throw new AppError(`Ruang lingkup ${i.ticket.number} belum diisi.`);
    if (i.item.mandays == null || !i.item.scheduleStart || !i.item.scheduleEnd) throw new AppError(`Mandays & jadwal ${i.ticket.number} belum diisi L3.`);
  }
  const cfg = await getSetting("mou", tx);
  const sla = await getSetting("sla", tx);
  const cal = await loadCalendar(tx);
  const now = new Date();
  const signerRole = total > cfg.picMaxMandays ? "approver" : "pic";
  const fresh = await loadMou(tx, m.id);
  const docHash = documentHash(fresh, items, fresh.terms ?? cfg.terms);
  const signMinutes = Math.round(sla.mouSignDays * dayMinutes(cal));
  const signDueAt = addWorkMinutes(now, signMinutes, cal);
  await tx.update(schema.mous).set({ status: "waiting_sign", signerRole, docHash, sentAt: now, signDueAt, updatedAt: now }).where(eq(schema.mous.id, m.id));

  for (const i of items) {
    const t = await getTicketForUpdate(tx, i.ticket.id);
    if (t.status !== "MOU_WAITING_SIGN") await transition(tx, t, "MOU_WAITING_SIGN", actor, { note: `MoU ${m.number} dikirim`, extra: { followUpNote: "MoU siap ditinjau, mohon tanda tangan", baselineRef: t.baselineRef ?? `CR ${m.number}` } });
    await completeTimers(tx, t.id, ["mou_draft"]);
    await startTimer(tx, t.id, "mou_sign", signMinutes, cal, now);
  }
  await audit(tx, actor, { module: "MoU", entity: "mou", entityId: m.number, action: "update", newValue: { status: "waiting_sign", revision: m.revision, total, signerRole, docHash } });

  const signers: Recipient[] =
    signerRole === "approver" ? await orgApprovers(tx, m.orgId) : [...new Set(items.map((i) => i.ticket.reporterId).filter(Boolean) as string[])].map((userId) => ({ userId }));
  await notify(tx, "mou_ready_sign", {
    to: signers,
    vars: {
      no_mou: m.number,
      jumlah_cr: items.length,
      total_md: total,
      daftar_item: items.map((i) => `• ${i.ticket.number} – ${i.ticket.title} (${fmtMandays(i.item.mandays)})`).join("\n"),
      target_selesai: fmtLongDate(items.map((i) => i.item.scheduleEnd!).sort().at(-1)!),
      batas: fmtLongDate(signDueAt),
    },
    link: links.mou(m.number),
  });
  return { number: m.number, total, signerRole };
}

/**
 * Setujui = tanda tangan digital 1 klik; Tidak Setuju wajib alasan (PRD §11.2).
 * Jejak: user, nama & jabatan, waktu, IP, perangkat, hash dokumen.
 */
export async function signMou(v: Viewer, mouId: number, input: { decision: "approve" | "reject"; reason?: string }) {
  requirePermission(v, "mou", "approve");
  if (!isCustomer(v)) throw new ForbiddenError("Tanda tangan MoU dilakukan oleh customer.");
  return db.transaction(async (tx) => {
    const m = await loadMou(tx, mouId, true);
    if (m.orgId !== v.orgId) throw new NotFoundError("MoU tidak ditemukan.");
    if (m.status !== "waiting_sign") throw new AppError("MoU ini tidak sedang menunggu tanda tangan.", 409);
    const total = num(m.totalMandays);
    if (!canSignTotal(v, total, m.signerRole)) {
      throw new ForbiddenError(`MoU dengan total ${total} mandays hanya bisa ditandatangani Approver DSSP.`);
    }
    const reason = input.reason?.trim() ?? "";
    if (input.decision === "reject") assert(reason.length >= 10, "Tuliskan alasan tidak setuju (min. 10 karakter).");
    const actor = actorOf(v);
    await tx.insert(schema.mouSignatures).values({
      mouId: m.id,
      revision: m.revision,
      userId: v.id,
      signerName: v.name,
      signerTitle: v.jobTitle || v.roleName,
      decision: input.decision,
      reason: reason || null,
      ip: v.ip ?? null,
      userAgent: v.userAgent ?? null,
      docHash: m.docHash ?? "",
    });
    const items = await activeItems(tx, m.id);
    for (const i of items) await completeTimers(tx, i.ticket.id, ["mou_sign"]);
    await audit(tx, actor, { module: "MoU", entity: "mou", entityId: m.number, action: "approve", oldValue: { status: m.status }, newValue: { decision: input.decision, reason, docHash: m.docHash, ip: v.ip } });

    const team = [...(await teamByLevel(tx, "L2")), { group: true } as const];
    if (input.decision === "reject") {
      await tx.update(schema.mous).set({ status: "rejected", updatedAt: new Date() }).where(eq(schema.mous.id, m.id));
      for (const i of items) {
        await tx.update(schema.tickets).set({ followUpNote: "MoU tidak disetujui – sedang ditinjau tim" }).where(eq(schema.tickets.id, i.ticket.id));
      }
      await notify(tx, "mou_decided", { to: team, vars: { no_mou: m.number, keputusan: "TIDAK DISETUJUI", penandatangan: v.name, alasan: `\nAlasan: ${reason}` }, link: links.mou(m.number) });
      return { status: "rejected" as const };
    }

    await tx.update(schema.mous).set({ signedAt: new Date(), updatedAt: new Date() }).where(eq(schema.mous.id, m.id));
    await notify(tx, "mou_decided", { to: team, vars: { no_mou: m.number, keputusan: "DISETUJUI", penandatangan: v.name, alasan: "" }, link: links.mou(m.number) });
    await emitWebhook(tx, "mou.signed", { number: m.number, totalMandays: total, signedBy: v.name, tickets: items.map((i) => i.ticket.number) });
    return { status: await startIfCreditAvailable(tx, m, actor) };
  });
}

/** Cek saldo: total MoU ≤ Tersedia − alokasi MoU lain (PRD §11.4); cukup → Under Development, kurang → Menunggu Kredit. */
async function startIfCreditAvailable(tx: Tx, m: MouRow, actor: Actor): Promise<"signed" | "waiting_credit"> {
  const bal = await getBalance(tx, m.orgId);
  const total = num(m.totalMandays);
  const items = await activeItems(tx, m.id);
  if (total > bal.free) {
    await tx.update(schema.mous).set({ status: "waiting_credit", updatedAt: new Date() }).where(eq(schema.mous.id, m.id));
    for (const i of items) {
      const t = await getTicketForUpdate(tx, i.ticket.id);
      if (t.status !== "WAITING_CREDIT") await transition(tx, t, "WAITING_CREDIT", actor, { note: `Saldo kredit kurang (tersedia ${bal.free} md, perlu ${total} md)`, extra: { followUpNote: "Menunggu kredit / antre periode berikut" } });
    }
    return "waiting_credit";
  }
  await tx.update(schema.mous).set({ status: "signed", updatedAt: new Date() }).where(eq(schema.mous.id, m.id));
  for (const i of items) {
    // Setiap CR mendapat kartu sendiri & berjalan sendiri-sendiri (PRD §11.2 "Efek ke tiket").
    await allocateItem(tx, i.item.id, actor);
    const t = await getTicketForUpdate(tx, i.ticket.id);
    const updated = await transition(tx, t, "IN_DEVELOPMENT", actor, { note: `MoU ${m.number} disetujui`, extra: { currentLevel: "L3", followUpNote: "Sedang dikerjakan developer" } });
    await createCardForTicket(tx, updated, actor, { mandays: i.item.mandays, dueDate: i.item.scheduleEnd });
    await notifyInDev(tx, updated);
  }
  return "signed";
}

/** Setelah top-up: MoU yang menunggu kredit diproses urut terlama (dipanggil service kredit / worker). */
export async function processWaitingCredit(tx: Tx, orgId: number, actor: Actor = SYSTEM_ACTOR) {
  const waiting = await tx.select().from(schema.mous).where(and(eq(schema.mous.orgId, orgId), eq(schema.mous.status, "waiting_credit"))).orderBy(asc(schema.mous.signedAt));
  for (const m of waiting) {
    const r = await startIfCreditAvailable(tx, m, actor);
    if (r === "waiting_credit") break;
  }
}

// ---------------------------------------------------------------------------
// Tidak setuju → revisi (L2) / sengketa (L4); kedaluwarsa
// ---------------------------------------------------------------------------

export async function reviseMou(v: Viewer, mouId: number) {
  requirePermission(v, "mou", "create");
  return db.transaction(async (tx) => {
    const m = await loadMou(tx, mouId, true);
    if (m.status !== "rejected" && m.status !== "dispute") throw new AppError("Revisi hanya untuk MoU yang tidak disetujui / sengketa.", 409);
    await toDraftRevision(tx, m, actorOf(v), "Revisi MoU");
  });
}

async function toDraftRevision(tx: Tx, m: MouRow, actor: Actor, note: string) {
  await tx.update(schema.mous).set({ status: "draft", revision: m.revision + 1, signedAt: null, sentAt: null, signDueAt: null, docHash: null, updatedAt: new Date() }).where(eq(schema.mous.id, m.id));
  const sla = await getSetting("sla", tx);
  const cal = await loadCalendar(tx);
  for (const i of await activeItems(tx, m.id)) {
    const t = await getTicketForUpdate(tx, i.ticket.id);
    if (t.status !== "MOU_DRAFTING") await transition(tx, t, "MOU_DRAFTING", actor, { note: `${note} ke-${m.revision + 1}`, extra: { followUpNote: "Menyiapkan revisi penawaran (MoU)" } });
    await startTimer(tx, t.id, "mou_draft", Math.round(sla.mouDraftDays * dayMinutes(cal)), cal);
  }
  await audit(tx, actor, { module: "MoU", entity: "mou", entityId: m.number, action: "update", oldValue: { status: m.status, revision: m.revision }, newValue: { status: "draft", revision: m.revision + 1 } });
}

export async function escalateDispute(v: Viewer, mouId: number) {
  requirePermission(v, "mou", "create");
  return db.transaction(async (tx) => {
    const m = await loadMou(tx, mouId, true);
    if (m.status !== "rejected") throw new AppError("Sengketa hanya untuk MoU yang tidak disetujui.", 409);
    const [sig] = await tx.select().from(schema.mouSignatures).where(and(eq(schema.mouSignatures.mouId, m.id), eq(schema.mouSignatures.decision, "reject"))).orderBy(desc(schema.mouSignatures.signedAt)).limit(1);
    await tx.update(schema.mous).set({ status: "dispute", updatedAt: new Date() }).where(eq(schema.mous.id, m.id));
    for (const i of await activeItems(tx, m.id)) {
      const t = await getTicketForUpdate(tx, i.ticket.id);
      await transition(tx, t, "DISPUTE", actorOf(v), { note: "Eskalasi sengketa ke Manajemen", extra: { currentLevel: "L4", followUpNote: "Sedang ditinjau manajemen" } });
    }
    await notify(tx, "dispute", { to: await teamByLevel(tx, "L4"), vars: { no_mou: m.number, alasan: sig?.reason ?? "—" }, link: links.mou(m.number) });
    await audit(tx, actorOf(v), { module: "MoU", entity: "mou", entityId: m.number, action: "update", oldValue: { status: m.status }, newValue: { status: "dispute" } });
  });
}

/** Keputusan final L4 (PRD §7.4 DISPUTE → MOU_WAITING_SIGN / CLOSED). */
export async function resolveDispute(v: Viewer, mouId: number, input: { outcome: "resend" | "revise" | "close"; note: string }) {
  requirePermission(v, "mou", "approve");
  if (isCustomer(v)) throw new ForbiddenError();
  assert(input.note.trim().length >= 10, "Catat keputusan final (min. 10 karakter).");
  return db.transaction(async (tx) => {
    const m = await loadMou(tx, mouId, true);
    if (m.status !== "dispute") throw new AppError("MoU tidak sedang sengketa.", 409);
    const actor = actorOf(v);
    await audit(tx, actor, { module: "MoU", entity: "mou", entityId: m.number, action: "approve", oldValue: { status: "dispute" }, newValue: { outcome: input.outcome, note: input.note } });
    if (input.outcome === "revise") return toDraftRevision(tx, m, actor, `Keputusan manajemen: ${input.note}`);
    if (input.outcome === "resend") {
      await tx.update(schema.mous).set({ status: "draft" }).where(eq(schema.mous.id, m.id));
      for (const i of await activeItems(tx, m.id)) {
        const t = await getTicketForUpdate(tx, i.ticket.id);
        await transition(tx, t, "MOU_DRAFTING", actor, { note: `Keputusan manajemen: ${input.note}` });
      }
      await dispatchForSigning(tx, { ...m, status: "draft" }, actor);
      return;
    }
    await tx.update(schema.mous).set({ status: "cancelled", updatedAt: new Date() }).where(eq(schema.mous.id, m.id));
    for (const i of await activeItems(tx, m.id)) {
      const t = await getTicketForUpdate(tx, i.ticket.id);
      await transition(tx, t, "CLOSED", actor, { closeReason: `Keputusan final manajemen: ${input.note}` });
    }
  });
}

/** Tidak dijawab N HK → tiket ditutup otomatis (PRD §7.4, dijalankan worker). */
export async function expireMou(tx: Tx, mouId: number) {
  const m = await loadMou(tx, mouId, true);
  if (m.status !== "waiting_sign") return;
  await tx.update(schema.mous).set({ status: "expired", updatedAt: new Date() }).where(eq(schema.mous.id, m.id));
  const sla = await getSetting("sla", tx);
  for (const i of await activeItems(tx, m.id)) {
    const t = await getTicketForUpdate(tx, i.ticket.id);
    await transition(tx, t, "CLOSED", SYSTEM_ACTOR, { closeReason: `MoU ${m.number} tidak ditandatangani dalam ${sla.mouSignDays} hari kerja` });
  }
  await tx.update(schema.mouItems).set({ removedAt: new Date() }).where(and(eq(schema.mouItems.mouId, m.id), isNull(schema.mouItems.removedAt)));
  await audit(tx, SYSTEM_ACTOR, { module: "MoU", entity: "mou", entityId: m.number, action: "update", oldValue: { status: "waiting_sign" }, newValue: { status: "expired" } });
}

/** Item CR keluar dari MoU yang sedang ditandatangani → MoU jadi revisi baru & dikirim ulang (PRD §11.5). */
export async function reissueAfterRemoval(tx: Tx, m: MouRow, actor: Actor) {
  const { items } = await recomputeTotals(tx, m.id);
  if (items.length === 0) {
    await tx.update(schema.mous).set({ status: "cancelled", updatedAt: new Date() }).where(eq(schema.mous.id, m.id));
    return;
  }
  if (m.status === "waiting_sign" || m.status === "dispute" || m.status === "rejected") {
    await tx.update(schema.mous).set({ status: "draft", revision: m.revision + 1 }).where(eq(schema.mous.id, m.id));
    for (const i of items) {
      const t = await getTicketForUpdate(tx, i.ticket.id);
      if (t.status !== "MOU_DRAFTING") await transition(tx, t, "MOU_DRAFTING", actor, { note: "Revisi MoU karena ada CR dibatalkan" });
    }
    await dispatchForSigning(tx, { ...(await loadMou(tx, m.id)) }, actor);
  }
}
