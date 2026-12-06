import "server-only";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { requirePermission, type Viewer } from "@/server/access";
import { NotFoundError } from "@/server/errors";

/**
 * Data tambahan untuk layar Super Admin mobile (SA-M01, SA-M03, SA-M05) yang belum ada di service admin:
 * ringkasan jumlah, detail satu user + sesi aktifnya, dan statistik antrean WA.
 */

/** Ringkasan submenu Master Data (SA-M01). */
export async function masterDataCounts(v: Viewer) {
  requirePermission(v, "md_users", "view");
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const [[u], [r], [m], [t], [h]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int`, active: sql<number>`count(*) filter (where ${schema.users.isActive})::int` }).from(schema.users),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.roles),
    db.select({ n: sql<number>`count(*)::int`, active: sql<number>`count(*) filter (where ${schema.modules.isActive})::int` }).from(schema.modules),
    db.select({ n: sql<number>`count(*)::int`, active: sql<number>`count(*) filter (where ${schema.waTemplates.isActive})::int` }).from(schema.waTemplates),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.holidays).where(gte(schema.holidays.date, today)),
  ]);
  return { users: u.n, activeUsers: u.active, roles: r.n, modules: m.n, activeModules: m.active, templates: t.n, activeTemplates: t.active, upcomingHolidays: h.n };
}

/** Satu user untuk halaman Edit User (SA-M03) + daftar sesi aktif (perangkat). */
export async function userDetail(v: Viewer, userId: string) {
  requirePermission(v, "md_users", "view");
  const [u] = await db
    .select({
      id: schema.users.id,
      name: schema.users.name,
      username: schema.users.username,
      jobTitle: schema.users.jobTitle,
      orgId: schema.users.orgId,
      roleId: schema.users.roleId,
      level: schema.users.level,
      waNumber: schema.users.waNumber,
      waVerifiedAt: schema.users.waVerifiedAt,
      isActive: schema.users.isActive,
    })
    .from(schema.users)
    .where(eq(schema.users.id, userId));
  if (!u) throw new NotFoundError("User tidak ditemukan.");
  const sessions = await db
    .select({ id: schema.sessions.id, userAgent: schema.sessions.userAgent, updatedAt: schema.sessions.updatedAt })
    .from(schema.sessions)
    .where(and(eq(schema.sessions.userId, userId), gte(schema.sessions.expiresAt, new Date())))
    .orderBy(desc(schema.sessions.updatedAt));
  // Nama perangkat dirangkai di UI (bahasa aktif) dari user agent mentah.
  return { ...u, sessions: sessions.map((s) => ({ id: s.id, userAgent: s.userAgent, lastActive: s.updatedAt.toISOString() })) };
}

/** Jumlah pesan WA di antrean / gagal (SA-M05 kartu status WAHA). */
export async function outboxStats(v: Viewer) {
  requirePermission(v, "settings", "view");
  const [s] = await db
    .select({
      queued: sql<number>`count(*) filter (where ${schema.waOutbox.status} = 'queued')::int`,
      failed: sql<number>`count(*) filter (where ${schema.waOutbox.status} = 'failed')::int`,
      sentToday: sql<number>`count(*) filter (where ${schema.waOutbox.status} = 'sent' and ${schema.waOutbox.sentAt} >= now() - interval '24 hours')::int`,
    })
    .from(schema.waOutbox);
  return s;
}
