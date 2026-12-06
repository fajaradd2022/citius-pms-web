import { hashPassword, verifyPassword } from "better-auth/crypto";
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { audit } from "@/server/audit";
import { actorOf, type Viewer } from "@/server/access";
import { AppError, assert } from "@/server/errors";
import { inAppText, localizeVars, notify, templatesFor } from "@/server/notify";
import { OPTIONAL_EVENTS, NOTIFY_EVENTS, renderTemplate, type NotifyEvent } from "@/server/notify-templates";
import { waNumberSchema } from "@/server/services/admin";

/** Halaman Akun (PRD §11.6): profil, nomor WA + kirim tes, notifikasi, bahasa, keamanan. */

export async function getAccount(v: Viewer, currentSessionToken?: string | null) {
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, v.id));
  const prefs = await db.select().from(schema.userNotificationPrefs).where(eq(schema.userNotificationPrefs.userId, v.id));
  const sessions = await db
    .select({ id: schema.sessions.id, token: schema.sessions.token, userAgent: schema.sessions.userAgent, ipAddress: schema.sessions.ipAddress, updatedAt: schema.sessions.updatedAt, createdAt: schema.sessions.createdAt })
    .from(schema.sessions)
    .where(eq(schema.sessions.userId, v.id))
    .orderBy(desc(schema.sessions.updatedAt));

  let stats = null;
  if (v.orgType === "vendor") {
    const [s] = await db
      .select({
        active: sql<number>`count(*) filter (where bc.system_key is distinct from 'done')::int`,
        doneThisMonth: sql<number>`count(*) filter (where bc.system_key = 'done' and date_trunc('month', c.updated_at) = date_trunc('month', now()))::int`,
        onTime: sql<number>`count(*) filter (where bc.system_key = 'done' and (c.due_date is null or c.updated_at::date <= c.due_date))::int`,
        done: sql<number>`count(*) filter (where bc.system_key = 'done')::int`,
      })
      .from(sql`${schema.cardAssignees} ca join ${schema.cards} c on c.id = ca.card_id join ${schema.boardColumns} bc on bc.id = c.column_id`)
      .where(sql`ca.user_id = ${v.id}`);
    stats = { activeCards: s.active, doneThisMonth: s.doneThisMonth, onTimePct: s.done ? Math.round((s.onTime / s.done) * 100) : null };
  }

  return {
    profile: { name: u.name, username: u.username, jobTitle: u.jobTitle, roleName: v.roleName, level: u.level, orgName: v.orgName, language: u.language },
    wa: { number: u.waNumber, verifiedAt: u.waVerifiedAt?.toISOString() ?? null },
    // Notifikasi kartu, SLA & ringkasan harian khusus Tim Citius (PRD §7.5, §9.5).
    notifications: OPTIONAL_EVENTS.filter((e) => v.orgType === "vendor" || !(e.startsWith("card_") || e === "sla_warning" || e === "daily_digest")).map((event) => ({
      event,
      name: NOTIFY_EVENTS[event].name,
      enabled: prefs.find((p) => p.eventKey === event)?.waEnabled ?? true,
    })),
    sessions: sessions.map((s) => ({ id: s.id, device: describeAgent(s.userAgent), ip: s.ipAddress, lastActive: s.updatedAt.toISOString(), current: s.token === currentSessionToken })),
    stats,
  };
}

export function describeAgent(ua: string | null): string {
  if (!ua) return "Perangkat tidak dikenal";
  if (ua.includes("CitiusPMS-App")) return "Aplikasi Android PMS";
  const os = /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iPhone" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  return [br, os].filter(Boolean).join(" · ");
}

export async function updateWaNumber(v: Viewer, raw: string) {
  const wa = waNumberSchema.parse(raw);
  await db.transaction(async (tx) => {
    const [before] = await tx.select({ wa: schema.users.waNumber }).from(schema.users).where(eq(schema.users.id, v.id));
    await tx.update(schema.users).set({ waNumber: wa, waVerifiedAt: before.wa === wa ? undefined : null }).where(eq(schema.users.id, v.id));
    await audit(tx, actorOf(v), { module: "Akun", entity: "user", entityId: v.username, action: "update", oldValue: { waNumber: before.wa }, newValue: { waNumber: wa } });
  });
  return wa;
}

/** Kirim tes: pesan masuk antrean WA; nomor ditandai terverifikasi saat worker berhasil mengirim. */
export async function sendWaTest(v: Viewer) {
  const [u] = await db.select({ wa: schema.users.waNumber }).from(schema.users).where(eq(schema.users.id, v.id));
  if (!u.wa) throw new AppError("Isi nomor WhatsApp dulu.");
  const [pending] = await db
    .select({ id: schema.waOutbox.id })
    .from(schema.waOutbox)
    .where(and(eq(schema.waOutbox.recipientUserId, v.id), eq(schema.waOutbox.event, "wa_test"), eq(schema.waOutbox.status, "queued"), isNull(schema.waOutbox.sentAt)));
  if (pending) throw new AppError("Pesan tes sebelumnya masih dalam antrean.", 429);
  await db.transaction((tx) => notify(tx, "wa_test", { to: [{ userId: v.id }] }));
}

export async function setNotificationPref(v: Viewer, event: NotifyEvent, enabled: boolean) {
  assert(OPTIONAL_EVENTS.includes(event), "Notifikasi ini wajib dan tidak bisa dimatikan.");
  await db
    .insert(schema.userNotificationPrefs)
    .values({ userId: v.id, eventKey: event, waEnabled: enabled })
    .onConflictDoUpdate({ target: [schema.userNotificationPrefs.userId, schema.userNotificationPrefs.eventKey], set: { waEnabled: enabled } });
}

export async function setLanguage(v: Viewer, language: "id" | "en") {
  await db.update(schema.users).set({ language }).where(eq(schema.users.id, v.id));
}

export async function changePassword(v: Viewer, current: string, next: string) {
  assert(next.length >= 8, "Password baru minimal 8 karakter.");
  const [acc] = await db.select().from(schema.accounts).where(and(eq(schema.accounts.userId, v.id), eq(schema.accounts.providerId, "credential")));
  if (!acc?.password || !(await verifyPassword({ hash: acc.password, password: current }))) throw new AppError("Password saat ini salah.");
  await db.transaction(async (tx) => {
    await tx.update(schema.accounts).set({ password: await hashPassword(next) }).where(eq(schema.accounts.id, acc.id));
    await audit(tx, actorOf(v), { module: "Akun", entity: "user", entityId: v.username, action: "update", newValue: { password: "diubah" } });
  });
}

// ---------------------------------------------------------------------------
// Notifikasi in-app (lonceng)
// ---------------------------------------------------------------------------

export async function listNotifications(v: Viewer, limit = 30) {
  const stored = await db.select().from(schema.notifications).where(eq(schema.notifications.userId, v.id)).orderBy(desc(schema.notifications.createdAt)).limit(limit);
  // Render ulang dengan template bahasa akun saat ini, sehingga notifikasi lama ikut berganti bahasa (PRD §13.1).
  const events = [...new Set(stored.filter((n) => n.vars && n.event in NOTIFY_EVENTS).map((n) => n.event as NotifyEvent))];
  const templates = new Map(await Promise.all(events.map(async (e) => [e, (await templatesFor(db, e))[v.language].body] as const)));
  const rows = stored.map(({ vars, ...n }) => {
    const body = vars ? templates.get(n.event as NotifyEvent) : undefined;
    return body ? { ...n, ...inAppText(renderTemplate(body, localizeVars(vars!, v.language)), String(vars!.link ?? "")) } : n;
  });
  const [{ unread }] = await db.select({ unread: sql<number>`count(*)::int` }).from(schema.notifications).where(and(eq(schema.notifications.userId, v.id), isNull(schema.notifications.readAt)));
  return { rows, unread };
}

export async function markNotificationsRead(v: Viewer, ids?: number[]) {
  await db
    .update(schema.notifications)
    .set({ readAt: new Date() })
    .where(and(eq(schema.notifications.userId, v.id), isNull(schema.notifications.readAt), ids?.length ? inArray(schema.notifications.id, ids) : undefined));
}
