import { and, asc, eq, inArray, ne, sql } from "drizzle-orm";
import { db, schema, type Tx } from "@/server/db";
import { audit, type Actor } from "@/server/audit";
import { actorOf, can, requirePermission, scopeOf, type Viewer } from "@/server/access";
import { AppError, ForbiddenError, NotFoundError, assert } from "@/server/errors";
import { links, notify } from "@/server/notify";
import { getSetting } from "@/server/settings";
import { completeTimers, startTimer, activeTimers, slaBadge } from "@/server/services/sla";
import { getTicketForUpdate, postMessage, transition, type TicketRow } from "@/server/services/ticket-core";
import { durationToMinutes, loadCalendar, dayMinutes } from "@/server/work-calendar";
import { CLASSIFICATION_LABEL, fmtLongDate } from "@/lib/labels";

/** Papan default - MVP satu papan untuk seluruh tim (PRD §9). */
export const DEFAULT_BOARD_ID = 1;

type CardRow = typeof schema.cards.$inferSelect;

async function systemColumn(tx: Tx, key: "todo" | "uat" | "done", boardId = DEFAULT_BOARD_ID) {
  const [c] = await tx
    .select()
    .from(schema.boardColumns)
    .where(and(eq(schema.boardColumns.boardId, boardId), eq(schema.boardColumns.systemKey, key)));
  if (!c) throw new Error(`Kolom sistem '${key}' belum ada di board ${boardId}`);
  return c;
}

async function appendPosition(tx: Tx, columnId: number) {
  const [r] = await tx
    .select({ max: sql<number>`coalesce(max(${schema.cards.position}), -1)` })
    .from(schema.cards)
    .where(eq(schema.cards.columnId, columnId));
  return Number(r.max) + 1;
}

/** Kartu otomatis saat tiket "oke & jelas" (PRD §9.1): Bug ditetapkan / CR ditandatangani. */
export async function createCardForTicket(
  tx: Tx,
  t: TicketRow,
  actor: Actor,
  opts: { mandays?: string | null; dueDate?: string | null } = {},
) {
  const [existing] = await tx.select({ id: schema.cards.id }).from(schema.cards).where(eq(schema.cards.ticketId, t.id));
  if (existing) return existing.id;
  const todo = await systemColumn(tx, "todo");
  const [mod] = await tx.select({ name: schema.modules.name }).from(schema.modules).where(eq(schema.modules.id, t.moduleId));
  const [card] = await tx
    .insert(schema.cards)
    .values({
      boardId: DEFAULT_BOARD_ID,
      columnId: todo.id,
      ticketId: t.id,
      title: t.title,
      description: t.description,
      labels: [t.classification ? CLASSIFICATION_LABEL[t.classification] : "Tiket", mod?.name ?? ""].filter(Boolean),
      priority: t.priority,
      dueDate: opts.dueDate ?? null,
      mandays: opts.mandays ?? null,
      position: await appendPosition(tx, todo.id),
      createdBy: actor.userId,
    })
    .returning({ id: schema.cards.id });
  // Assignee kartu = developer (PRD §9.3, §10.2 #12). Penanggung jawab tiket bisa masih L1/L2 (mis. L1 yang
  // memberi respon awal) - kartu dibiarkan tanpa assignee sampai L2 menugaskan developer.
  if (t.assigneeId) {
    const [owner] = await tx.select({ level: schema.users.level }).from(schema.users).where(eq(schema.users.id, t.assigneeId));
    if (owner?.level === "L3") await tx.insert(schema.cardAssignees).values({ cardId: card.id, userId: t.assigneeId }).onConflictDoNothing();
  }
  await audit(tx, actor, { module: "Board", entity: "card", entityId: card.id, action: "create", newValue: { ticket: t.number, column: todo.name } });
  return card.id;
}

/** Pindah kartu tiket ke kolom sistem (UAT gagal → To Do, UAT OK → Done, CR dihentikan → Done terkunci). */
export async function moveTicketCardTo(tx: Tx, ticketId: number, key: "todo" | "done", opts: { terminated?: boolean } = {}) {
  const [card] = await tx.select().from(schema.cards).where(eq(schema.cards.ticketId, ticketId));
  if (!card) return;
  const col = await systemColumn(tx, key, card.boardId);
  await tx
    .update(schema.cards)
    .set({
      columnId: col.id,
      position: key === "todo" ? 0 : await appendPosition(tx, col.id),
      terminated: opts.terminated ?? card.terminated,
      labels: opts.terminated ? [...card.labels.filter((l) => l !== "Dihentikan"), "Dihentikan"] : card.labels,
      updatedAt: new Date(),
    })
    .where(eq(schema.cards.id, card.id));
  if (key === "todo") await renumber(tx, col.id);
}

async function renumber(tx: Tx, columnId: number, ordered?: number[]) {
  const ids = ordered ?? (await tx.select({ id: schema.cards.id }).from(schema.cards).where(eq(schema.cards.columnId, columnId)).orderBy(asc(schema.cards.position), asc(schema.cards.id))).map((r) => r.id);
  for (let i = 0; i < ids.length; i++) await tx.update(schema.cards).set({ position: i }).where(eq(schema.cards.id, ids[i]));
}

async function loadCard(tx: Tx, cardId: number): Promise<CardRow> {
  const [c] = await tx.select().from(schema.cards).where(eq(schema.cards.id, cardId));
  if (!c) throw new NotFoundError("Kartu tidak ditemukan.");
  return c;
}

async function assertCardScope(tx: Tx, v: Viewer, card: CardRow) {
  if (scopeOf(v, "board") !== "own") return;
  const [mine] = await tx
    .select({ userId: schema.cardAssignees.userId })
    .from(schema.cardAssignees)
    .where(and(eq(schema.cardAssignees.cardId, card.id), eq(schema.cardAssignees.userId, v.id)));
  if (!mine && card.createdBy !== v.id) throw new ForbiddenError("Anda hanya bisa mengubah kartu milik sendiri.");
}

// ---------------------------------------------------------------------------
// Baca board
// ---------------------------------------------------------------------------

export type BoardFilters = { mine?: boolean; assigneeId?: string; label?: string; priority?: string; moduleId?: number; q?: string };

export async function getBoard(v: Viewer, filters: BoardFilters = {}, boardId = DEFAULT_BOARD_ID) {
  requirePermission(v, "board", "view");
  const columns = await db.select().from(schema.boardColumns).where(eq(schema.boardColumns.boardId, boardId)).orderBy(asc(schema.boardColumns.position));
  const cards = await db
    .select({
      card: schema.cards,
      ticketNumber: schema.tickets.number,
      ticketStatus: schema.tickets.status,
      classification: schema.tickets.classification,
      moduleId: schema.tickets.moduleId,
      moduleName: schema.modules.name,
    })
    .from(schema.cards)
    .leftJoin(schema.tickets, eq(schema.tickets.id, schema.cards.ticketId))
    .leftJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(eq(schema.cards.boardId, boardId))
    .orderBy(asc(schema.cards.position), asc(schema.cards.id));

  const cardIds = cards.map((c) => c.card.id);
  const assignees = cardIds.length
    ? await db
        .select({ cardId: schema.cardAssignees.cardId, id: schema.users.id, name: schema.users.name })
        .from(schema.cardAssignees)
        .innerJoin(schema.users, eq(schema.users.id, schema.cardAssignees.userId))
        .where(inArray(schema.cardAssignees.cardId, cardIds))
    : [];
  const checklist = cardIds.length
    ? await db
        .select({ cardId: schema.cardChecklistItems.cardId, total: sql<number>`count(*)::int`, done: sql<number>`count(*) filter (where ${schema.cardChecklistItems.isDone})::int` })
        .from(schema.cardChecklistItems)
        .where(inArray(schema.cardChecklistItems.cardId, cardIds))
        .groupBy(schema.cardChecklistItems.cardId)
    : [];
  const cal = await loadCalendar();
  const ticketIds = cards.flatMap((c) => (c.card.ticketId ? [c.card.ticketId] : []));
  const timers = await activeTimers(db, ticketIds);

  const q = filters.q?.trim().toLowerCase();
  const out = cards
    .map((c) => {
      const as = assignees.filter((a) => a.cardId === c.card.id).map(({ id, name }) => ({ id, name }));
      const cl = checklist.find((x) => x.cardId === c.card.id);
      const timer = timers.find((t) => t.ticketId === c.card.ticketId && (t.kind === "fix" || t.kind === "uat"));
      return {
        id: c.card.id,
        columnId: c.card.columnId,
        title: c.card.title,
        labels: c.card.labels,
        priority: c.card.priority,
        dueDate: c.card.dueDate,
        mandays: c.card.mandays,
        position: c.card.position,
        terminated: c.card.terminated,
        ticketNumber: c.ticketNumber,
        ticketStatus: c.ticketStatus,
        moduleId: c.moduleId,
        moduleName: c.moduleName,
        assignees: as,
        checklist: cl ? { done: cl.done, total: cl.total } : null,
        sla: timer ? slaBadge(timer, cal) : null,
      };
    })
    .filter((c) => {
      if (filters.mine && !c.assignees.some((a) => a.id === v.id)) return false;
      if (filters.assigneeId && !c.assignees.some((a) => a.id === filters.assigneeId)) return false;
      if (filters.label && !c.labels.includes(filters.label)) return false;
      if (filters.priority && c.priority !== filters.priority) return false;
      if (filters.moduleId && c.moduleId !== filters.moduleId) return false;
      if (q && q.length >= 3 && !`${c.title} ${c.ticketNumber ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });

  return {
    columns: columns.map((col) => ({ ...col, locked: col.systemKey === "uat" || col.systemKey === "done", cards: out.filter((c) => c.columnId === col.id) })),
    canCreate: can(v, "board", "create"),
    canUpdate: can(v, "board", "update"),
    canDelete: can(v, "board", "delete"),
  };
}

export async function getCardDetail(v: Viewer, cardId: number) {
  requirePermission(v, "board", "view");
  const card = await loadCard(db, cardId);
  const [ticket] = card.ticketId
    ? await db.select({ number: schema.tickets.number, status: schema.tickets.status, reporterName: schema.users.name }).from(schema.tickets).leftJoin(schema.users, eq(schema.users.id, schema.tickets.reporterId)).where(eq(schema.tickets.id, card.ticketId))
    : [];
  const [assignees, checklist, comments, column] = await Promise.all([
    db.select({ id: schema.users.id, name: schema.users.name }).from(schema.cardAssignees).innerJoin(schema.users, eq(schema.users.id, schema.cardAssignees.userId)).where(eq(schema.cardAssignees.cardId, cardId)),
    db.select().from(schema.cardChecklistItems).where(eq(schema.cardChecklistItems.cardId, cardId)).orderBy(asc(schema.cardChecklistItems.position)),
    db.select({ id: schema.cardComments.id, body: schema.cardComments.body, createdAt: schema.cardComments.createdAt, author: schema.users.name }).from(schema.cardComments).innerJoin(schema.users, eq(schema.users.id, schema.cardComments.authorId)).where(eq(schema.cardComments.cardId, cardId)).orderBy(asc(schema.cardComments.createdAt)),
    db.select().from(schema.boardColumns).where(eq(schema.boardColumns.id, card.columnId)),
  ]);
  return { ...card, ticket: ticket ?? null, assignees, checklist, comments, column: column[0] };
}

// ---------------------------------------------------------------------------
// Pindah kartu (drag & drop / "Pindah ke…")
// ---------------------------------------------------------------------------

export async function moveCard(v: Viewer, input: { cardId: number; toColumnId: number; toIndex?: number; uatNote?: string }) {
  requirePermission(v, "board", "update");
  return db.transaction(async (tx) => {
    const card = await loadCard(tx, input.cardId);
    await assertCardScope(tx, v, card);
    if (card.terminated) throw new AppError("Kartu CR yang dihentikan tidak bisa dipindah.", 409);
    const [to] = await tx.select().from(schema.boardColumns).where(and(eq(schema.boardColumns.id, input.toColumnId), eq(schema.boardColumns.boardId, card.boardId)));
    if (!to) throw new NotFoundError("Kolom tujuan tidak ditemukan.");
    const [from] = await tx.select().from(schema.boardColumns).where(eq(schema.boardColumns.id, card.columnId));
    const actor = actorOf(v);

    if (to.id !== from.id && card.ticketId) {
      const t = await getTicketForUpdate(tx, card.ticketId);
      if (to.systemKey === "done") throw new AppError("Kartu tiket pindah ke Done otomatis setelah customer menyatakan UAT sesuai.", 409);
      if (to.systemKey === "uat") {
        const note = input.uatNote?.trim() ?? "";
        assert(note.length >= 10, "Catatan UAT wajib diisi (apa yang berubah & cara mengecek, min. 10 karakter).");
        await sendTicketToUat(tx, t, note, actor);
        await tx.update(schema.cards).set({ uatNote: note }).where(eq(schema.cards.id, card.id));
      } else if (from.systemKey === "uat" && t.status === "UAT") {
        await transition(tx, t, "IN_DEVELOPMENT", actor, { note: "Kartu ditarik kembali dari Siap UAT oleh tim" });
        await completeTimers(tx, t.id, ["uat"]);
      }
    }

    const siblings = (await tx.select({ id: schema.cards.id }).from(schema.cards).where(and(eq(schema.cards.columnId, to.id), ne(schema.cards.id, card.id))).orderBy(asc(schema.cards.position), asc(schema.cards.id))).map((r) => r.id);
    const idx = Math.max(0, Math.min(input.toIndex ?? siblings.length, siblings.length));
    siblings.splice(idx, 0, card.id);
    await tx.update(schema.cards).set({ columnId: to.id, updatedAt: new Date() }).where(eq(schema.cards.id, card.id));
    await renumber(tx, to.id, siblings);
    if (from.id !== to.id) {
      await renumber(tx, from.id);
      await audit(tx, actor, { module: "Board", entity: "card", entityId: card.id, action: "update", oldValue: { column: from.name }, newValue: { column: to.name } });
    }
    return { ok: true };
  });
}

/** IN_DEVELOPMENT → UAT: catatan UAT diposting ke thread customer + timer UAT + WA japri pelapor (PRD §9.4). */
export async function sendTicketToUat(tx: Tx, t: TicketRow, note: string, actor: Actor) {
  if (t.status !== "IN_DEVELOPMENT") throw new AppError(`Tiket ${t.number} belum berstatus Under Development.`, 409);
  const sla = await getSetting("sla", tx);
  const cal = await loadCalendar(tx);
  await transition(tx, t, "UAT", actor, { note: "Siap dicek (UAT)" });
  await completeTimers(tx, t.id, ["fix"]);
  await postMessage(tx, t.id, `Siap dicek (UAT).\n${note}`, { authorId: actor.userId, kind: "uat_note" });
  const timer = await startTimer(tx, t.id, "uat", Math.round(sla.uatDays * dayMinutes(cal)), cal);
  if (t.reporterId) {
    await notify(tx, "ticket_uat", {
      to: [{ userId: t.reporterId }],
      vars: { no_tiket: t.number, judul: t.title, catatan_uat: note, batas: fmtLongDate(timer.dueAt) },
      link: links.ticket(t.number),
    });
  }
}

// ---------------------------------------------------------------------------
// CRUD kartu, assignee, checklist, komentar, kolom
// ---------------------------------------------------------------------------

export async function createInternalCard(v: Viewer, input: { title: string; description?: string; columnId?: number; priority?: "CRITICAL" | "HIGH" | "NORMAL"; dueDate?: string | null; labels?: string[] }) {
  requirePermission(v, "board", "create");
  assert(input.title.trim().length >= 3, "Judul kartu minimal 3 karakter.");
  return db.transaction(async (tx) => {
    const col = input.columnId ? (await tx.select().from(schema.boardColumns).where(eq(schema.boardColumns.id, input.columnId)))[0] : await systemColumn(tx, "todo");
    if (!col) throw new NotFoundError("Kolom tidak ditemukan.");
    if (col.systemKey === "uat") throw new AppError("Kartu internal tidak bisa dibuat langsung di Siap UAT.");
    const [card] = await tx
      .insert(schema.cards)
      .values({
        boardId: col.boardId,
        columnId: col.id,
        title: input.title.trim(),
        description: input.description ?? "",
        labels: ["Internal", ...(input.labels ?? [])],
        priority: input.priority ?? "NORMAL",
        dueDate: input.dueDate ?? null,
        position: await appendPosition(tx, col.id),
        createdBy: v.id,
      })
      .returning();
    await tx.insert(schema.cardAssignees).values({ cardId: card.id, userId: v.id }).onConflictDoNothing();
    await audit(tx, actorOf(v), { module: "Board", entity: "card", entityId: card.id, action: "create", newValue: { title: card.title } });
    return card;
  });
}

export async function updateCard(v: Viewer, cardId: number, patch: { title?: string; description?: string; priority?: "CRITICAL" | "HIGH" | "NORMAL"; dueDate?: string | null; labels?: string[]; mandays?: string | null }) {
  requirePermission(v, "board", "update");
  return db.transaction(async (tx) => {
    const card = await loadCard(tx, cardId);
    await assertCardScope(tx, v, card);
    if (patch.title !== undefined) assert(patch.title.trim().length >= 3, "Judul kartu minimal 3 karakter.");
    const [updated] = await tx.update(schema.cards).set({ ...patch, updatedAt: new Date() }).where(eq(schema.cards.id, cardId)).returning();
    await audit(tx, actorOf(v), { module: "Board", entity: "card", entityId: cardId, action: "update", oldValue: pick(card, Object.keys(patch)), newValue: patch });
    return updated;
  });
}

export async function deleteCard(v: Viewer, cardId: number) {
  requirePermission(v, "board", "delete");
  return db.transaction(async (tx) => {
    const card = await loadCard(tx, cardId);
    if (card.ticketId) throw new AppError("Kartu yang terhubung ke tiket tidak bisa dihapus.", 409);
    await tx.delete(schema.cards).where(eq(schema.cards.id, cardId));
    await renumber(tx, card.columnId);
    await audit(tx, actorOf(v), { module: "Board", entity: "card", entityId: cardId, action: "delete", oldValue: { title: card.title } });
  });
}

export async function setAssignees(v: Viewer, cardId: number, userIds: string[]) {
  requirePermission(v, "board", "update");
  return db.transaction(async (tx) => {
    const card = await loadCard(tx, cardId);
    await assertCardScope(tx, v, card);
    const before = (await tx.select({ userId: schema.cardAssignees.userId }).from(schema.cardAssignees).where(eq(schema.cardAssignees.cardId, cardId))).map((r) => r.userId);
    const valid = userIds.length
      ? (await tx.select({ id: schema.users.id }).from(schema.users).innerJoin(schema.organizations, eq(schema.organizations.id, schema.users.orgId)).where(and(inArray(schema.users.id, userIds), eq(schema.organizations.type, "vendor"), eq(schema.users.isActive, true)))).map((r) => r.id)
      : [];
    await tx.delete(schema.cardAssignees).where(eq(schema.cardAssignees.cardId, cardId));
    if (valid.length) await tx.insert(schema.cardAssignees).values(valid.map((userId) => ({ cardId, userId })));
    if (card.ticketId) await tx.update(schema.tickets).set({ assigneeId: valid[0] ?? null }).where(eq(schema.tickets.id, card.ticketId));
    const added = valid.filter((id) => !before.includes(id) && id !== v.id);
    if (added.length) {
      const [t] = card.ticketId ? await tx.select({ number: schema.tickets.number }).from(schema.tickets).where(eq(schema.tickets.id, card.ticketId)) : [];
      await notify(tx, "card_assigned", {
        to: added.map((userId) => ({ userId })),
        vars: { judul_kartu: `${t ? `${t.number} · ` : ""}${card.title}${card.mandays ? ` (${Number(card.mandays)} md)` : ""}`, due: card.dueDate ? fmtLongDate(card.dueDate) : "—" },
        link: links.card(card.id),
      });
    }
    await audit(tx, actorOf(v), { module: "Board", entity: "card", entityId: cardId, action: "update", oldValue: { assignees: before }, newValue: { assignees: valid } });
  });
}

export async function addChecklistItem(v: Viewer, cardId: number, text: string) {
  requirePermission(v, "board", "update");
  assert(text.trim().length > 0, "Isi checklist kosong.");
  const card = await loadCard(db, cardId);
  await assertCardScope(db, v, card);
  const [r] = await db.select({ max: sql<number>`coalesce(max(${schema.cardChecklistItems.position}), -1)` }).from(schema.cardChecklistItems).where(eq(schema.cardChecklistItems.cardId, cardId));
  const [item] = await db.insert(schema.cardChecklistItems).values({ cardId, text: text.trim(), position: Number(r.max) + 1 }).returning();
  return item;
}

export async function toggleChecklistItem(v: Viewer, itemId: number, isDone: boolean) {
  requirePermission(v, "board", "update");
  const [item] = await db.select().from(schema.cardChecklistItems).where(eq(schema.cardChecklistItems.id, itemId));
  if (!item) throw new NotFoundError();
  await assertCardScope(db, v, await loadCard(db, item.cardId));
  await db.update(schema.cardChecklistItems).set({ isDone }).where(eq(schema.cardChecklistItems.id, itemId));
}

export async function deleteChecklistItem(v: Viewer, itemId: number) {
  requirePermission(v, "board", "update");
  const [item] = await db.select().from(schema.cardChecklistItems).where(eq(schema.cardChecklistItems.id, itemId));
  if (!item) throw new NotFoundError();
  await assertCardScope(db, v, await loadCard(db, item.cardId));
  await db.delete(schema.cardChecklistItems).where(eq(schema.cardChecklistItems.id, itemId));
}

/** Komentar internal kartu - tidak pernah terlihat customer (PRD §9.3). */
export async function addCardComment(v: Viewer, cardId: number, body: string) {
  requirePermission(v, "board", "view");
  if (v.orgType !== "vendor") throw new ForbiddenError();
  assert(body.trim().length > 0, "Komentar kosong.");
  return db.transaction(async (tx) => {
    const card = await loadCard(tx, cardId);
    const [c] = await tx.insert(schema.cardComments).values({ cardId, authorId: v.id, body: body.trim() }).returning();
    const assignees = (await tx.select({ userId: schema.cardAssignees.userId }).from(schema.cardAssignees).where(eq(schema.cardAssignees.cardId, cardId))).filter((a) => a.userId !== v.id);
    if (assignees.length) {
      await notify(tx, "card_comment", { to: assignees, vars: { pengirim: v.name, judul_kartu: card.title, komentar: body.trim().slice(0, 200) }, link: links.card(cardId) });
    }
    return c;
  });
}

export async function addColumn(v: Viewer, name: string, boardId = DEFAULT_BOARD_ID) {
  requirePermission(v, "board", "create");
  assert(name.trim().length >= 2, "Nama kolom minimal 2 karakter.");
  return db.transaction(async (tx) => {
    // Kolom baru disisipkan sebelum "Siap UAT" agar urutan alur tetap benar.
    const uat = await systemColumn(tx, "uat", boardId);
    await tx.update(schema.boardColumns).set({ position: sql`${schema.boardColumns.position} + 1` }).where(and(eq(schema.boardColumns.boardId, boardId), sql`${schema.boardColumns.position} >= ${uat.position}`));
    const [c] = await tx.insert(schema.boardColumns).values({ boardId, name: name.trim(), position: uat.position }).returning();
    await audit(tx, actorOf(v), { module: "Board", entity: "column", entityId: c.id, action: "create", newValue: { name: c.name } });
    return c;
  });
}

export async function renameColumn(v: Viewer, columnId: number, name: string) {
  requirePermission(v, "board", "update");
  assert(name.trim().length >= 2, "Nama kolom minimal 2 karakter.");
  const [col] = await db.select().from(schema.boardColumns).where(eq(schema.boardColumns.id, columnId));
  if (!col) throw new NotFoundError();
  if (col.systemKey === "uat" || col.systemKey === "done") throw new AppError("Kolom Siap UAT dan Done terkunci.", 409);
  await db.transaction(async (tx) => {
    await tx.update(schema.boardColumns).set({ name: name.trim() }).where(eq(schema.boardColumns.id, columnId));
    await audit(tx, actorOf(v), { module: "Board", entity: "column", entityId: columnId, action: "update", oldValue: { name: col.name }, newValue: { name: name.trim() } });
  });
}

export async function deleteColumn(v: Viewer, columnId: number) {
  requirePermission(v, "board", "delete");
  const [col] = await db.select().from(schema.boardColumns).where(eq(schema.boardColumns.id, columnId));
  if (!col) throw new NotFoundError();
  if (col.systemKey) throw new AppError("Kolom sistem tidak bisa dihapus.", 409);
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.cards).where(eq(schema.cards.columnId, columnId));
  if (n > 0) throw new AppError("Kosongkan kolom sebelum menghapus.", 409);
  await db.transaction(async (tx) => {
    await tx.delete(schema.boardColumns).where(eq(schema.boardColumns.id, columnId));
    await audit(tx, actorOf(v), { module: "Board", entity: "column", entityId: columnId, action: "delete", oldValue: { name: col.name } });
  });
}

/** Due date default kartu Bug dari target SLA perbaikan per prioritas (PRD §9.3). */
export async function bugFixTarget(tx: Tx, priority: "CRITICAL" | "HIGH" | "NORMAL") {
  const sla = await getSetting("sla", tx);
  const cal = await loadCalendar(tx);
  return { minutes: durationToMinutes(sla.bugFix[priority], cal), cal };
}

function pick<T extends object>(o: T, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, (o as Record<string, unknown>)[k]]));
}
