import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { db, schema, type Tx } from "@/server/db";
import { audit, SYSTEM_ACTOR, type Actor } from "@/server/audit";
import { actorOf, requirePermission, scopeOf, type Viewer } from "@/server/access";
import { assert, ForbiddenError } from "@/server/errors";
import { getSetting } from "@/server/settings";
import { fmtIso } from "@/lib/labels";

/**
 * Kredit mandays (PRD §11.4). Hanya 3 angka: Total · Terpakai · Tersedia.
 * - TOPUP / CARRY_OVER (+) dan EXPIRE (−) membentuk Total.
 * - CONSUME (−) membentuk Terpakai.
 * - ALLOCATE / UNALLOCATE hanya catatan - Tersedia tidak berubah.
 */

const num = (v: string | number | null | undefined) => Number(v ?? 0);
const md = (n: number) => n.toFixed(1);

function addPeriod(start: string, period: "monthly" | "yearly"): string {
  const d = new Date(`${start}T00:00:00Z`);
  if (period === "monthly") d.setUTCMonth(d.getUTCMonth() + 1);
  else d.setUTCFullYear(d.getUTCFullYear() + 1);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Periode berjalan; dibuat otomatis dari Pengaturan (saldo awal) bila belum ada. */
export async function currentPeriod(tx: Tx, orgId: number) {
  const [p] = await tx
    .select()
    .from(schema.creditPeriods)
    .where(and(eq(schema.creditPeriods.orgId, orgId), isNull(schema.creditPeriods.closedAt)))
    .orderBy(desc(schema.creditPeriods.startDate))
    .limit(1);
  if (p) return p;
  const cfg = await getSetting("credit", tx);
  const [created] = await tx
    .insert(schema.creditPeriods)
    .values({ orgId, startDate: cfg.startDate, endDate: addPeriod(cfg.startDate, cfg.period), initialMandays: md(cfg.initialMandays) })
    .returning();
  await appendLedger(tx, { orgId, periodId: created.id, kind: "topup", mandays: cfg.initialMandays, reference: "Saldo awal periode", note: `Periode ${created.startDate} s.d. ${created.endDate}` }, SYSTEM_ACTOR);
  return created;
}

export type Balance = { total: number; used: number; available: number; allocated: number; free: number; period: { start: string; end: string } };

export async function getBalance(tx: Tx, orgId: number): Promise<Balance> {
  const period = await currentPeriod(tx, orgId);
  const [r] = await tx
    .select({
      total: sql<string>`coalesce(sum(${schema.creditLedger.mandays}) filter (where ${schema.creditLedger.kind} in ('topup','carry_over','expire')), 0)`,
      used: sql<string>`coalesce(-sum(${schema.creditLedger.mandays}) filter (where ${schema.creditLedger.kind} = 'consume'), 0)`,
    })
    .from(schema.creditLedger)
    .where(and(eq(schema.creditLedger.orgId, orgId), eq(schema.creditLedger.periodId, period.id)));
  const allocated = await outstandingAllocation(tx, orgId);
  const total = num(r.total);
  const used = num(r.used);
  return { total, used, available: total - used, allocated, free: total - used - allocated, period: { start: period.startDate, end: period.endDate } };
}

/** Alokasi MoU yang masih berjalan (belum dipotong / dilepas) - dipakai cek kecukupan saat sign (PRD §11.4). */
export async function outstandingAllocation(tx: Tx, orgId: number): Promise<number> {
  const [r] = await tx
    .select({
      v: sql<string>`coalesce(sum(case
        when ${schema.creditLedger.kind} = 'allocate' then ${schema.creditLedger.mandays}
        when ${schema.creditLedger.kind} = 'unallocate' then -${schema.creditLedger.mandays}
        when ${schema.creditLedger.kind} = 'consume' and ${schema.creditLedger.mouItemId} is not null then ${schema.creditLedger.mandays}
        else 0 end), 0)`,
    })
    .from(schema.creditLedger)
    .where(eq(schema.creditLedger.orgId, orgId));
  return Math.max(0, num(r.v));
}

type LedgerInput = {
  orgId: number;
  periodId?: number;
  kind: (typeof schema.creditLedger.$inferInsert)["kind"];
  /** Selalu angka positif; tanda diterapkan sesuai jenis. */
  mandays: number;
  mouItemId?: number | null;
  releaseId?: number | null;
  reference?: string | null;
  note?: string | null;
};

async function appendLedger(tx: Tx, e: LedgerInput, actor: Actor) {
  const periodId = e.periodId ?? (await currentPeriod(tx, e.orgId)).id;
  const signed = e.kind === "consume" || e.kind === "expire" ? -Math.abs(e.mandays) : Math.abs(e.mandays);
  const [r] = await tx
    .select({
      total: sql<string>`coalesce(sum(${schema.creditLedger.mandays}) filter (where ${schema.creditLedger.kind} in ('topup','carry_over','expire','consume')), 0)`,
    })
    .from(schema.creditLedger)
    .where(and(eq(schema.creditLedger.orgId, e.orgId), eq(schema.creditLedger.periodId, periodId)));
  const affects = e.kind !== "allocate" && e.kind !== "unallocate";
  const availableAfter = num(r.total) + (affects ? signed : 0);
  const [row] = await tx
    .insert(schema.creditLedger)
    .values({
      orgId: e.orgId,
      periodId,
      kind: e.kind,
      mandays: md(signed),
      availableAfter: md(availableAfter),
      mouItemId: e.mouItemId ?? null,
      releaseId: e.releaseId ?? null,
      reference: e.reference ?? null,
      note: e.note ?? null,
      createdBy: actor.userId,
    })
    .returning();
  await audit(tx, actor, { module: "Kredit", entity: "credit_ledger", entityId: row.id, action: "create", oldValue: { available: num(r.total) }, newValue: { kind: e.kind, mandays: signed, reference: e.reference, availableAfter } });
  return row;
}

async function itemLedgerState(tx: Tx, mouItemId: number) {
  const rows = await tx.select({ kind: schema.creditLedger.kind }).from(schema.creditLedger).where(eq(schema.creditLedger.mouItemId, mouItemId));
  const count = (k: string) => rows.filter((r) => r.kind === k).length;
  return { allocated: count("allocate") - count("unallocate") > 0, consumed: count("consume") > 0 };
}

async function itemContext(tx: Tx, mouItemId: number) {
  const [r] = await tx
    .select({ mandays: schema.mouItems.mandays, orgId: schema.mous.orgId, mouNumber: schema.mous.number, ticketNumber: schema.tickets.number })
    .from(schema.mouItems)
    .innerJoin(schema.mous, eq(schema.mous.id, schema.mouItems.mouId))
    .innerJoin(schema.tickets, eq(schema.tickets.id, schema.mouItems.ticketId))
    .where(eq(schema.mouItems.id, mouItemId));
  return r;
}

/** MoU ditandatangani → ALOKASI per item CR (Tersedia tidak berubah). */
export async function allocateItem(tx: Tx, mouItemId: number, actor: Actor) {
  const c = await itemContext(tx, mouItemId);
  if ((await itemLedgerState(tx, mouItemId)).allocated) return;
  await appendLedger(tx, { orgId: c.orgId, kind: "allocate", mandays: num(c.mandays), mouItemId, reference: c.mouNumber, note: `${c.ticketNumber} dialokasikan` }, actor);
}

/** CR dibatalkan di tahap MoU / dikeluarkan / MoU kedaluwarsa → LEPAS ALOKASI. */
export async function unallocateItem(tx: Tx, mouItemId: number, note: string, actor: Actor) {
  const state = await itemLedgerState(tx, mouItemId);
  if (!state.allocated || state.consumed) return;
  const c = await itemContext(tx, mouItemId);
  await appendLedger(tx, { orgId: c.orgId, kind: "unallocate", mandays: num(c.mandays), mouItemId, reference: c.mouNumber, note: `${c.ticketNumber} – ${note}` }, actor);
}

/** Release dipublish / CR ditutup setelah tahap developer → POTONG penuh sesuai MoU. Mengembalikan mandays terpotong. */
export async function consumeItem(tx: Tx, mouItemId: number, note: string, actor: Actor, releaseId?: number): Promise<number> {
  const state = await itemLedgerState(tx, mouItemId);
  if (state.consumed) return 0;
  const c = await itemContext(tx, mouItemId);
  await appendLedger(tx, { orgId: c.orgId, kind: "consume", mandays: num(c.mandays), mouItemId, releaseId, reference: c.ticketNumber, note }, actor);
  return num(c.mandays);
}

/** Top-up manual berdasarkan PO (PRD §11.4, izin Kredit → Buat). */
export async function topUp(v: Viewer, input: { orgId: number; mandays: number; reference: string; note?: string }) {
  requirePermission(v, "credit", "create");
  assert(input.mandays > 0, "Jumlah top-up harus lebih dari 0.");
  assert(input.reference.trim().length >= 3, "Isi nomor PO / referensi.");
  return db.transaction(async (tx) => {
    const row = await appendLedger(tx, { orgId: input.orgId, kind: "topup", mandays: input.mandays, reference: input.reference.trim(), note: input.note ?? "Top-up (PO)" }, actorOf(v));
    return row;
  });
}

export async function listLedger(v: Viewer, orgId?: number) {
  requirePermission(v, "credit", "view");
  const target = scopeOf(v, "credit") === "all" && orgId ? orgId : v.orgType === "customer" ? v.orgId : (orgId ?? (await defaultCustomerOrg()));
  if (v.orgType === "customer" && target !== v.orgId) throw new ForbiddenError();
  const balance = await db.transaction((tx) => getBalance(tx, target));
  const rows = await db
    .select({
      id: schema.creditLedger.id,
      createdAt: schema.creditLedger.createdAt,
      kind: schema.creditLedger.kind,
      mandays: schema.creditLedger.mandays,
      availableAfter: schema.creditLedger.availableAfter,
      reference: schema.creditLedger.reference,
      note: schema.creditLedger.note,
      by: schema.users.name,
    })
    .from(schema.creditLedger)
    .leftJoin(schema.users, eq(schema.users.id, schema.creditLedger.createdBy))
    .where(eq(schema.creditLedger.orgId, target))
    .orderBy(desc(schema.creditLedger.createdAt), desc(schema.creditLedger.id));
  const cfg = await getSetting("credit");
  return { orgId: target, balance, rows, rules: cfg };
}

export async function defaultCustomerOrg(tx: Tx = db): Promise<number> {
  const [o] = await tx.select({ id: schema.organizations.id }).from(schema.organizations).where(eq(schema.organizations.type, "customer")).limit(1);
  return o.id;
}

/** Pergantian periode (worker, PRD §11.4): sisa dibawa (maks. N) atau hangus. */
export async function rolloverIfDue(tx: Tx, orgId: number, today = fmtIso(new Date())) {
  const period = await currentPeriod(tx, orgId);
  if (today <= period.endDate) return false;
  const cfg = await getSetting("credit", tx);
  const bal = await getBalance(tx, orgId);
  const carry = cfg.remainder === "carry" ? Math.min(Math.max(bal.available, 0), cfg.carryMax) : 0;
  if (bal.available > 0) await appendLedger(tx, { orgId, periodId: period.id, kind: "expire", mandays: bal.available, reference: "Tutup periode", note: `Sisa ${bal.available} md` }, SYSTEM_ACTOR);
  await tx.update(schema.creditPeriods).set({ closedAt: new Date() }).where(eq(schema.creditPeriods.id, period.id));
  const start = new Date(`${period.endDate}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() + 1);
  const startDate = start.toISOString().slice(0, 10);
  const [next] = await tx
    .insert(schema.creditPeriods)
    .values({ orgId, startDate, endDate: addPeriod(startDate, cfg.period), initialMandays: md(cfg.initialMandays), carriedOver: md(carry) })
    .returning();
  await appendLedger(tx, { orgId, periodId: next.id, kind: "topup", mandays: cfg.initialMandays, reference: "Saldo awal periode" }, SYSTEM_ACTOR);
  if (carry > 0) await appendLedger(tx, { orgId, periodId: next.id, kind: "carry_over", mandays: carry, reference: "Sisa periode lalu" }, SYSTEM_ACTOR);
  return true;
}
