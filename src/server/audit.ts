import { schema, type Tx } from "@/server/db";
import type { AuditAction } from "@/server/db/schema";

/**
 * Pelaku sebuah perubahan. `userId: null` = Sistem (job otomatis: SLA, auto-close, dsb).
 * Dibuat oleh DAL dari sesi login, oleh API key, atau `SYSTEM_ACTOR` untuk worker.
 */
export type Actor = {
  userId: string | null;
  name: string;
  roleName?: string | null;
  ip?: string | null;
  userAgent?: string | null;
};

export const SYSTEM_ACTOR: Actor = { userId: null, name: "Sistem", roleName: null };

export type AuditEntry = {
  module: string;
  entity: string;
  entityId?: string | number | null;
  action: AuditAction;
  oldValue?: unknown;
  newValue?: unknown;
};

/** Tulis Audit Log (PRD §11.8). Append-only - tidak ada fungsi ubah/hapus. Panggil di dalam transaksi perubahan. */
export async function audit(tx: Tx, actor: Actor, e: AuditEntry) {
  await tx.insert(schema.auditLogs).values({
    actorId: actor.userId,
    actorName: actor.name,
    actorRole: actor.roleName ?? null,
    module: e.module,
    entity: e.entity,
    entityId: e.entityId == null ? null : String(e.entityId),
    action: e.action,
    oldValue: e.oldValue ?? null,
    newValue: e.newValue ?? null,
    ip: actor.ip ?? null,
    userAgent: actor.userAgent ?? null,
  });
}
