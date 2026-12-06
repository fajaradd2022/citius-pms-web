import { and, desc, eq, gte, inArray, isNull, lt, sql } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { can, isCustomer, requirePermission, type Viewer } from "@/server/access";
import { ForbiddenError } from "@/server/errors";
import { getBalance } from "@/server/services/credit";
import { listMous } from "@/server/services/mou";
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

/** Rincian "Perlu tindakan Anda" (Butuh Info · MoU · UAT) untuk organisasi customer. */
export async function actionBreakdown(v: Viewer) {
  assertCustomer(v);
  const [r] = await db
    .select({
      needInfo: sql<number>`count(*) filter (where ${schema.tickets.status} = 'NEED_INFO')::int`,
      mou: sql<number>`count(*) filter (where ${schema.tickets.status} = 'MOU_WAITING_SIGN')::int`,
      uat: sql<number>`count(*) filter (where ${schema.tickets.status} = 'UAT')::int`,
    })
    .from(schema.tickets)
    .where(and(eq(schema.tickets.orgId, v.orgId), isNull(schema.tickets.deletedAt)));
  return { ...r, total: r.needInfo + r.mou + r.uat };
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

/** Nama penandatangan (keputusan setuju terakhir) per MoU - untuk kartu "Disetujui Budi · tanggal". */
export async function mouApprovers(v: Viewer, mouIds: number[]) {
  assertCustomer(v);
  requirePermission(v, "mou", "view");
  if (!mouIds.length) return {} as Record<number, { name: string; at: string }>;
  const rows = await db
    .select({ mouId: schema.mouSignatures.mouId, name: schema.mouSignatures.signerName, at: schema.mouSignatures.signedAt })
    .from(schema.mouSignatures)
    .innerJoin(schema.mous, eq(schema.mous.id, schema.mouSignatures.mouId))
    .where(and(inArray(schema.mouSignatures.mouId, mouIds), eq(schema.mouSignatures.decision, "approve"), eq(schema.mous.orgId, v.orgId)))
    .orderBy(desc(schema.mouSignatures.signedAt));
  const out: Record<number, { name: string; at: string }> = {};
  for (const r of rows) if (!out[r.mouId]) out[r.mouId] = { name: r.name, at: r.at.toISOString() };
  return out;
}

/** Saldo kredit organisasi - hanya untuk role dengan izin Kredit → Lihat (Approver, PRD §11.4). */
export async function customerCredit(v: Viewer) {
  assertCustomer(v);
  if (!can(v, "credit", "view")) return null;
  return db.transaction((tx) => getBalance(tx, v.orgId));
}

/**
 * Kartu "Perlu tindakan Anda" (Beranda & menu ⋮, PRD §12.3): MoU menunggu tanda tangan, tiket Butuh Info,
 * tiket Siap Dicek (UAT) beserta sisa hari kerja UAT.
 */
export async function actionItems(v: Viewer): Promise<ActionItem[]> {
  assertCustomer(v);
  const [mous, tickets] = await Promise.all([
    can(v, "mou", "view") ? listMous(v, { status: ["waiting_sign"] }) : Promise.resolve([]),
    can(v, "tickets", "view") ? listTickets(v, { status: ["NEED_INFO", "UAT"], size: 20, sort: "updatedAt", dir: "desc" }) : Promise.resolve({ rows: [] as TicketListItem[] }),
  ]);
  const uat = tickets.rows.filter((t) => t.status === "UAT");
  const deadlines = await uatDeadlines(v, uat.map((t) => t.id));
  const items: ActionItem[] = mous.map((m) => ({
    kind: "mou",
    key: `mou-${m.id}`,
    number: m.number,
    title: "",
    mou: { itemCount: m.itemCount, mandays: Number(m.totalMandays ?? 0) },
    href: `/c-m08?no=${encodeURIComponent(m.number)}`,
    canSign: m.canSign,
    signerRole: m.signerRole === "approver" ? "approver" : "pic",
    dueAt: m.signDueAt ? m.signDueAt.toISOString() : null,
    daysLeft: null,
  }));
  for (const t of tickets.rows) {
    if (t.status === "NEED_INFO") items.push({ kind: "info", key: `t-${t.id}`, number: t.number, title: t.title, mou: null, href: `/c-m07?no=${encodeURIComponent(t.number)}`, canSign: false, signerRole: null, dueAt: null, daysLeft: null });
  }
  for (const t of uat) {
    const d = deadlines[t.id];
    items.push({ kind: "uat", key: `t-${t.id}`, number: t.number, title: t.title, mou: null, href: `/c-m09?no=${encodeURIComponent(t.number)}`, canSign: false, signerRole: null, dueAt: d?.dueAt ?? null, daysLeft: d?.daysLeft ?? null });
  }
  return items;
}
/** Data mentah - teks tampilan (judul kartu MoU, peran penanda tangan) disusun di UI sesuai bahasa. */
export type ActionItem = {
  kind: "mou" | "info" | "uat";
  key: string;
  number: string;
  /** Judul tiket (kosong untuk MoU - UI menyusun "N CR · total X mandays" dari `mou`). */
  title: string;
  mou: { itemCount: number; mandays: number } | null;
  href: string;
  canSign: boolean;
  signerRole: "approver" | "pic" | null;
  dueAt: string | null;
  daysLeft: number | null;
};
