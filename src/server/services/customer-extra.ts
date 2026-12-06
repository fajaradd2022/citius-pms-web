import { and, asc, desc, eq, gte, inArray, isNull, lt, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db, schema } from "@/server/db";
import { can, isCustomer, requirePermission, scopeOf, type Viewer } from "@/server/access";
import { ForbiddenError } from "@/server/errors";
import { defaultCustomerOrg } from "@/server/services/credit";
import { getSetting } from "@/server/settings";
import { dayMinutes, loadCalendar, workMinutesBetween, type WorkCalendar } from "@/server/work-calendar";

/**
 * Data tambahan layar customer (C-D01, C-D05/C-M08, C-D06, C-D07, C-D09, C-D12) yang belum disediakan
 * service utama. Hanya data yang memang boleh dilihat customer: batas UAT & batas tanda tangan MoU adalah
 * tenggat milik customer (PRD §7.5, §11.2) - bukan SLA tim. Tidak ada Status Respon / Analisis Developer.
 */

const workDaysLeft = (due: Date, cal: WorkCalendar, now = new Date()) => (due <= now ? 0 : Math.ceil(workMinutesBetween(now, due, cal) / dayMinutes(cal)));

/** Jumlah hari kerja (inklusif) antara dua tanggal `YYYY-MM-DD`. */
function workDaysBetween(start: string | null, end: string | null, cal: WorkCalendar): number | null {
  if (!start || !end) return null;
  const mins = workMinutesBetween(new Date(`${start}T00:00:00+07:00`), new Date(`${end}T23:59:59+07:00`), cal);
  return Math.max(0, Math.round(mins / dayMinutes(cal)));
}

/** Tiket yang boleh dilihat viewer customer (organisasi sendiri; cakupan "own" → tiket miliknya). */
function ticketScope(v: Viewer): SQL {
  const conds: SQL[] = [isNull(schema.tickets.deletedAt)];
  if (isCustomer(v)) conds.push(eq(schema.tickets.orgId, v.orgId));
  if (scopeOf(v, "tickets") === "own") conds.push(eq(schema.tickets.reporterId, v.id));
  return and(...conds)!;
}

// ---------------------------------------------------------------------------
// Beranda (C-D01)
// ---------------------------------------------------------------------------

/** Tiket yang dibuat bulan berjalan (kartu "Bulan ini"). */
export async function ticketsCreatedThisMonth(v: Viewer): Promise<number> {
  requirePermission(v, "tickets", "view");
  const [r] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(schema.tickets)
    .where(and(ticketScope(v), sql`date_trunc('month', ${schema.tickets.reportedAt} at time zone 'Asia/Jakarta') = date_trunc('month', now() at time zone 'Asia/Jakarta')`));
  return r.n;
}

// ---------------------------------------------------------------------------
// UAT (C-D06, C-D12) - batas UAT customer + catatan UAT dari tim
// ---------------------------------------------------------------------------

export type UatInfo = { readySince: string | null; dueAt: string | null; remainingDays: number | null; note: string | null };

/** Batas UAT (timer `uat` aktif) & catatan UAT terakhir per tiket. */
export async function uatInfo(v: Viewer, ticketIds: number[]): Promise<Record<number, UatInfo>> {
  requirePermission(v, "tickets", "view");
  if (!ticketIds.length) return {};
  const visible = await db.select({ id: schema.tickets.id }).from(schema.tickets).where(and(ticketScope(v), inArray(schema.tickets.id, ticketIds)));
  const ids = visible.map((t) => t.id);
  if (!ids.length) return {};
  const [timers, notes, cal] = await Promise.all([
    db
      .select({ ticketId: schema.slaTimers.ticketId, startedAt: schema.slaTimers.startedAt, dueAt: schema.slaTimers.dueAt })
      .from(schema.slaTimers)
      .where(and(inArray(schema.slaTimers.ticketId, ids), eq(schema.slaTimers.kind, "uat"), isNull(schema.slaTimers.completedAt)))
      .orderBy(desc(schema.slaTimers.startedAt)),
    db
      .select({ ticketId: schema.ticketMessages.ticketId, body: schema.ticketMessages.body, createdAt: schema.ticketMessages.createdAt })
      .from(schema.ticketMessages)
      .where(and(inArray(schema.ticketMessages.ticketId, ids), eq(schema.ticketMessages.kind, "uat_note"), eq(schema.ticketMessages.isInternal, false)))
      .orderBy(desc(schema.ticketMessages.createdAt)),
    loadCalendar(),
  ]);
  const out: Record<number, UatInfo> = {};
  for (const id of ids) {
    const t = timers.find((x) => x.ticketId === id);
    const n = notes.find((x) => x.ticketId === id);
    out[id] = {
      readySince: (t?.startedAt ?? n?.createdAt)?.toISOString() ?? null,
      dueAt: t?.dueAt.toISOString() ?? null,
      remainingDays: t ? workDaysLeft(t.dueAt, cal) : null,
      note: n ? n.body.replace(/^Siap dicek \(UAT\)\.?\s*/i, "").trim() || null : null,
    };
  }
  return out;
}

export type UatHistoryRow = {
  ticketId: number;
  number: string;
  title: string;
  module: string;
  classification: string | null;
  status: string;
  readySince: string | null;
  decidedAt: string;
  result: "ok" | "auto" | "rejected";
  decidedBy: string | null;
  note: string | null;
};

const actor = alias(schema.users, "uat_actor");

/** Riwayat keputusan UAT (Sesuai / Belum Sesuai / otomatis) + ringkasan bulan berjalan. */
export async function uatHistory(v: Viewer, limit = 200) {
  requirePermission(v, "tickets", "view");
  if (!isCustomer(v)) throw new ForbiddenError();
  const rows = await db
    .select({
      eventId: schema.ticketEvents.id,
      ticketId: schema.tickets.id,
      number: schema.tickets.number,
      title: schema.tickets.title,
      module: schema.modules.name,
      classification: schema.tickets.classification,
      status: schema.tickets.status,
      toStatus: schema.ticketEvents.toStatus,
      note: schema.ticketEvents.note,
      createdAt: schema.ticketEvents.createdAt,
      actorName: actor.name,
      actorOrgId: actor.orgId,
      readySince: sql<Date | null>`(select max(e2.created_at) from ${schema.ticketEvents} e2 where e2.ticket_id = ${schema.ticketEvents.ticketId} and e2.to_status = 'UAT' and e2.created_at <= ${schema.ticketEvents.createdAt})`,
    })
    .from(schema.ticketEvents)
    .innerJoin(schema.tickets, eq(schema.tickets.id, schema.ticketEvents.ticketId))
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .leftJoin(actor, eq(actor.id, schema.ticketEvents.actorId))
    .where(and(ticketScope(v), eq(schema.ticketEvents.fromStatus, "UAT"), inArray(schema.ticketEvents.toStatus, ["READY_RELEASE", "IN_DEVELOPMENT"])))
    .orderBy(desc(schema.ticketEvents.createdAt), desc(schema.ticketEvents.id))
    .limit(limit);

  const history: UatHistoryRow[] = rows.map((r) => {
    const auto = r.toStatus === "READY_RELEASE" && (!r.actorName || /otomatis/i.test(r.note ?? ""));
    return {
      ticketId: r.ticketId,
      number: r.number,
      title: r.title,
      module: r.module,
      classification: r.classification,
      status: r.status,
      readySince: r.readySince ? new Date(r.readySince).toISOString() : null,
      decidedAt: r.createdAt.toISOString(),
      result: r.toStatus === "IN_DEVELOPMENT" ? "rejected" : auto ? "auto" : "ok",
      // Nama pemeriksa hanya bila dari organisasi customer sendiri (bukan nama tim).
      decidedBy: r.actorOrgId === v.orgId ? (r.actorName ?? null) : null,
      note: r.toStatus === "IN_DEVELOPMENT" ? (r.note ?? "").replace(/^UAT belum sesuai:\s*/i, "") || null : null,
    };
  });
  const monthStart = new Date(`${new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 7)}-01T00:00:00+07:00`);
  const thisMonth = history.filter((h) => new Date(h.decidedAt) >= monthStart);
  const sla = await getSetting("sla");
  return {
    rows: history,
    month: { ok: thisMonth.filter((h) => h.result !== "rejected").length, rejected: thisMonth.filter((h) => h.result === "rejected").length },
    uatDays: sla.uatDays,
  };
}

// ---------------------------------------------------------------------------
// MoU (C-D05 / C-M08)
// ---------------------------------------------------------------------------

/** Penyusun, calon penandatangan, sisa HK tanda tangan & jumlah HK jadwal. Dipanggil setelah `getMou` (visibilitas sudah dicek). */
export async function mouExtras(
  v: Viewer,
  m: { id: number; orgId: number; createdBy: string | null; signerRole: string | null; signDueAt: Date | null; scheduleStart: string | null; scheduleEnd: string | null; items: { id: number; scheduleStart: string | null; scheduleEnd: string | null }[] },
) {
  requirePermission(v, "mou", "view");
  if (isCustomer(v) && m.orgId !== v.orgId) throw new ForbiddenError();
  const cal = await loadCalendar();
  const [author] = m.createdBy ? await db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, m.createdBy)) : [];
  const roleKeys = m.signerRole === "approver" ? ["approver"] : ["pic", "approver"];
  const signers = await db
    .select({ name: schema.users.name, roleName: schema.roles.name })
    .from(schema.users)
    .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
    .where(and(eq(schema.users.orgId, m.orgId), eq(schema.users.isActive, true), inArray(schema.roles.systemKey, roleKeys)))
    .orderBy(asc(schema.users.name));
  return {
    authorName: author?.name ?? null,
    signers: signers.map((s) => `${s.name} (${s.roleName})`),
    signRemainingDays: m.signDueAt ? workDaysLeft(m.signDueAt, cal) : null,
    scheduleDays: workDaysBetween(m.scheduleStart, m.scheduleEnd, cal),
    itemDays: Object.fromEntries(m.items.map((i) => [i.id, workDaysBetween(i.scheduleStart, i.scheduleEnd, cal)])) as Record<number, number | null>,
  };
}

// ---------------------------------------------------------------------------
// Riwayat Rilis (C-D07)
// ---------------------------------------------------------------------------

export async function releasePublisher(v: Viewer, userId: string | null): Promise<string | null> {
  requirePermission(v, "release", "view");
  if (!userId) return null;
  const [u] = await db.select({ name: schema.users.name, orgName: schema.organizations.name }).from(schema.users).innerJoin(schema.organizations, eq(schema.organizations.id, schema.users.orgId)).where(eq(schema.users.id, userId));
  return u ? `${u.name} (${u.orgName})` : null;
}

// ---------------------------------------------------------------------------
// Laporan Bulanan (C-D09) - TANPA SLA / respon awal (PRD §7.5)
// ---------------------------------------------------------------------------

const monthStartOf = (ym: string) => new Date(`${ym}-01T00:00:00+07:00`);
const shiftMonth = (ym: string, delta: number) => {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
};

export async function monthlyExtras(v: Viewer, ym: string) {
  requirePermission(v, "reports", "view");
  const orgId = isCustomer(v) ? v.orgId : await defaultCustomerOrg();
  const months = Array.from({ length: 6 }, (_, i) => shiftMonth(ym, i - 5));
  const from = monthStartOf(months[0]);
  const to = monthStartOf(shiftMonth(ym, 1));
  const base = and(eq(schema.tickets.orgId, orgId), isNull(schema.tickets.deletedAt));

  const trendRows = await db
    .select({
      month: sql<string>`to_char(${schema.tickets.reportedAt} at time zone 'Asia/Jakarta', 'YYYY-MM')`,
      total: sql<number>`count(*)::int`,
      cr: sql<number>`count(*) filter (where ${schema.tickets.classification} = 'CR')::int`,
    })
    .from(schema.tickets)
    .where(and(base, gte(schema.tickets.reportedAt, from), lt(schema.tickets.reportedAt, to)))
    .groupBy(sql`1`);
  const trend = months.map((m) => {
    const r = trendRows.find((x) => x.month === m);
    return { month: m, total: r?.total ?? 0, cr: r?.cr ?? 0, other: (r?.total ?? 0) - (r?.cr ?? 0) };
  });

  const mFrom = monthStartOf(ym);
  const byModule = await db
    .select({ module: schema.modules.name, total: sql<number>`count(*)::int`, closed: sql<number>`count(*) filter (where ${schema.tickets.status} = 'CLOSED')::int` })
    .from(schema.tickets)
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(and(base, gte(schema.tickets.reportedAt, mFrom), lt(schema.tickets.reportedAt, to)))
    .groupBy(schema.modules.name)
    .orderBy(desc(sql`2`), asc(schema.modules.name));

  const [awaiting] = await db
    .select({
      mou: sql<number>`count(*) filter (where ${schema.tickets.status} = 'MOU_WAITING_SIGN')::int`,
      uat: sql<number>`count(*) filter (where ${schema.tickets.status} = 'UAT')::int`,
      info: sql<number>`count(*) filter (where ${schema.tickets.status} = 'NEED_INFO')::int`,
    })
    .from(schema.tickets)
    .where(base);

  // Mutasi kredit bulan ini - hanya untuk role dengan izin Kredit → Lihat (PRD §11.4).
  const ledger = can(v, "credit", "view")
    ? (
        await db
          .select({ id: schema.creditLedger.id, createdAt: schema.creditLedger.createdAt, kind: schema.creditLedger.kind, mandays: schema.creditLedger.mandays, reference: schema.creditLedger.reference, note: schema.creditLedger.note })
          .from(schema.creditLedger)
          .where(and(eq(schema.creditLedger.orgId, orgId), gte(schema.creditLedger.createdAt, mFrom), lt(schema.creditLedger.createdAt, to)))
          .orderBy(asc(schema.creditLedger.createdAt), asc(schema.creditLedger.id))
      ).map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), mandays: Number(r.mandays) }))
    : null;

  return { trend, prevTotal: trend[4]?.total ?? 0, byModule, awaiting, ledger };
}
