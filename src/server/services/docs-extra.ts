import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, lt, sql } from "drizzle-orm";
import { db, schema, outer } from "@/server/db";
import { can, isCustomer, requirePermission, type Viewer } from "@/server/access";
import { ForbiddenError, NotFoundError } from "@/server/errors";
import { getBalance, defaultCustomerOrg } from "@/server/services/credit";
import { listMous } from "@/server/services/mou";
import { listReleases, releasableTickets } from "@/server/services/release";
import { slaBadge } from "@/server/services/sla";
import { loadCalendar } from "@/server/work-calendar";

/**
 * Pelengkap data layar dokumen tim (T-D07/07a/08/09/09a/12/14) yang belum disediakan service utama.
 * Hanya baca; semua aturan bisnis tetap di service `mou`, `credit`, `release`, `reports`, `admin`.
 */

const num = (v: string | number | null | undefined) => Number(v ?? 0);
const startOfMonthWib = () => {
  const ym = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 7);
  return new Date(`${ym}-01T00:00:00+07:00`);
};

function assertTeam(v: Viewer) {
  if (isCustomer(v)) throw new ForbiddenError();
}

// ---------------------------------------------------------------------------
// Tabel di memori (daftar kecil): cari (min 3, multi `;`), urut, halaman
// ---------------------------------------------------------------------------

export type ListQuery = { q?: string; page?: number; size?: number; sort?: string; dir?: "asc" | "desc" };

export function listQueryFrom(sp: Record<string, string | string[] | undefined>): ListQuery {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return {
    q: one(sp.q) ?? undefined,
    page: Number(one(sp.page) ?? 1) || 1,
    size: Number(one(sp.size) ?? 10) || 10,
    sort: one(sp.sort) ?? undefined,
    dir: one(sp.dir) === "asc" ? "asc" : "desc",
  };
}

export function pageRows<T>(all: T[], query: ListQuery, text: (r: T) => string, sorters: Record<string, (r: T) => string | number | null> = {}) {
  const raw = (query.q ?? "").trim();
  const tokens = raw.includes(";") ? raw.split(";").map((t) => t.trim().toLowerCase()).filter(Boolean) : raw.length >= 3 ? [raw.toLowerCase()] : [];
  let rows = all;
  const notFound: string[] = [];
  if (tokens.length) {
    const hay = new Map(all.map((r) => [r, text(r).toLowerCase()]));
    rows = all.filter((r) => tokens.some((t) => hay.get(r)!.includes(t)));
    if (tokens.length > 1) for (const t of tokens) if (!rows.some((r) => hay.get(r)!.includes(t))) notFound.push(t);
  }
  const key = query.sort ? sorters[query.sort] : undefined;
  if (key) {
    const dir = query.dir === "asc" ? 1 : -1;
    rows = [...rows].sort((a, b) => {
      const x = key(a);
      const y = key(b);
      if (x == null && y == null) return 0;
      if (x == null) return 1;
      if (y == null) return -1;
      return (x < y ? -1 : x > y ? 1 : 0) * dir;
    });
  }
  const size = Math.min(Math.max(query.size ?? 10, 1), 100);
  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(Math.max(query.page ?? 1, 1), pageCount);
  return { rows: rows.slice((page - 1) * size, page * size), total: rows.length, page, size, pageCount, notFound };
}

// ---------------------------------------------------------------------------
// MoU (T-D07a / T-D07)
// ---------------------------------------------------------------------------

export const MOU_FILTERS = {
  draft: ["draft"],
  waiting_sign: ["waiting_sign"],
  signed: ["signed", "waiting_credit"],
  revision: ["rejected", "dispute"],
  expired: ["expired", "cancelled"],
} as const;
export type MouFilter = keyof typeof MOU_FILTERS;

/** Daftar MoU tim + pembuat, modul, jumlah item yang belum diisi L3. */
export async function mouListTeam(v: Viewer) {
  assertTeam(v);
  const rows = await listMous(v);
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const extra = await db
    .select({
      id: schema.mous.id,
      createdBy: schema.users.name,
      modules: sql<string[]>`coalesce((select array_agg(distinct m.name) from ${schema.mouItems} mi join ${schema.tickets} t on t.id = mi.ticket_id join ${schema.modules} m on m.id = t.module_id where mi.mou_id = ${outer("mous")} and mi.removed_at is null), '{}')`,
      pendingL3: sql<number>`(select count(*)::int from ${schema.mouItems} mi where mi.mou_id = ${outer("mous")} and mi.removed_at is null and (mi.mandays is null or mi.schedule_start is null or mi.schedule_end is null))`,
    })
    .from(schema.mous)
    .leftJoin(schema.users, eq(schema.users.id, schema.mous.createdBy))
    .where(inArray(schema.mous.id, ids));
  const byId = new Map(extra.map((e) => [e.id, e]));
  return rows.map((r) => ({ ...r, totalMandays: num(r.totalMandays), createdByName: byId.get(r.id)?.createdBy ?? null, modules: byId.get(r.id)?.modules ?? [], pendingL3: byId.get(r.id)?.pendingL3 ?? 0 }));
}

/** Kartu ringkasan Daftar MoU tim. */
export async function mouKpis(v: Viewer, rows: Awaited<ReturnType<typeof mouListTeam>>) {
  assertTeam(v);
  const monthStart = startOfMonthWib();
  const drafts = rows.filter((r) => r.status === "draft");
  const waiting = rows.filter((r) => r.status === "waiting_sign");
  const signed = rows.filter((r) => r.signedAt && new Date(r.signedAt) >= monthStart && (r.status === "signed" || r.status === "waiting_credit"));
  const [sla] = await db
    .select({
      total: sql<number>`count(*)::int`,
      onTime: sql<number>`count(*) filter (where ${schema.slaTimers.completedAt} <= ${schema.slaTimers.dueAt})::int`,
    })
    .from(schema.slaTimers)
    .where(and(eq(schema.slaTimers.kind, "mou_draft"), isNotNull(schema.slaTimers.completedAt), gte(schema.slaTimers.completedAt, monthStart)));
  const due = waiting.map((r) => r.signDueAt).filter(Boolean).sort((a, b) => +new Date(a!) - +new Date(b!))[0] ?? null;
  return {
    draft: drafts.length,
    draftWaitingL3: drafts.filter((r) => r.pendingL3 > 0).length,
    waitingSign: waiting.length,
    nearestDue: due,
    signedMonth: signed.length,
    signedMonthMd: signed.reduce((s, r) => s + r.totalMandays, 0),
    signedMonthCr: signed.reduce((s, r) => s + r.itemCount, 0),
    sla: { total: sla.total, onTime: sla.onTime, pct: sla.total ? Math.round((sla.onTime / sla.total) * 100) : null },
  };
}

/** Pelengkap editor MoU: pembuat, peringatan SLA penyusunan, siapa yang mengisi mandays, riwayat. */
export async function mouEditorExtra(v: Viewer, mou: { id: number; number: string; createdBy: string | null; orgId: number }, items: { id: number; ticketId: number; ticketNumber: string }[]) {
  assertTeam(v);
  requirePermission(v, "mou", "view");
  const [creator] = mou.createdBy ? await db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, mou.createdBy)) : [];
  const [org] = await db.select({ name: schema.organizations.name, shortName: schema.organizations.shortName }).from(schema.organizations).where(eq(schema.organizations.id, mou.orgId));
  const ticketIds = items.map((i) => i.ticketId);
  const cal = await loadCalendar();
  const timers = ticketIds.length
    ? await db.select().from(schema.slaTimers).where(and(inArray(schema.slaTimers.ticketId, ticketIds), inArray(schema.slaTimers.kind, ["mou_draft", "mou_sign"]), isNull(schema.slaTimers.completedAt)))
    : [];
  const sla = timers
    .map((t) => ({ ticketNumber: items.find((i) => i.ticketId === t.ticketId)?.ticketNumber ?? "", ...slaBadge(t, cal) }))
    .map((b) => ({ ticketNumber: b.ticketNumber, kind: b.kind, dueAt: b.dueAt.toISOString(), remainingMinutes: b.remainingMinutes, state: b.state }))
    .sort((a, b) => a.remainingMinutes - b.remainingMinutes);

  const itemIds = items.map((i) => String(i.id));
  const fills = itemIds.length
    ? await db
        .select({ entityId: schema.auditLogs.entityId, actorName: schema.auditLogs.actorName, newValue: schema.auditLogs.newValue, createdAt: schema.auditLogs.createdAt })
        .from(schema.auditLogs)
        .where(and(eq(schema.auditLogs.entity, "mou_item"), inArray(schema.auditLogs.entityId, itemIds)))
        .orderBy(desc(schema.auditLogs.createdAt))
    : [];
  const filledBy: Record<number, { scope?: string; mandays?: string }> = {};
  for (const f of fills) {
    const id = Number(f.entityId);
    const nv = (f.newValue ?? {}) as Record<string, unknown>;
    filledBy[id] ??= {};
    if (("mandays" in nv || "scheduleStart" in nv || "scheduleEnd" in nv) && !filledBy[id].mandays) filledBy[id].mandays = f.actorName;
    if (("scope" in nv || "outOfScope" in nv) && !filledBy[id].scope) filledBy[id].scope = f.actorName;
  }

  const history = await db
    .select({ id: schema.auditLogs.id, actorName: schema.auditLogs.actorName, action: schema.auditLogs.action, newValue: schema.auditLogs.newValue, createdAt: schema.auditLogs.createdAt })
    .from(schema.auditLogs)
    .where(and(eq(schema.auditLogs.entity, "mou"), eq(schema.auditLogs.entityId, mou.number)))
    .orderBy(desc(schema.auditLogs.createdAt))
    .limit(12);

  return {
    /** null = dibuat sistem (label ditampilkan UI sesuai bahasa). */
    createdByName: creator?.name ?? null,
    orgName: org?.name ?? "",
    sla,
    filledBy,
    history: history.map((h) => ({ ...h, createdAt: h.createdAt.toISOString(), summary: summarizeMouAudit(h.action, (h.newValue ?? {}) as Record<string, unknown>) })),
  };
}

/** Ringkasan riwayat MoU sebagai data terstruktur - teksnya dirangkai UI sesuai bahasa aktif. */
export type MouAuditSummary =
  | { kind: "created"; tickets: string[] }
  | { kind: "approved" }
  | { kind: "rejected"; reason: string | null }
  | { kind: "l4"; outcome: "resend" | "revise" | "close"; note: string | null }
  | { kind: "sent"; total: string | null; signer: "approver" | "pic" }
  | { kind: "revision"; revision: string | null }
  | { kind: "escalated" }
  | { kind: "added"; tickets: string[] }
  | { kind: "removed" }
  | { kind: "terms" }
  | { kind: "changed" };

function summarizeMouAudit(action: string, nv: Record<string, unknown>): MouAuditSummary {
  const str = (x: unknown) => (x == null || x === "" ? null : String(x));
  if (action === "create") return { kind: "created", tickets: Array.isArray(nv.tickets) ? (nv.tickets as string[]) : [] };
  if (action === "approve") {
    if (nv.decision === "approve") return { kind: "approved" };
    if (nv.decision === "reject") return { kind: "rejected", reason: str(nv.reason) };
    if (nv.outcome) return { kind: "l4", outcome: nv.outcome === "resend" ? "resend" : nv.outcome === "revise" ? "revise" : "close", note: str(nv.note) };
  }
  if (nv.status === "waiting_sign") return { kind: "sent", total: str(nv.total), signer: nv.signerRole === "approver" ? "approver" : "pic" };
  if (nv.status === "draft") return { kind: "revision", revision: str(nv.revision) };
  if (nv.status === "dispute") return { kind: "escalated" };
  if (Array.isArray(nv.added)) return { kind: "added", tickets: nv.added as string[] };
  if ("removedTicketId" in nv) return { kind: "removed" };
  if ("terms" in nv) return { kind: "terms" };
  return { kind: "changed" };
}

/** Tiket CR siap MoU dari organisasi tertentu (pilihan "Tambah tiket CR" di editor). */
export async function draftableForOrg(v: Viewer, orgId: number) {
  requirePermission(v, "mou", "create");
  return db
    .select({ id: schema.tickets.id, number: schema.tickets.number, title: schema.tickets.title, module: schema.modules.name, reportedAt: schema.tickets.reportedAt })
    .from(schema.tickets)
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(
      and(
        eq(schema.tickets.orgId, orgId),
        eq(schema.tickets.status, "MOU_DRAFTING"),
        eq(schema.tickets.classification, "CR"),
        isNull(schema.tickets.deletedAt),
        sql`not exists (select 1 from ${schema.mouItems} mi where mi.ticket_id = ${outer("tickets")} and mi.removed_at is null)`,
      ),
    )
    .orderBy(asc(schema.tickets.id));
}

// ---------------------------------------------------------------------------
// Release (T-D09 / T-D09a)
// ---------------------------------------------------------------------------

/** Tiket Menunggu Rilis + No. MoU, mandays, catatan UAT (default catatan perubahan). */
export async function releaseCandidates(v: Viewer) {
  const base = await releasableTickets(v);
  if (!base.length) return [];
  const ids = base.map((t) => t.id);
  const extra = await db
    .select({
      id: schema.tickets.id,
      mouNumber: sql<string | null>`(select m.number from ${schema.mouItems} mi join ${schema.mous} m on m.id = mi.mou_id where mi.ticket_id = ${outer("tickets")} and mi.removed_at is null limit 1)`,
      mandays: sql<string | null>`(select mi.mandays from ${schema.mouItems} mi where mi.ticket_id = ${outer("tickets")} and mi.removed_at is null limit 1)`,
      uatNote: sql<string | null>`(select c.uat_note from ${schema.cards} c where c.ticket_id = ${outer("tickets")} order by c.id desc limit 1)`,
    })
    .from(schema.tickets)
    .where(inArray(schema.tickets.id, ids));
  const byId = new Map(extra.map((e) => [e.id, e]));
  return base.map((t) => ({ ...t, mouNumber: byId.get(t.id)?.mouNumber ?? null, mandays: byId.get(t.id)?.mandays == null ? null : num(byId.get(t.id)!.mandays), uatNote: byId.get(t.id)?.uatNote ?? "" }));
}

/** Release → versi (route `?id=`). */
export async function releaseVersionById(v: Viewer, id: number) {
  requirePermission(v, "release", "view");
  const [r] = await db.select({ version: schema.releases.version }).from(schema.releases).where(eq(schema.releases.id, id));
  if (!r) throw new NotFoundError("Release tidak ditemukan.");
  return r.version;
}

export async function releaseListTeam(v: Viewer) {
  assertTeam(v);
  const rows = await listReleases(v);
  if (!rows.length) return [];
  const people = await db
    .select({ id: schema.releases.id, createdAt: schema.releases.createdAt, createdBy: sql<string | null>`(select u.name from ${schema.users} u where u.id = ${outer("releases", "created_by")})`, publishedBy: sql<string | null>`(select u.name from ${schema.users} u where u.id = ${outer("releases", "published_by")})` })
    .from(schema.releases)
    .where(inArray(schema.releases.id, rows.map((r) => r.id)));
  const byId = new Map(people.map((p) => [p.id, p]));
  return rows.map((r) => ({ ...r, createdAt: byId.get(r.id)?.createdAt ?? null, createdByName: byId.get(r.id)?.createdBy ?? null, publishedByName: byId.get(r.id)?.publishedBy ?? null }));
}

export async function releaseKpis(v: Viewer, rows: Awaited<ReturnType<typeof releaseListTeam>>) {
  assertTeam(v);
  const monthStart = startOfMonthWib();
  const [ready] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(schema.tickets)
    .where(and(eq(schema.tickets.status, "READY_RELEASE"), isNull(schema.tickets.deletedAt), sql`not exists (select 1 from ${schema.releaseItems} ri where ri.ticket_id = ${outer("tickets")})`));
  const [consumed] = await db
    .select({ v: sql<string>`coalesce(-sum(${schema.creditLedger.mandays}), 0)` })
    .from(schema.creditLedger)
    .where(and(eq(schema.creditLedger.kind, "consume"), isNotNull(schema.creditLedger.releaseId), gte(schema.creditLedger.createdAt, monthStart)));
  const drafts = rows.filter((r) => r.status === "draft");
  const published = rows.filter((r) => r.status === "published" && r.publishedAt && new Date(r.publishedAt) >= monthStart);
  return {
    ready: ready.n,
    drafts: drafts.length,
    latestDraft: drafts[0]?.version ?? null,
    publishedMonth: published.length,
    publishedMonthTickets: published.reduce((s, r) => s + r.ticketCount, 0),
    latestPublished: published[0]?.version ?? null,
    consumedMonth: num(consumed.v),
  };
}

// ---------------------------------------------------------------------------
// Kredit (T-D08)
// ---------------------------------------------------------------------------

export async function customerOrgs() {
  return db.select({ id: schema.organizations.id, name: schema.organizations.name, shortName: schema.organizations.shortName }).from(schema.organizations).where(eq(schema.organizations.type, "customer")).orderBy(asc(schema.organizations.id));
}

// ---------------------------------------------------------------------------
// Laporan Tim (T-D12)
// ---------------------------------------------------------------------------

/** Tiket masuk per bulan (6 bulan), dipisah CR vs Bug & lainnya. */
export async function ticketTrendByType(v: Viewer, months = 6) {
  requirePermission(v, "reports", "view");
  assertTeam(v);
  const now = new Date(Date.now() + 7 * 3600_000);
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (months - 1), 1));
  const from = new Date(`${start.toISOString().slice(0, 7)}-01T00:00:00+07:00`);
  const rows = await db
    .select({
      month: sql<string>`to_char(${schema.tickets.reportedAt} at time zone 'Asia/Jakarta', 'YYYY-MM')`,
      cr: sql<number>`count(*) filter (where ${schema.tickets.classification} = 'CR')::int`,
      other: sql<number>`count(*) filter (where ${schema.tickets.classification} is distinct from 'CR')::int`,
    })
    .from(schema.tickets)
    .where(and(isNull(schema.tickets.deletedAt), gte(schema.tickets.reportedAt, from)))
    .groupBy(sql`1`);
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1));
    const ym = d.toISOString().slice(0, 7);
    const r = rows.find((x) => x.month === ym);
    return { month: ym, cr: r?.cr ?? 0, other: r?.other ?? 0 };
  });
}

/** Beban developer L3: kartu aktif, mandays, lewat tenggat. */
export async function developerLoad(v: Viewer) {
  requirePermission(v, "reports", "view");
  assertTeam(v);
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const devs = await db
    .select({ id: schema.users.id, name: schema.users.name })
    .from(schema.users)
    .innerJoin(schema.organizations, eq(schema.organizations.id, schema.users.orgId))
    .where(and(eq(schema.users.level, "L3"), eq(schema.users.isActive, true), eq(schema.organizations.type, "vendor")))
    .orderBy(asc(schema.users.name));
  if (!devs.length) return [];
  const rows = await db
    .select({
      userId: schema.cardAssignees.userId,
      cards: sql<number>`count(*)::int`,
      mandays: sql<string>`coalesce(sum(${schema.cards.mandays}), 0)`,
      overdue: sql<number>`count(*) filter (where ${schema.cards.dueDate} < ${today})::int`,
    })
    .from(schema.cardAssignees)
    .innerJoin(schema.cards, eq(schema.cards.id, schema.cardAssignees.cardId))
    .innerJoin(schema.boardColumns, eq(schema.boardColumns.id, schema.cards.columnId))
    .where(and(inArray(schema.cardAssignees.userId, devs.map((d) => d.id)), sql`${schema.boardColumns.systemKey} is distinct from 'done'`))
    .groupBy(schema.cardAssignees.userId);
  return devs.map((d) => {
    const r = rows.find((x) => x.userId === d.id);
    return { name: d.name, cards: r?.cards ?? 0, mandays: num(r?.mandays), overdue: r?.overdue ?? 0 };
  });
}

/** Saldo kredit organisasi customer utama (kartu "Kredit terpakai · tersedia"). */
export async function teamCreditBalance(v: Viewer) {
  if (!can(v, "credit", "view") && !can(v, "reports", "view")) return null;
  return db.transaction(async (tx) => getBalance(tx, await defaultCustomerOrg(tx)));
}

// ---------------------------------------------------------------------------
// Audit Log (T-D14)
// ---------------------------------------------------------------------------

/** Pilihan filter Pengguna: semua pelaku yang pernah tercatat (opsi "Sistem" ditambahkan UI). */
export async function auditActors(v: Viewer) {
  requirePermission(v, "audit_log", "view");
  const rows = await db
    .selectDistinct({ id: schema.auditLogs.actorId, name: schema.auditLogs.actorName })
    .from(schema.auditLogs)
    .where(and(isNotNull(schema.auditLogs.actorId), gte(schema.auditLogs.createdAt, new Date(Date.now() - 730 * 86_400_000)), lt(schema.auditLogs.createdAt, new Date(Date.now() + 86_400_000))))
    .orderBy(asc(schema.auditLogs.actorName));
  const seen = new Set<string>();
  const out: { id: string; name: string }[] = [];
  for (const r of rows) if (r.id && !seen.has(r.id)) {
    seen.add(r.id);
    out.push({ id: r.id, name: r.name });
  }
  return out;
}

/** Nama pengguna (mis. "Dipublish oleh …"). */
export async function userName(userId: string | null | undefined) {
  if (!userId) return null;
  const [u] = await db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, userId));
  return u?.name ?? null;
}
