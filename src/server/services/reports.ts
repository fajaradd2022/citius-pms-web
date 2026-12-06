import { and, asc, desc, eq, gte, inArray, isNull, lt, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { can, isCustomer, requirePermission, type Viewer } from "@/server/access";
import { ForbiddenError } from "@/server/errors";
import { getBalance, defaultCustomerOrg } from "@/server/services/credit";
import { activeTimers, slaBadge, SLA_LABEL } from "@/server/services/sla";
import { loadCalendar, workMinutesBetween } from "@/server/work-calendar";
import type { SlaKind } from "@/server/db/schema";

const monthRange = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  const from = new Date(`${ym}-01T00:00:00+07:00`);
  const to = new Date(`${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}-01T00:00:00+07:00`);
  return { from, to };
};

// ---------------------------------------------------------------------------
// Beranda customer & Dashboard tim
// ---------------------------------------------------------------------------

export async function customerHome(v: Viewer) {
  if (!isCustomer(v)) throw new ForbiddenError();
  const org = eq(schema.tickets.orgId, v.orgId);
  const [counts] = await db
    .select({
      active: sql<number>`count(*) filter (where ${schema.tickets.status} not in ('CLOSED','CANCELLED','TERMINATED'))::int`,
      action: sql<number>`count(*) filter (where ${schema.tickets.status} in ('NEED_INFO','MOU_WAITING_SIGN','UAT'))::int`,
      inDev: sql<number>`count(*) filter (where ${schema.tickets.status} = 'IN_DEVELOPMENT')::int`,
      doneThisMonth: sql<number>`count(*) filter (where ${schema.tickets.status} = 'CLOSED' and date_trunc('month', ${schema.tickets.closedAt} at time zone 'Asia/Jakarta') = date_trunc('month', now() at time zone 'Asia/Jakarta'))::int`,
    })
    .from(schema.tickets)
    .where(and(org, isNull(schema.tickets.deletedAt)));
  const awaiting = await db
    .select({ id: schema.tickets.id, number: schema.tickets.number, title: schema.tickets.title, status: schema.tickets.status, followUpNote: schema.tickets.followUpNote, updatedAt: schema.tickets.updatedAt, module: schema.modules.name })
    .from(schema.tickets)
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(and(org, isNull(schema.tickets.deletedAt), inArray(schema.tickets.status, ["NEED_INFO", "MOU_WAITING_SIGN", "UAT"])))
    .orderBy(desc(schema.tickets.updatedAt))
    .limit(10);
  const recent = await db
    .select({ id: schema.tickets.id, number: schema.tickets.number, title: schema.tickets.title, status: schema.tickets.status, updatedAt: schema.tickets.updatedAt, module: schema.modules.name })
    .from(schema.tickets)
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(and(org, isNull(schema.tickets.deletedAt)))
    .orderBy(desc(schema.tickets.updatedAt))
    .limit(6);
  // Kredit hanya untuk role dengan izin Kredit → Lihat (Approver) - PRD §11.4.
  const credit = can(v, "credit", "view") ? await db.transaction((tx) => getBalance(tx, v.orgId)) : null;
  return { counts, awaiting, recent, credit };
}

export async function teamDashboard(v: Viewer) {
  requirePermission(v, "dashboard", "view");
  if (isCustomer(v)) throw new ForbiddenError();
  const [k] = await db
    .select({
      newToday: sql<number>`count(*) filter (where (${schema.tickets.reportedAt} at time zone 'Asia/Jakarta')::date = (now() at time zone 'Asia/Jakarta')::date)::int`,
      awaitingResponse: sql<number>`count(*) filter (where ${schema.tickets.status} = 'NEW')::int`,
      active: sql<number>`count(*) filter (where ${schema.tickets.status} not in ('CLOSED','CANCELLED','TERMINATED'))::int`,
      inDev: sql<number>`count(*) filter (where ${schema.tickets.status} = 'IN_DEVELOPMENT')::int`,
      uat: sql<number>`count(*) filter (where ${schema.tickets.status} = 'UAT')::int`,
      readyRelease: sql<number>`count(*) filter (where ${schema.tickets.status} = 'READY_RELEASE')::int`,
      mou: sql<number>`count(*) filter (where ${schema.tickets.status} in ('MOU_DRAFTING','MOU_WAITING_SIGN','DISPUTE','WAITING_CREDIT'))::int`,
      respondedMonth: sql<number>`count(*) filter (where ${schema.tickets.respondedAt} >= date_trunc('month', now()))::int`,
      onTimeMonth: sql<number>`count(*) filter (where ${schema.tickets.respondedAt} >= date_trunc('month', now()) and ${schema.tickets.responseStatus} = 'ON_TIME')::int`,
    })
    .from(schema.tickets)
    .where(isNull(schema.tickets.deletedAt));
  const byStatus = await db
    .select({ status: schema.tickets.status, n: sql<number>`count(*)::int` })
    .from(schema.tickets)
    .where(and(isNull(schema.tickets.deletedAt), sql`${schema.tickets.status} not in ('CLOSED','CANCELLED','TERMINATED')`))
    .groupBy(schema.tickets.status);
  const cal = await loadCalendar();
  const timers = await db.select().from(schema.slaTimers).where(and(isNull(schema.slaTimers.completedAt), inArray(schema.slaTimers.kind, ["response", "classify", "fix", "mou_draft"])));
  const badges = timers.map((t) => ({ ticketId: t.ticketId, ...slaBadge(t, cal) }));
  const atRisk = badges.filter((b) => b.state === "warn" || b.state === "breached");
  const riskTickets = atRisk.length
    ? await db.select({ id: schema.tickets.id, number: schema.tickets.number, title: schema.tickets.title, status: schema.tickets.status, priority: schema.tickets.priority }).from(schema.tickets).where(inArray(schema.tickets.id, atRisk.map((b) => b.ticketId)))
    : [];
  const credit = can(v, "credit", "view") ? await db.transaction(async (tx) => getBalance(tx, await defaultCustomerOrg(tx))) : null;
  const tasks = await myTasks(v);
  return {
    kpi: { ...k, onTimePct: k.respondedMonth ? Math.round((k.onTimeMonth / k.respondedMonth) * 100) : null },
    byStatus,
    slaRisk: atRisk
      .sort((a, b) => a.remainingMinutes - b.remainingMinutes)
      .slice(0, 10)
      .map((b) => ({ ...b, ticket: riskTickets.find((t) => t.id === b.ticketId) })),
    credit,
    myTasks: tasks.slice(0, 8),
    myTaskCount: tasks.length,
  };
}

// ---------------------------------------------------------------------------
// Tugas Saya (PRD §9.6) - lintas sumber, urut tenggat / sisa SLA
// ---------------------------------------------------------------------------

export type TaskItem = { key: string; kind: "card" | "ticket" | "mou"; title: string; subtitle: string; action: string; href: string; dueAt: string | null; state: "ok" | "warn" | "breached" | "paused" | "none" };

export async function myTasks(v: Viewer): Promise<TaskItem[]> {
  if (isCustomer(v)) throw new ForbiddenError();
  const cal = await loadCalendar();
  const items: TaskItem[] = [];

  const cards = await db
    .select({ id: schema.cards.id, title: schema.cards.title, dueDate: schema.cards.dueDate, column: schema.boardColumns.name, key: schema.boardColumns.systemKey, ticketNumber: schema.tickets.number })
    .from(schema.cardAssignees)
    .innerJoin(schema.cards, eq(schema.cards.id, schema.cardAssignees.cardId))
    .innerJoin(schema.boardColumns, eq(schema.boardColumns.id, schema.cards.columnId))
    .leftJoin(schema.tickets, eq(schema.tickets.id, schema.cards.ticketId))
    .where(and(eq(schema.cardAssignees.userId, v.id), sql`${schema.boardColumns.systemKey} is distinct from 'done'`, sql`${schema.boardColumns.systemKey} is distinct from 'uat'`));
  const today = new Date();
  for (const c of cards) {
    const due = c.dueDate ? new Date(`${c.dueDate}T17:00:00+07:00`) : null;
    items.push({
      key: `card-${c.id}`,
      kind: "card",
      title: c.title,
      subtitle: `${c.ticketNumber ?? "Internal"} · ${c.column}`,
      action: "Kerjakan kartu",
      href: `/board?card=${c.id}`,
      dueAt: due?.toISOString() ?? null,
      state: !due ? "none" : due < today ? "breached" : due.getTime() - today.getTime() < 86_400_000 ? "warn" : "ok",
    });
  }

  const levelStatuses: Record<string, { statuses: string[]; action: string }[]> = {
    L1: [
      { statuses: ["NEW"], action: "Respon awal" },
      { statuses: ["TRIAGE"], action: "Klasifikasi / jawab" },
    ],
    L2: [
      { statuses: ["ANALYSIS"], action: "Analisis vs Baseline" },
      { statuses: ["MOU_DRAFTING"], action: "Susun ruang lingkup MoU" },
    ],
    L3: [{ statuses: ["MOU_DRAFTING"], action: "Isi mandays & jadwal MoU" }],
    L4: [{ statuses: ["DISPUTE"], action: "Putuskan sengketa" }],
  };
  const rules = v.level ? levelStatuses[v.level] : v.isSuperAdmin ? [] : [];
  for (const rule of rules ?? []) {
    const ts = await db
      .select({ id: schema.tickets.id, number: schema.tickets.number, title: schema.tickets.title, assigneeId: schema.tickets.assigneeId })
      .from(schema.tickets)
      .where(and(isNull(schema.tickets.deletedAt), inArray(schema.tickets.status, rule.statuses as never[])));
    const mine = ts.filter((t) => !t.assigneeId || t.assigneeId === v.id || v.level !== "L1");
    const timers = await activeTimers(db, mine.map((t) => t.id));
    for (const t of mine) {
      const timer = timers.find((x) => x.ticketId === t.id && ["response", "classify", "mou_draft"].includes(x.kind));
      const b = timer ? slaBadge(timer, cal) : null;
      items.push({ key: `t-${t.id}-${rule.action}`, kind: "ticket", title: t.title, subtitle: t.number, action: rule.action, href: `/t/${t.number.replace("/", "-")}`, dueAt: b?.dueAt.toISOString() ?? null, state: b?.state ?? "none" });
    }
  }
  if (v.level === "L2") {
    const rejected = await db.select({ number: schema.mous.number }).from(schema.mous).where(eq(schema.mous.status, "rejected"));
    for (const m of rejected) items.push({ key: `mou-${m.number}`, kind: "mou", title: `MoU ${m.number} tidak disetujui`, subtitle: "Revisi atau eskalasi ke L4", action: "Tinjau MoU", href: `/mou/${m.number}`, dueAt: null, state: "warn" });
  }
  const rank = { breached: 0, warn: 1, ok: 2, paused: 3, none: 4 };
  return items.sort((a, b) => rank[a.state] - rank[b.state] || (a.dueAt ?? "9").localeCompare(b.dueAt ?? "9"));
}

// ---------------------------------------------------------------------------
// Laporan Tim (SLA & Respon) - khusus tim (PRD §7.5)
// ---------------------------------------------------------------------------

export async function teamSlaReport(v: Viewer, f: { from: string; to: string; moduleId?: number; level?: string }) {
  requirePermission(v, "reports", "view");
  if (isCustomer(v)) throw new ForbiddenError("Laporan SLA khusus Tim Citius.");
  const from = new Date(`${f.from}T00:00:00+07:00`);
  const to = new Date(`${f.to}T23:59:59+07:00`);
  const conds: SQL[] = [isNull(schema.tickets.deletedAt), gte(schema.tickets.reportedAt, from), lt(schema.tickets.reportedAt, to)];
  if (f.moduleId) conds.push(eq(schema.tickets.moduleId, f.moduleId));
  if (f.level) conds.push(eq(schema.tickets.currentLevel, f.level));
  const tickets = await db.select().from(schema.tickets).where(and(...conds));
  const ids = tickets.map((t) => t.id);
  const cal = await loadCalendar();

  const responded = tickets.filter((t) => t.respondedAt);
  const respMinutes = responded.map((t) => workMinutesBetween(t.reportedAt, t.respondedAt!, cal));
  const timers = ids.length ? await db.select().from(schema.slaTimers).where(inArray(schema.slaTimers.ticketId, ids)) : [];
  const compliance = (["response", "classify", "mou_draft", "fix"] as SlaKind[]).map((kind) => {
    const ts = timers.filter((t) => t.kind === kind && t.completedAt);
    const onTime = ts.filter((t) => t.completedAt! <= t.dueAt).length;
    return { kind, label: SLA_LABEL[kind], total: ts.length, onTime, pct: ts.length ? Math.round((onTime / ts.length) * 100) : null };
  });
  const fixByPriority = (["CRITICAL", "HIGH", "NORMAL"] as const).map((p) => {
    const ts = timers.filter((t) => t.kind === "fix" && t.completedAt && tickets.find((x) => x.id === t.ticketId)?.priority === p);
    const onTime = ts.filter((t) => t.completedAt! <= t.dueAt).length;
    return { priority: p, total: ts.length, onTime, pct: ts.length ? Math.round((onTime / ts.length) * 100) : null };
  });

  const responders = await db
    .select({ id: schema.users.id, name: schema.users.name, level: schema.users.level })
    .from(schema.users)
    .where(inArray(schema.users.level, ["L1", "L2"]));
  const perMember = responders.map((u) => {
    const mine = responded.filter((t) => t.assigneeId === u.id);
    const mins = mine.map((t) => workMinutesBetween(t.reportedAt, t.respondedAt!, cal));
    return { name: u.name, level: u.level, count: mine.length, onTime: mine.filter((t) => t.responseStatus === "ON_TIME").length, avgMinutes: mins.length ? Math.round(mins.reduce((a, b) => a + b, 0) / mins.length) : null };
  });

  const trend = await db
    .select({ month: sql<string>`to_char(${schema.tickets.reportedAt} at time zone 'Asia/Jakarta', 'YYYY-MM')`, masuk: sql<number>`count(*)::int`, selesai: sql<number>`count(*) filter (where ${schema.tickets.status} = 'CLOSED')::int` })
    .from(schema.tickets)
    .where(and(isNull(schema.tickets.deletedAt), gte(schema.tickets.reportedAt, new Date(Date.now() - 365 * 86_400_000))))
    .groupBy(sql`1`)
    .orderBy(asc(sql`1`));

  const [used] = await db
    .select({ v: sql<string>`coalesce(-sum(${schema.creditLedger.mandays}), 0)` })
    .from(schema.creditLedger)
    .where(and(eq(schema.creditLedger.kind, "consume"), gte(schema.creditLedger.createdAt, from), lt(schema.creditLedger.createdAt, to)));

  return {
    kpi: {
      masuk: tickets.length,
      selesai: tickets.filter((t) => t.status === "CLOSED").length,
      onTimePct: responded.length ? Math.round((responded.filter((t) => t.responseStatus === "ON_TIME").length / responded.length) * 100) : null,
      avgResponseMinutes: respMinutes.length ? Math.round(respMinutes.reduce((a, b) => a + b, 0) / respMinutes.length) : null,
      creditUsed: Number(used.v),
    },
    compliance,
    fixByPriority,
    perMember,
    trend,
  };
}

// ---------------------------------------------------------------------------
// Laporan Bulanan customer (Approver) - TANPA SLA / respon awal (PRD §7.5)
// ---------------------------------------------------------------------------

export async function monthlyReport(v: Viewer, ym: string, orgIdForTeam?: number) {
  requirePermission(v, "reports", "view");
  const orgId = isCustomer(v) ? v.orgId : (orgIdForTeam ?? (await defaultCustomerOrg()));
  const { from, to } = monthRange(ym);
  const where = and(eq(schema.tickets.orgId, orgId), isNull(schema.tickets.deletedAt), gte(schema.tickets.reportedAt, from), lt(schema.tickets.reportedAt, to));
  const [totals] = await db
    .select({
      total: sql<number>`count(*)::int`,
      closed: sql<number>`count(*) filter (where ${schema.tickets.status} = 'CLOSED')::int`,
      active: sql<number>`count(*) filter (where ${schema.tickets.status} not in ('CLOSED','CANCELLED','TERMINATED'))::int`,
      cancelled: sql<number>`count(*) filter (where ${schema.tickets.status} in ('CANCELLED','TERMINATED'))::int`,
    })
    .from(schema.tickets)
    .where(where);
  const byType = await db
    .select({ classification: schema.tickets.classification, n: sql<number>`count(*)::int` })
    .from(schema.tickets)
    .where(where)
    .groupBy(schema.tickets.classification);
  const byModule = await db
    .select({ module: schema.modules.name, n: sql<number>`count(*)::int` })
    .from(schema.tickets)
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(where)
    .groupBy(schema.modules.name)
    .orderBy(desc(sql`2`));
  const tickets = await db
    .select({ number: schema.tickets.number, reportedAt: schema.tickets.reportedAt, module: schema.modules.name, title: schema.tickets.title, classification: schema.tickets.classification, status: schema.tickets.status, closedAt: schema.tickets.closedAt })
    .from(schema.tickets)
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(where)
    .orderBy(asc(schema.tickets.reportedAt));
  const [credit] = await db
    .select({ used: sql<string>`coalesce(-sum(${schema.creditLedger.mandays}) filter (where ${schema.creditLedger.kind} = 'consume'), 0)` })
    .from(schema.creditLedger)
    .where(and(eq(schema.creditLedger.orgId, orgId), gte(schema.creditLedger.createdAt, from), lt(schema.creditLedger.createdAt, to)));
  const balance = await db.transaction((tx) => getBalance(tx, orgId));
  return { month: ym, totals, byType, byModule, tickets, credit: { usedThisMonth: Number(credit.used), ...balance } };
}
