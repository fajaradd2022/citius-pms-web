import { and, desc, eq, gte, inArray, isNull, lt, sql } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { can, isCustomer, requirePermission, type Viewer } from "@/server/access";
import { ForbiddenError } from "@/server/errors";
import { getBalance } from "@/server/services/credit";
import { mayDecideScope } from "@/server/services/scope";
import { listTickets, type TicketListItem } from "@/server/services/ticket-query";
import { dayMinutes, loadCalendar, workMinutesBetween } from "@/server/work-calendar";

/**
 * Query tambahan untuk layar Customer Mobile (C-M02, C-M09, C-M10, C-M14, C-M15, C-M17) yang belum
 * tersedia di service utama. Semua dibatasi ke organisasi customer yang login; tidak ada data SLA tim.
 */

function assertCustomer(v: Viewer) {
  if (!isCustomer(v)) throw new ForbiddenError();
}

/**
 * Batas waktu UAT per tiket (PRD §9.4: N hari kerja sejak Siap Dicek, tanpa respon dianggap sesuai).
 * Ini batas untuk customer - bukan SLA tim - sehingga boleh ditampilkan.
 */
export async function uatDeadlines(v: Viewer, ticketIds: number[]) {
  assertCustomer(v);
  if (!ticketIds.length) return {} as Record<number, UatDeadline>;
  const rows = await db
    .select({ ticketId: schema.slaTimers.ticketId, startedAt: schema.slaTimers.startedAt, dueAt: schema.slaTimers.dueAt, targetMinutes: schema.slaTimers.targetMinutes })
    .from(schema.slaTimers)
    .innerJoin(schema.tickets, eq(schema.tickets.id, schema.slaTimers.ticketId))
    .where(and(inArray(schema.slaTimers.ticketId, ticketIds), eq(schema.slaTimers.kind, "uat"), isNull(schema.slaTimers.completedAt), eq(schema.tickets.orgId, v.orgId)));
  const cal = await loadCalendar();
  const perDay = dayMinutes(cal);
  const now = new Date();
  const out: Record<number, UatDeadline> = {};
  for (const r of rows) {
    const left = r.dueAt > now ? workMinutesBetween(now, r.dueAt, cal) : 0;
    out[r.ticketId] = {
      startedAt: r.startedAt.toISOString(),
      dueAt: r.dueAt.toISOString(),
      totalDays: Math.max(1, Math.round(r.targetMinutes / perDay)),
      daysLeft: Math.max(0, Math.ceil(left / perDay)),
      progress: r.targetMinutes > 0 ? Math.min(1, Math.max(0, 1 - left / r.targetMinutes)) : 1,
    };
  }
  return out;
}
export type UatDeadline = { startedAt: string; dueAt: string; totalDays: number; daysLeft: number; progress: number };

/** Riwayat UAT yang sudah dicek: Sesuai (→ Menunggu Rilis) atau Belum Sesuai (→ kembali ke developer). */
export async function uatHistory(v: Viewer, limit = 20) {
  assertCustomer(v);
  requirePermission(v, "tickets", "view");
  const rows = await db
    .select({
      ticketId: schema.tickets.id,
      number: schema.tickets.number,
      title: schema.tickets.title,
      module: schema.modules.name,
      toStatus: schema.ticketEvents.toStatus,
      note: schema.ticketEvents.note,
      at: schema.ticketEvents.createdAt,
    })
    .from(schema.ticketEvents)
    .innerJoin(schema.tickets, eq(schema.tickets.id, schema.ticketEvents.ticketId))
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(
      and(
        eq(schema.tickets.orgId, v.orgId),
        isNull(schema.tickets.deletedAt),
        eq(schema.ticketEvents.fromStatus, "UAT"),
        sql`(${schema.ticketEvents.toStatus} = 'READY_RELEASE' or (${schema.ticketEvents.toStatus} = 'IN_DEVELOPMENT' and ${schema.ticketEvents.note} like 'UAT belum sesuai%'))`,
      ),
    )
    .orderBy(desc(schema.ticketEvents.createdAt))
    .limit(limit * 3);
  const seen = new Set<number>();
  const out: { ticketId: number; number: string; title: string; module: string; result: "ok" | "rejected"; at: string }[] = [];
  for (const r of rows) {
    if (seen.has(r.ticketId)) continue;
    seen.add(r.ticketId);
    out.push({ ticketId: r.ticketId, number: r.number, title: r.title, module: r.module, result: r.toStatus === "READY_RELEASE" ? "ok" : "rejected", at: r.at.toISOString() });
    if (out.length >= limit) break;
  }
  return out;
}

/** Rincian "Perlu tindakan Anda" (Butuh Info · Ruang Lingkup · UAT) untuk organisasi customer. */
export async function actionBreakdown(v: Viewer) {
  assertCustomer(v);
  const [r] = await db
    .select({
      needInfo: sql<number>`count(*) filter (where ${schema.tickets.status} = 'NEED_INFO')::int`,
      scope: sql<number>`count(*) filter (where ${schema.tickets.status} = 'SCOPE_WAITING_APPROVAL')::int`,
      uat: sql<number>`count(*) filter (where ${schema.tickets.status} = 'UAT')::int`,
    })
    .from(schema.tickets)
    .where(and(eq(schema.tickets.orgId, v.orgId), isNull(schema.tickets.deletedAt)));
  return { ...r, total: r.needInfo + r.scope + r.uat };
}

/** Tren tiket N bulan terakhir s.d. `endYm` (dasar: Tgl Lapor, sama dengan Laporan Bulanan) - tanpa SLA. */
export async function monthlyTrend(v: Viewer, endYm: string, months = 6) {
  assertCustomer(v);
  requirePermission(v, "reports", "view");
  const [y, m] = endYm.split("-").map(Number);
  const list: string[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(y, m - 1 - i, 1));
    list.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  const from = new Date(`${list[0]}-01T00:00:00+07:00`);
  const end = new Date(Date.UTC(y, m, 1));
  const to = new Date(`${end.getUTCFullYear()}-${String(end.getUTCMonth() + 1).padStart(2, "0")}-01T00:00:00+07:00`);
  const rows = await db
    .select({
      ym: sql<string>`to_char(${schema.tickets.reportedAt} at time zone 'Asia/Jakarta', 'YYYY-MM')`,
      total: sql<number>`count(*)::int`,
      closed: sql<number>`count(*) filter (where ${schema.tickets.status} = 'CLOSED')::int`,
    })
    .from(schema.tickets)
    .where(and(eq(schema.tickets.orgId, v.orgId), isNull(schema.tickets.deletedAt), gte(schema.tickets.reportedAt, from), lt(schema.tickets.reportedAt, to)))
    .groupBy(sql`1`);
  return list.map((ym) => {
    const r = rows.find((x) => x.ym === ym);
    return { ym, total: r?.total ?? 0, closed: r?.closed ?? 0 };
  });
}

/** Saldo kredit organisasi - hanya untuk role dengan izin Kredit → Lihat (Approver, PRD §11.4). */
export async function customerCredit(v: Viewer) {
  assertCustomer(v);
  if (!can(v, "credit", "view")) return null;
  return db.transaction((tx) => getBalance(tx, v.orgId));
}

/**
 * Kartu "Perlu tindakan Anda" (Beranda & menu ⋮, PRD §12.3): ruang lingkup CR menunggu persetujuan, tiket Butuh Info,
 * tiket Siap Dicek (UAT) beserta sisa hari kerja UAT.
 */
export async function actionItems(v: Viewer): Promise<ActionItem[]> {
  assertCustomer(v);
  const tickets = can(v, "tickets", "view")
    ? await listTickets(v, { status: ["SCOPE_WAITING_APPROVAL", "NEED_INFO", "UAT"], size: 30, sort: "updatedAt", dir: "desc" })
    : { rows: [] as TicketListItem[] };
  const uat = tickets.rows.filter((t) => t.status === "UAT");
  const deadlines = await uatDeadlines(v, uat.map((t) => t.id));
  const detail = (n: string) => `/c-m07?no=${encodeURIComponent(n)}`;
  const items: ActionItem[] = [];
  for (const t of tickets.rows) {
    if (t.status !== "SCOPE_WAITING_APPROVAL") continue;
    const canApprove = mayDecideScope(v, { orgId: v.orgId, reporterId: t.reporterId });
    items.push({ kind: "scope", key: `s-${t.id}`, number: t.number, title: t.title, href: `${detail(t.number)}#scope`, canApprove, dueAt: null, daysLeft: null });
  }
  for (const t of tickets.rows) {
    if (t.status === "NEED_INFO") items.push({ kind: "info", key: `t-${t.id}`, number: t.number, title: t.title, href: detail(t.number), canApprove: false, dueAt: null, daysLeft: null });
  }
  for (const t of uat) {
    const d = deadlines[t.id];
    items.push({ kind: "uat", key: `t-${t.id}`, number: t.number, title: t.title, href: `/c-m09?no=${encodeURIComponent(t.number)}`, canApprove: false, dueAt: d?.dueAt ?? null, daysLeft: d?.daysLeft ?? null });
  }
  return items;
}
/** Data mentah - teks tampilan disusun di UI sesuai bahasa. */
export type ActionItem = {
  kind: "scope" | "info" | "uat";
  key: string;
  number: string;
  title: string;
  href: string;
  /** Ruang lingkup: viewer adalah PIC tiket / Approver yang boleh menyetujui (PRD §11.2 no. 3). */
  canApprove: boolean;
  dueAt: string | null;
  daysLeft: number | null;
};
