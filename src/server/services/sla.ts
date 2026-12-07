import { and, eq, inArray, isNull, ne } from "drizzle-orm";
import { schema, type Tx } from "@/server/db";
import type { SlaKind } from "@/server/db/schema";
import { addWorkMinutes, workMinutesBetween, type WorkCalendar } from "@/server/work-calendar";

/**
 * Timer SLA (PRD §7.5). Target disimpan per timer dalam menit kerja, sehingga perubahan
 * Pengaturan hanya berlaku untuk tahap yang dimulai setelahnya (PRD §11.7).
 */

/** Timer milik tim - dijeda saat menunggu customer (NEED_INFO, persetujuan ruang lingkup, UAT, kredit) / gangguan sisi DSSP. */
export const TEAM_TIMERS: SlaKind[] = ["response", "classify", "fix", "scope_draft"];

export const SLA_LABEL: Record<SlaKind, string> = {
  response: "Respon awal",
  classify: "Klasifikasi",
  fix: "Perbaikan Bug",
  scope_draft: "Penyusunan ruang lingkup",
  scope_approval: "Persetujuan ruang lingkup",
  uat: "UAT",
  confirm: "Konfirmasi PIC",
};

export async function startTimer(tx: Tx, ticketId: number, kind: SlaKind, targetMinutes: number, cal: WorkCalendar, at = new Date(), paused = false) {
  // Satu timer aktif per jenis: timer lama yang belum selesai ditutup dulu.
  await completeTimers(tx, ticketId, [kind], at);
  const [t] = await tx
    .insert(schema.slaTimers)
    .values({
      ticketId,
      kind,
      startedAt: at,
      targetMinutes,
      dueAt: addWorkMinutes(at, targetMinutes, cal),
      pausedAt: paused ? at : null,
    })
    .returning();
  return t;
}

export async function completeTimers(tx: Tx, ticketId: number, kinds?: SlaKind[], at = new Date()) {
  const conds = [eq(schema.slaTimers.ticketId, ticketId), isNull(schema.slaTimers.completedAt)];
  if (kinds) conds.push(inArray(schema.slaTimers.kind, kinds));
  await tx.update(schema.slaTimers).set({ completedAt: at }).where(and(...conds));
}

export async function pauseTeamTimers(tx: Tx, ticketId: number, at = new Date()) {
  await tx
    .update(schema.slaTimers)
    .set({ pausedAt: at })
    .where(
      and(
        eq(schema.slaTimers.ticketId, ticketId),
        inArray(schema.slaTimers.kind, TEAM_TIMERS),
        isNull(schema.slaTimers.completedAt),
        isNull(schema.slaTimers.pausedAt),
      ),
    );
}

/** Lanjutkan timer: sisa menit kerja saat dijeda dihitung ulang dari sekarang. */
export async function resumeTeamTimers(tx: Tx, ticketId: number, cal: WorkCalendar, at = new Date()) {
  const paused = await tx
    .select()
    .from(schema.slaTimers)
    .where(and(eq(schema.slaTimers.ticketId, ticketId), inArray(schema.slaTimers.kind, TEAM_TIMERS), isNull(schema.slaTimers.completedAt)));
  for (const t of paused) {
    if (!t.pausedAt) continue;
    const remaining = t.dueAt > t.pausedAt ? workMinutesBetween(t.pausedAt, t.dueAt, cal) : 0;
    const pausedFor = workMinutesBetween(t.pausedAt, at, cal);
    await tx
      .update(schema.slaTimers)
      .set({ pausedAt: null, dueAt: addWorkMinutes(at, remaining, cal), pausedMinutes: t.pausedMinutes + pausedFor })
      .where(eq(schema.slaTimers.id, t.id));
  }
}

export type SlaBadge = { kind: SlaKind; label: string; dueAt: Date; remainingMinutes: number; state: "ok" | "warn" | "breached" | "paused" };

/** Badge SLA kartu/tiket: hijau / kuning (≤ 20% sisa) / merah (lewat) - PRD §9.3. */
export function slaBadge(t: typeof schema.slaTimers.$inferSelect, cal: WorkCalendar, now = new Date()): SlaBadge {
  const label = SLA_LABEL[t.kind];
  if (t.pausedAt) {
    const rem = t.dueAt > t.pausedAt ? workMinutesBetween(t.pausedAt, t.dueAt, cal) : -workMinutesBetween(t.dueAt, t.pausedAt, cal);
    return { kind: t.kind, label, dueAt: t.dueAt, remainingMinutes: rem, state: "paused" };
  }
  if (now >= t.dueAt) return { kind: t.kind, label, dueAt: t.dueAt, remainingMinutes: -workMinutesBetween(t.dueAt, now, cal), state: "breached" };
  const rem = workMinutesBetween(now, t.dueAt, cal);
  return { kind: t.kind, label, dueAt: t.dueAt, remainingMinutes: rem, state: rem <= t.targetMinutes * 0.2 ? "warn" : "ok" };
}

/** Timer aktif untuk tampilan badge SLA. Pengingat ruang lingkup (`scope_approval`) bukan SLA - tidak ditampilkan. */
export async function activeTimers(tx: Tx, ticketIds: number[]) {
  if (ticketIds.length === 0) return [];
  return tx
    .select()
    .from(schema.slaTimers)
    .where(and(inArray(schema.slaTimers.ticketId, ticketIds), isNull(schema.slaTimers.completedAt), ne(schema.slaTimers.kind, "scope_approval")));
}
