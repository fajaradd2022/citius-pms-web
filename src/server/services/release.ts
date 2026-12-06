import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db, schema, outer } from "@/server/db";
import { audit } from "@/server/audit";
import { actorOf, can, isCustomer, requirePermission, type Viewer } from "@/server/access";
import { AppError, NotFoundError, assert } from "@/server/errors";
import { emitWebhook, links, notify } from "@/server/notify";
import { consumeItem } from "@/server/services/credit";
import { getTicketForUpdate, transition } from "@/server/services/ticket-core";
import { CLASSIFICATION_LABEL, fmtIso } from "@/lib/labels";

/** Release Version - 1 rilis berisi beberapa tiket CR/Bug yang UAT-nya OK (PRD §11.3). */

async function loadRelease(id: number) {
  const [r] = await db.select().from(schema.releases).where(eq(schema.releases.id, id));
  if (!r) throw new NotFoundError("Release tidak ditemukan.");
  return r;
}

async function releaseItems(releaseId: number) {
  return db
    .select({
      id: schema.releaseItems.id,
      ticketId: schema.tickets.id,
      number: schema.tickets.number,
      title: schema.tickets.title,
      module: schema.modules.name,
      classification: schema.tickets.classification,
      status: schema.tickets.status,
      orgId: schema.tickets.orgId,
      reporterId: schema.tickets.reporterId,
      changeNote: schema.releaseItems.changeNote,
      mouNumber: sql<string | null>`(select m.number from ${schema.mouItems} mi join ${schema.mous} m on m.id = mi.mou_id where mi.ticket_id = ${outer("tickets")} and mi.removed_at is null limit 1)`,
      mouItemId: sql<number | null>`(select mi.id from ${schema.mouItems} mi where mi.ticket_id = ${outer("tickets")} and mi.removed_at is null limit 1)`,
      mandays: sql<string | null>`(select mi.mandays from ${schema.mouItems} mi where mi.ticket_id = ${outer("tickets")} and mi.removed_at is null limit 1)`,
    })
    .from(schema.releaseItems)
    .innerJoin(schema.tickets, eq(schema.tickets.id, schema.releaseItems.ticketId))
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(eq(schema.releaseItems.releaseId, releaseId))
    .orderBy(asc(schema.releaseItems.id));
}

export async function listReleases(v: Viewer) {
  requirePermission(v, "release", "view");
  const rows = await db
    .select({
      id: schema.releases.id,
      version: schema.releases.version,
      releaseDate: schema.releases.releaseDate,
      summary: schema.releases.summary,
      status: schema.releases.status,
      publishedAt: schema.releases.publishedAt,
      ticketCount: sql<number>`(select count(*)::int from ${schema.releaseItems} ri where ri.release_id = ${outer("releases")})`,
      crCount: sql<number>`(select count(*)::int from ${schema.releaseItems} ri join ${schema.tickets} t on t.id = ri.ticket_id where ri.release_id = ${outer("releases")} and t.classification = 'CR')`,
      bugCount: sql<number>`(select count(*)::int from ${schema.releaseItems} ri join ${schema.tickets} t on t.id = ri.ticket_id where ri.release_id = ${outer("releases")} and t.classification = 'BUG')`,
      mandays: sql<string>`coalesce((select sum(mi.mandays) from ${schema.releaseItems} ri join ${schema.mouItems} mi on mi.ticket_id = ri.ticket_id and mi.removed_at is null where ri.release_id = ${outer("releases")}), 0)`,
    })
    .from(schema.releases)
    // Customer hanya melihat Riwayat Rilis yang sudah dipublish.
    .where(isCustomer(v) ? eq(schema.releases.status, "published") : undefined)
    .orderBy(desc(sql`coalesce(${schema.releases.publishedAt}, ${schema.releases.createdAt})`));
  return rows.map((r) => ({ ...r, mandays: Number(r.mandays) }));
}

export async function getRelease(v: Viewer, version: string) {
  requirePermission(v, "release", "view");
  const [r] = await db.select().from(schema.releases).where(eq(schema.releases.version, version));
  if (!r || (isCustomer(v) && r.status !== "published")) throw new NotFoundError(`Release ${version} tidak ditemukan.`);
  const items = await releaseItems(r.id);
  const visible = isCustomer(v) ? items.filter((i) => i.orgId === v.orgId) : items;
  return {
    ...r,
    items: visible.map((i) => ({ ...i, mandays: i.mandays == null ? null : Number(i.mandays), classificationLabel: i.classification ? CLASSIFICATION_LABEL[i.classification] : "—" })),
    can: {
      edit: !isCustomer(v) && r.status === "draft" && can(v, "release", "update"),
      publish: !isCustomer(v) && r.status === "draft" && can(v, "release", "approve"),
      delete: !isCustomer(v) && r.status === "draft" && can(v, "release", "delete"),
    },
  };
}

/** Tiket yang bisa dimasukkan ke Release: status Menunggu Rilis & belum ada di Release lain. */
export async function releasableTickets(v: Viewer) {
  requirePermission(v, "release", "create");
  return db
    .select({ id: schema.tickets.id, number: schema.tickets.number, title: schema.tickets.title, module: schema.modules.name, classification: schema.tickets.classification })
    .from(schema.tickets)
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(and(eq(schema.tickets.status, "READY_RELEASE"), isNull(schema.tickets.deletedAt), sql`not exists (select 1 from ${schema.releaseItems} ri where ri.ticket_id = ${outer("tickets")})`))
    .orderBy(asc(schema.tickets.id));
}

async function assertReleasable(ticketIds: number[], releaseId?: number) {
  const ts = await db.select().from(schema.tickets).where(inArray(schema.tickets.id, ticketIds));
  for (const t of ts) if (t.status !== "READY_RELEASE") throw new AppError(`${t.number} belum lolos UAT (status harus Menunggu Rilis).`, 409);
  const taken = await db
    .select({ number: schema.tickets.number })
    .from(schema.releaseItems)
    .innerJoin(schema.tickets, eq(schema.tickets.id, schema.releaseItems.ticketId))
    .where(and(inArray(schema.releaseItems.ticketId, ticketIds), releaseId ? sql`${schema.releaseItems.releaseId} <> ${releaseId}` : undefined));
  if (taken.length) throw new AppError(`1 tiket hanya masuk ke 1 Release: ${taken.map((t) => t.number).join(", ")}.`, 409);
  return ts;
}

/** Catatan perubahan default = Catatan UAT kartu (PRD §11.3). */
async function defaultNotes(ticketIds: number[]) {
  const cards = await db.select({ ticketId: schema.cards.ticketId, uatNote: schema.cards.uatNote }).from(schema.cards).where(inArray(schema.cards.ticketId, ticketIds));
  return new Map(cards.map((c) => [c.ticketId, c.uatNote ?? ""]));
}

export async function createRelease(v: Viewer, input: { version: string; summary?: string; releaseDate?: string; ticketIds: number[] }) {
  requirePermission(v, "release", "create");
  const version = input.version.trim();
  assert(/^\S.{0,40}$/.test(version), "Isi versi rilis, mis. v1.2.");
  assert(input.ticketIds.length > 0, "Pilih minimal 1 tiket berstatus Menunggu Rilis.");
  const [dup] = await db.select({ id: schema.releases.id }).from(schema.releases).where(eq(schema.releases.version, version));
  if (dup) throw new AppError(`Versi ${version} sudah ada.`, 409);
  await assertReleasable(input.ticketIds);
  const notes = await defaultNotes(input.ticketIds);
  return db.transaction(async (tx) => {
    const [r] = await tx.insert(schema.releases).values({ version, summary: input.summary ?? "", releaseDate: input.releaseDate ?? fmtIso(new Date()), createdBy: v.id }).returning();
    await tx.insert(schema.releaseItems).values(input.ticketIds.map((ticketId) => ({ releaseId: r.id, ticketId, changeNote: notes.get(ticketId) ?? "" })));
    await audit(tx, actorOf(v), { module: "Release", entity: "release", entityId: version, action: "create", newValue: { tickets: input.ticketIds.length } });
    return r;
  });
}

export async function updateRelease(v: Viewer, id: number, patch: { version?: string; summary?: string; releaseDate?: string; addTicketIds?: number[]; removeTicketIds?: number[]; notes?: Record<number, string> }) {
  requirePermission(v, "release", "update");
  const r = await loadRelease(id);
  if (r.status !== "draft") throw new AppError("Release yang sudah dipublish tidak bisa diubah.", 409);
  if (patch.addTicketIds?.length) await assertReleasable(patch.addTicketIds, id);
  const notes = patch.addTicketIds?.length ? await defaultNotes(patch.addTicketIds) : new Map();
  return db.transaction(async (tx) => {
    const set: Partial<typeof schema.releases.$inferInsert> = {};
    if (patch.version !== undefined) set.version = patch.version.trim();
    if (patch.summary !== undefined) set.summary = patch.summary;
    if (patch.releaseDate !== undefined) set.releaseDate = patch.releaseDate;
    if (Object.keys(set).length) await tx.update(schema.releases).set(set).where(eq(schema.releases.id, id));
    if (patch.addTicketIds?.length) await tx.insert(schema.releaseItems).values(patch.addTicketIds.map((ticketId) => ({ releaseId: id, ticketId, changeNote: notes.get(ticketId) ?? "" })));
    if (patch.removeTicketIds?.length) await tx.delete(schema.releaseItems).where(and(eq(schema.releaseItems.releaseId, id), inArray(schema.releaseItems.ticketId, patch.removeTicketIds)));
    for (const [itemId, note] of Object.entries(patch.notes ?? {})) {
      await tx.update(schema.releaseItems).set({ changeNote: note }).where(and(eq(schema.releaseItems.id, Number(itemId)), eq(schema.releaseItems.releaseId, id)));
    }
    await audit(tx, actorOf(v), { module: "Release", entity: "release", entityId: r.version, action: "update", newValue: patch });
  });
}

export async function deleteRelease(v: Viewer, id: number) {
  requirePermission(v, "release", "delete");
  const r = await loadRelease(id);
  if (r.status !== "draft") throw new AppError("Release yang sudah dipublish tidak bisa dihapus.", 409);
  await db.transaction(async (tx) => {
    await tx.delete(schema.releases).where(eq(schema.releases.id, id));
    await audit(tx, actorOf(v), { module: "Release", entity: "release", entityId: r.version, action: "delete" });
  });
}

/**
 * Publish Rilis (izin Release → Setujui): semua tiket → Selesai, kredit CR dipotong final,
 * WA grup + japri pelapor, webhook (PRD §11.3 langkah 3). Wajib konfirmasi sudah deploy (PRD §12.8).
 */
export async function publishRelease(v: Viewer, id: number, input: { deployedConfirmed: boolean }) {
  requirePermission(v, "release", "approve");
  assert(input.deployedConfirmed, "Centang \"Sudah di-deploy ke server produksi\" sebelum publish.");
  return db.transaction(async (tx) => {
    const [r] = await tx.select().from(schema.releases).where(eq(schema.releases.id, id)).for("update");
    if (!r) throw new NotFoundError();
    if (r.status !== "draft") throw new AppError("Release sudah dipublish.", 409);
    const items = await releaseItems(id);
    assert(items.length > 0, "Release belum berisi tiket.");
    const actor = actorOf(v);
    let consumed = 0;
    for (const i of items) {
      const t = await getTicketForUpdate(tx, i.ticketId);
      if (t.status !== "READY_RELEASE") throw new AppError(`${t.number} tidak lagi berstatus Menunggu Rilis.`, 409);
      if (t.classification === "CR" && i.mouItemId) consumed += await consumeItem(tx, i.mouItemId, `Rilis ${r.version}`, actor, r.id);
      await transition(tx, t, "CLOSED", actor, { closeReason: `Dirilis di ${r.version}`, extra: { followUpNote: `Sudah rilis di ${r.version}` } });
    }
    const now = new Date();
    await tx.update(schema.releases).set({ status: "published", publishedAt: now, publishedBy: v.id, releaseDate: r.releaseDate ?? fmtIso(now), pdfUrl: `/api/releases/${r.id}/pdf` }).where(eq(schema.releases.id, id));
    await audit(tx, actor, { module: "Release", entity: "release", entityId: r.version, action: "approve", oldValue: { status: "draft" }, newValue: { status: "published", tickets: items.length, consumedMandays: consumed } });

    const daftar = items.map((i) => `• ${i.number} – ${i.title}`).join("\n");
    await notify(tx, "release_published", { to: [{ group: true }], vars: { versi: r.version, jumlah_tiket: items.length, daftar }, link: links.release(r.version) });
    const reporters = [...new Set(items.map((i) => i.reporterId).filter(Boolean) as string[])];
    for (const userId of reporters) {
      const mine = items.filter((i) => i.reporterId === userId);
      await notify(tx, "release_published", { to: [{ userId }], vars: { versi: r.version, jumlah_tiket: mine.length, daftar: mine.map((i) => `• ${i.number} – ${i.title}`).join("\n") }, link: links.release(r.version) });
    }
    await emitWebhook(tx, "release.published", { version: r.version, tickets: items.map((i) => i.number), consumedMandays: consumed });
    return { version: r.version, tickets: items.length, consumed };
  });
}
