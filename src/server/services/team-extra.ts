import { and, asc, desc, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { isCustomer, requirePermission, type Viewer } from "@/server/access";
import { ForbiddenError, NotFoundError } from "@/server/errors";
import { teamMembers } from "@/server/services/admin";
import { getBoard, getCardDetail, type BoardFilters } from "@/server/services/board";
import { activeTimers, slaBadge } from "@/server/services/sla";
import { listTickets, type TicketQuery } from "@/server/services/ticket-query";
import { loadCalendar } from "@/server/work-calendar";

/**
 * Data tambahan layar Tim desktop (T-D01, T-D02, T-D05, T-D06) yang belum disediakan service inti.
 * Hanya membaca - semua aturan bisnis tetap di service inti. Mengembalikan kode/data (bukan teks tampilan) -
 * label diterjemahkan di komponen (`useLabels`, katalog `team`).
 */

const requireTeam = (v: Viewer) => {
  if (isCustomer(v)) throw new ForbiddenError();
};

// ---------------------------------------------------------------------------
// T-D01 Dashboard: beban developer, tiket masuk 14 hari, aktivitas, ruang lingkup menunggu persetujuan
// ---------------------------------------------------------------------------

export async function dashboardExtras(v: Viewer) {
  requirePermission(v, "dashboard", "view");
  requireTeam(v);
  const since14 = new Date(Date.now() - 13 * 86_400_000);
  const [[week], workload, intake, activity, scopeWaiting] = await Promise.all([
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(schema.tickets)
      .where(and(isNull(schema.tickets.deletedAt), gte(schema.tickets.reportedAt, new Date(Date.now() - 7 * 86_400_000)))),
    db
      .select({ id: schema.users.id, name: schema.users.name, level: schema.users.level, jobTitle: schema.users.jobTitle, n: sql<number>`count(*)::int` })
      .from(schema.cardAssignees)
      .innerJoin(schema.cards, eq(schema.cards.id, schema.cardAssignees.cardId))
      .innerJoin(schema.boardColumns, eq(schema.boardColumns.id, schema.cards.columnId))
      .innerJoin(schema.users, eq(schema.users.id, schema.cardAssignees.userId))
      .where(and(sql`${schema.boardColumns.systemKey} is distinct from 'done'`, sql`${schema.boardColumns.systemKey} is distinct from 'uat'`))
      .groupBy(schema.users.id, schema.users.name, schema.users.level, schema.users.jobTitle)
      .orderBy(desc(sql`count(*)`))
      .limit(5),
    db
      .select({
        day: sql<string>`to_char(${schema.tickets.reportedAt} at time zone 'Asia/Jakarta', 'YYYY-MM-DD')`,
        cr: sql<number>`count(*) filter (where ${schema.tickets.classification} = 'CR' or (${schema.tickets.classification} is null and ${schema.tickets.typeSuggested} = 'CR'))::int`,
        total: sql<number>`count(*)::int`,
      })
      .from(schema.tickets)
      .where(and(isNull(schema.tickets.deletedAt), gte(schema.tickets.reportedAt, new Date(`${new Date(since14.getTime() + 7 * 3600_000).toISOString().slice(0, 10)}T00:00:00+07:00`))))
      .groupBy(sql`1`),
    db
      .select({ number: schema.tickets.number, fromStatus: schema.ticketEvents.fromStatus, toStatus: schema.ticketEvents.toStatus, createdAt: schema.ticketEvents.createdAt, actorName: schema.users.name })
      .from(schema.ticketEvents)
      .innerJoin(schema.tickets, eq(schema.tickets.id, schema.ticketEvents.ticketId))
      .leftJoin(schema.users, eq(schema.users.id, schema.ticketEvents.actorId))
      .where(sql`${schema.ticketEvents.fromStatus} is distinct from ${schema.ticketEvents.toStatus}`)
      .orderBy(desc(schema.ticketEvents.createdAt), desc(schema.ticketEvents.id))
      .limit(5),
    // Ruang lingkup CR menunggu persetujuan DSSP - tertahan tanpa batas waktu (PRD §11.2 no. 6), terlama di atas.
    db
      .select({ number: schema.tickets.number, since: schema.ticketScopes.submittedAt })
      .from(schema.tickets)
      .innerJoin(schema.ticketScopes, and(eq(schema.ticketScopes.ticketId, schema.tickets.id), eq(schema.ticketScopes.status, "submitted")))
      .where(and(eq(schema.tickets.status, "SCOPE_WAITING_APPROVAL"), isNull(schema.tickets.deletedAt)))
      .orderBy(asc(schema.ticketScopes.submittedAt)),
  ]);

  // 14 hari terakhir (WIB), termasuk hari tanpa tiket.
  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 86_400_000 + 7 * 3600_000).toISOString().slice(0, 10));
  const intake14 = days.map((d) => {
    const r = intake.find((x) => x.day === d);
    return { day: d, cr: r?.cr ?? 0, other: (r?.total ?? 0) - (r?.cr ?? 0) };
  });

  return {
    newThisWeek: week.n,
    workload: workload.map((w) => ({ id: w.id, name: w.name, level: w.level, jobTitle: w.jobTitle, activeCards: w.n })),
    intake14,
    // actorName null = aksi sistem (label "Sistem"/"System" di UI).
    activity: activity.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() })),
    scopeWaiting: { count: scopeWaiting.length, oldest: scopeWaiting[0] ? { number: scopeWaiting[0].number, since: scopeWaiting[0].since?.toISOString() ?? null } : null },
  };
}

// ---------------------------------------------------------------------------
// T-D02 Inbox: chip filter tim (Belum direspon, Level, SLA ≤ 20%, Menunggu customer)
// ---------------------------------------------------------------------------

export const INBOX_CHIPS = ["active", "pending", "L1", "L2", "L3", "sla", "waiting", "closed"] as const;
export type InboxChip = (typeof INBOX_CHIPS)[number];

const WAITING: TicketQuery["status"] = ["NEED_INFO", "SCOPE_WAITING_APPROVAL", "UAT"];
const ACTIVE_SQL = sql`${schema.tickets.status} not in ('CLOSED','CANCELLED','TERMINATED')`;

/** Daftar tiket tim + chip filter. Chip yang butuh data tim (level, status respon, SLA) disaring dari hasil `listTickets`. */
export async function listInboxTickets(v: Viewer, query: TicketQuery, chip: InboxChip) {
  requireTeam(v);
  if (chip === "active") return listTickets(v, { ...query, view: "active" });
  if (chip === "closed") return listTickets(v, { ...query, view: "closed" });
  if (chip === "waiting") return listTickets(v, { ...query, view: "active", status: WAITING });
  const all = await listTickets(v, { ...query, view: "active", all: true });
  const rows = all.rows.filter((r) => {
    const t = r.team;
    if (!t) return false;
    if (chip === "pending") return t.responseStatus === "PENDING";
    if (chip === "sla") return t.sla?.state === "warn" || t.sla?.state === "breached";
    return t.currentLevel === chip;
  });
  const size = Math.min(Math.max(query.size ?? 10, 5), 100);
  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(Math.max(query.page ?? 1, 1), pageCount);
  return { ...all, rows: rows.slice((page - 1) * size, page * size), total: rows.length, page, size, pageCount };
}

export async function countInboxChips(v: Viewer) {
  requirePermission(v, "tickets", "view");
  requireTeam(v);
  const [r] = await db
    .select({
      active: sql<number>`count(*) filter (where ${ACTIVE_SQL})::int`,
      pending: sql<number>`count(*) filter (where ${ACTIVE_SQL} and ${schema.tickets.responseStatus} = 'PENDING')::int`,
      L1: sql<number>`count(*) filter (where ${ACTIVE_SQL} and ${schema.tickets.currentLevel} = 'L1')::int`,
      L2: sql<number>`count(*) filter (where ${ACTIVE_SQL} and ${schema.tickets.currentLevel} = 'L2')::int`,
      L3: sql<number>`count(*) filter (where ${ACTIVE_SQL} and ${schema.tickets.currentLevel} = 'L3')::int`,
      waiting: sql<number>`count(*) filter (where ${schema.tickets.status} in ('NEED_INFO','SCOPE_WAITING_APPROVAL','UAT'))::int`,
      closed: sql<number>`count(*) filter (where ${schema.tickets.status} = 'CLOSED')::int`,
    })
    .from(schema.tickets)
    .where(isNull(schema.tickets.deletedAt));
  const cal = await loadCalendar();
  const timers = await db
    .select()
    .from(schema.slaTimers)
    .innerJoin(schema.tickets, eq(schema.tickets.id, schema.slaTimers.ticketId))
    .where(and(isNull(schema.slaTimers.completedAt), isNull(schema.tickets.deletedAt), ACTIVE_SQL, inArray(schema.slaTimers.kind, ["response", "classify", "fix", "scope_draft"])));
  const risky = new Set(timers.filter((t) => ["warn", "breached"].includes(slaBadge(t.sla_timers, cal).state)).map((t) => t.sla_timers.ticketId));
  return { ...r, sla: risky.size } as Record<InboxChip, number>;
}

/** Modul aktif untuk filter Inbox / Board. */
export async function moduleOptions() {
  return db.select({ id: schema.modules.id, name: schema.modules.name }).from(schema.modules).where(eq(schema.modules.isActive, true)).orderBy(asc(schema.modules.position), asc(schema.modules.name));
}

// ---------------------------------------------------------------------------
// T-D05 Detail kartu: SLA tiket, lampiran kartu
// ---------------------------------------------------------------------------

export async function cardExtras(v: Viewer, cardId: number, ticketId: number | null) {
  requirePermission(v, "board", "view");
  requireTeam(v);
  const [files, timers] = await Promise.all([
    db.select({ id: schema.attachments.id, fileName: schema.attachments.fileName, mime: schema.attachments.mime, size: schema.attachments.size }).from(schema.attachments).where(and(eq(schema.attachments.ownerType, "card"), eq(schema.attachments.ownerId, cardId))),
    ticketId ? activeTimers(db, [ticketId]) : Promise.resolve([]),
  ]);
  const cal = await loadCalendar();
  const timer = timers.find((t) => t.kind === "fix" || t.kind === "uat");
  const sla = timer ? slaBadge(timer, cal) : null;
  return {
    attachments: files.map((f) => ({ ...f, url: `/api/files/${f.id}` })),
    sla: sla ? { kind: sla.kind, state: sla.state, remainingMinutes: sla.remainingMinutes, dueAt: sla.dueAt.toISOString() } : null,
  };
}

// ---------------------------------------------------------------------------
// T-D03 Detail tiket: timer SLA aktif + target (untuk bar progres)
// ---------------------------------------------------------------------------

export async function ticketTimers(v: Viewer, ticketId: number) {
  requirePermission(v, "tickets", "view");
  requireTeam(v);
  const [timers, cal] = await Promise.all([activeTimers(db, [ticketId]), loadCalendar()]);
  const order = ["response", "classify", "fix", "scope_draft", "uat", "confirm"];
  return timers
    .sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))
    .map((t) => {
      const b = slaBadge(t, cal);
      return { kind: t.kind, state: b.state, remainingMinutes: b.remainingMinutes, targetMinutes: t.targetMinutes, dueAt: b.dueAt.toISOString() };
    });
}

// ---------------------------------------------------------------------------
// T-D06 Tugas Saya: jumlah selesai minggu ini
// ---------------------------------------------------------------------------

export async function myDoneThisWeek(v: Viewer) {
  requireTeam(v);
  const monday = new Date();
  const wib = new Date(monday.getTime() + 7 * 3600_000);
  const dow = (wib.getUTCDay() + 6) % 7;
  const start = new Date(`${new Date(wib.getTime() - dow * 86_400_000).toISOString().slice(0, 10)}T00:00:00+07:00`);
  const [[t], [c]] = await Promise.all([
    db
      .select({ n: sql<number>`count(distinct ${schema.ticketEvents.ticketId})::int` })
      .from(schema.ticketEvents)
      .where(and(eq(schema.ticketEvents.actorId, v.id), gte(schema.ticketEvents.createdAt, start), sql`${schema.ticketEvents.fromStatus} is distinct from ${schema.ticketEvents.toStatus}`)),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(schema.cardAssignees)
      .innerJoin(schema.cards, eq(schema.cards.id, schema.cardAssignees.cardId))
      .innerJoin(schema.boardColumns, eq(schema.boardColumns.id, schema.cards.columnId))
      .where(and(eq(schema.cardAssignees.userId, v.id), inArray(schema.boardColumns.systemKey, ["uat", "done"]), gte(schema.cards.updatedAt, start))),
  ]);
  return t.n + c.n;
}

/** Tautkan lampiran yang baru diunggah (`/api/files` owner=card, masih pending) ke kartu (PRD §9.3 Lampiran). */
export async function linkCardAttachments(v: Viewer, cardId: number, attachmentIds: number[]) {
  requirePermission(v, "board", "update");
  requireTeam(v);
  if (!attachmentIds.length) return { linked: 0 };
  const [card] = await db.select({ id: schema.cards.id }).from(schema.cards).where(eq(schema.cards.id, cardId));
  if (!card) throw new ForbiddenError("Kartu tidak ditemukan.");
  const rows = await db
    .update(schema.attachments)
    .set({ ownerId: cardId })
    .where(and(inArray(schema.attachments.id, attachmentIds), eq(schema.attachments.ownerType, "card"), eq(schema.attachments.ownerId, 0), eq(schema.attachments.uploadedBy, v.id)))
    .returning({ id: schema.attachments.id });
  return { linked: rows.length };
}

/** Nama papan (judul T-D04). */
export async function boardName(boardId = 1) {
  const [b] = await db.select({ name: schema.boards.name }).from(schema.boards).where(eq(schema.boards.id, boardId));
  return b?.name ?? "Board";
}

/** Data layar T-D04 / T-D05: board (filter dari URL) + anggota + modul + kartu yang dibuka (`?card=`). */
export async function boardScreenData(v: Viewer, sp: Record<string, string | string[] | undefined>, basePath: string) {
  const get = (k: string) => {
    const x = sp[k];
    return (Array.isArray(x) ? x[0] : x) || undefined;
  };
  const filters: BoardFilters = {
    mine: get("mine") === "1",
    assigneeId: get("assignee"),
    label: get("label"),
    priority: get("priority"),
    moduleId: Number(get("module")) || undefined,
    q: get("q"),
  };
  const cardId = Number(get("card"));
  const [board, name, members, modules, card] = await Promise.all([
    getBoard(v, filters),
    boardName(),
    teamMembers(v),
    moduleOptions(),
    cardId > 0
      ? getCardDetail(v, cardId)
          .then(async (detail) => ({ detail, extras: await cardExtras(v, detail.id, detail.ticketId) }))
          .catch((e) => {
            if (e instanceof NotFoundError) return null;
            throw e;
          })
      : Promise.resolve(null),
  ]);
  const keep = new URLSearchParams();
  for (const [k, val] of Object.entries(sp)) if (k !== "card" && typeof val === "string" && val) keep.set(k, val);
  return { board, boardName: name, members: members.map((m) => ({ id: m.id, name: m.name, level: m.level })), modules, card, closeHref: `/t-d04${keep.size ? `?${keep}` : ""}`, basePath };
}
