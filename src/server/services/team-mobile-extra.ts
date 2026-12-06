import "server-only";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { isCustomer, requirePermission, type Viewer } from "@/server/access";
import { ForbiddenError } from "@/server/errors";
import { DEFAULT_BOARD_ID } from "@/server/services/board";
import { activeTimers, slaBadge } from "@/server/services/sla";
import { loadCalendar } from "@/server/work-calendar";

/**
 * Pelengkap layar mobile tim (T-M06 / T-M17): progres timer SLA aktif sebuah tiket.
 * `getTicketDetail().team.sla` tidak membawa target menit, padahal kartu SLA mobile menampilkan bilah progres.
 */
export type SlaProgress = {
  /** Jenis timer (`response`, `classify`, …) - label tampilan dari katalog `enums.slaKind` di UI. */
  kind: string;
  targetMinutes: number;
  remainingMinutes: number;
  state: "ok" | "warn" | "breached" | "paused";
  dueAt: string;
  /** 0–100: porsi target yang sudah terpakai. */
  pct: number;
};

export async function ticketSlaProgress(v: Viewer, ticketId: number): Promise<SlaProgress[]> {
  requirePermission(v, "tickets", "view");
  if (isCustomer(v)) throw new ForbiddenError("SLA khusus Tim Citius.");
  const cal = await loadCalendar();
  const timers = await activeTimers(db, [ticketId]);
  return timers.map((t) => {
    const b = slaBadge(t, cal);
    const used = t.targetMinutes > 0 ? (t.targetMinutes - b.remainingMinutes) / t.targetMinutes : 1;
    return {
      kind: t.kind,
      targetMinutes: t.targetMinutes,
      remainingMinutes: b.remainingMinutes,
      state: b.state,
      dueAt: b.dueAt.toISOString(),
      pct: Math.round(Math.min(1, Math.max(0, used)) * 100),
    };
  });
}

/** Kolom board saja (sheet "Pindah ke…" di Detail Kartu / Detail Tiket) – tanpa memuat seluruh kartu. */
export async function boardColumns(v: Viewer, boardId = DEFAULT_BOARD_ID) {
  requirePermission(v, "board", "view");
  return db
    .select({ id: schema.boardColumns.id, name: schema.boardColumns.name, systemKey: schema.boardColumns.systemKey })
    .from(schema.boardColumns)
    .where(eq(schema.boardColumns.boardId, boardId))
    .orderBy(asc(schema.boardColumns.position));
}
