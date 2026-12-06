import "server-only";
import { and, desc, gt, inArray, like, sql } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { can, requirePermission, type Viewer } from "@/server/access";
import { getAllSettings } from "@/server/settings";
import type { SettingsKey } from "@/lib/settings-schema";

/**
 * Pelengkap tampilan Master Data & Pengaturan (T-D10–T-D11i) - hanya baca.
 * Tidak mengubah data; aturan bisnis tetap di admin.ts / integrations.ts / settings.ts.
 */

/** Jumlah sesi aktif (belum kedaluwarsa) per user - kolom "Sesi aktif" T-D10. */
export async function userSessionCounts(v: Viewer): Promise<Record<string, number>> {
  requirePermission(v, "md_users", "view");
  const rows = await db
    .select({ userId: schema.sessions.userId, n: sql<number>`count(*)::int` })
    .from(schema.sessions)
    .where(gt(schema.sessions.expiresAt, new Date()))
    .groupBy(schema.sessions.userId);
  return Object.fromEntries(rows.map((r) => [r.userId, r.n]));
}

/** Kunci sistem role per id (role bawaan diterjemahkan di UI, role custom memakai nama tersimpan). */
export async function roleSystemKeys(): Promise<Record<number, string | null>> {
  const rows = await db.select({ id: schema.roles.id, systemKey: schema.roles.systemKey }).from(schema.roles);
  return Object.fromEntries(rows.map((r) => [r.id, r.systemKey]));
}

/** Nama user untuk "Terakhir diubah …" (role). */
export async function userNames(ids: string[]): Promise<Record<string, string>> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return {};
  const rows = await db.select({ id: schema.users.id, name: schema.users.name }).from(schema.users).where(inArray(schema.users.id, unique));
  return Object.fromEntries(rows.map((r) => [r.id, r.name]));
}

// ---------------------------------------------------------------------------
// Riwayat perubahan Pengaturan (panel kanan T-D11*) - dari Audit Log, nilai lama → baru.
// ---------------------------------------------------------------------------

/**
 * Nilai lama/baru dalam bentuk netral bahasa - label field, satuan & teks ditampilkan di UI
 * (`SettingsHistory`, katalog `admin.history`).
 */
export type HistoryValue =
  | { kind: "empty" }
  | { kind: "bool"; value: boolean }
  | { kind: "weekdays"; value: number[] }
  | { kind: "duration"; value: number; unit: "hours" | "days" }
  | { kind: "count"; value: number }
  | { kind: "number"; value: number }
  | { kind: "text"; value: string };

export type SettingsChange = { id: number; path: string; before: HistoryValue; after: HistoryValue; actor: string; at: Date };

/** Jalur pengaturan yang dikenal (label di katalog `admin.history.fields.<path>`); berhenti menurun di sini. */
const KNOWN_PATHS = new Set([
  "sla.responseMinutes",
  "sla.responseReminderMinutes",
  "sla.classifyDays",
  "sla.mouDraftDays",
  "sla.mouSignDays",
  "sla.uatDays",
  "sla.confirmDays",
  "sla.mouSignReminders",
  "sla.uatReminders",
  "sla.bugFix.CRITICAL",
  "sla.bugFix.HIGH",
  "sla.bugFix.NORMAL",
  "sla.bugFix.configured",
  "workHours.days",
  "workHours.start",
  "workHours.end",
  "mou.picMaxMandays",
  "mou.terms",
  "credit.initialMandays",
  "credit.period",
  "credit.startDate",
  "credit.remainder",
  "credit.carryMax",
  "ticket.typeKeywords.BUG",
  "ticket.typeKeywords.CR",
  "ticket.typeKeywords.QUESTION",
  "ticket.synonyms",
  "ticket.draftExpiryDays",
  "whatsapp.groupChatId",
  "whatsapp.reminderStart",
  "whatsapp.reminderEnd",
  "whatsapp.rateSeconds",
  "whatsapp.replyDigestMinutes",
  "general.defaultLanguage",
  "general.apkUrl",
  "general.apkVersion",
  "ai.enabled",
  "ai.model",
  "api.rateLimitPerMinute",
]);

function toValue(path: string, v: unknown): HistoryValue {
  if (v === undefined || v === null || v === "") return { kind: "empty" };
  if (typeof v === "boolean") return { kind: "bool", value: v };
  if (path === "workHours.days" && Array.isArray(v)) return { kind: "weekdays", value: v.map(Number) };
  if (path.startsWith("sla.bugFix.") && typeof v === "object" && "value" in v) {
    const d = v as { value: number; unit: string };
    return { kind: "duration", value: Number(d.value), unit: d.unit === "hours" ? "hours" : "days" };
  }
  if (Array.isArray(v)) return v.length > 4 ? { kind: "count", value: v.length } : v.length ? { kind: "text", value: v.join(", ") } : { kind: "empty" };
  if (typeof v === "object") return { kind: "count", value: Object.keys(v as object).length };
  if (typeof v === "number") return { kind: "number", value: v };
  const s = String(v);
  return { kind: "text", value: s.length > 28 ? `${s.slice(0, 26)}…` : s };
}

/** Jalur nilai yang berubah (diturunkan sampai daun / objek kecil yang diketahui). */
function changedPaths(prefix: string, a: unknown, b: unknown, out: string[]) {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  const isObj = (x: unknown) => x !== null && typeof x === "object" && !Array.isArray(x);
  if (KNOWN_PATHS.has(prefix) || !isObj(a) || !isObj(b)) {
    out.push(prefix);
    return;
  }
  const keys = new Set([...Object.keys(a as object), ...Object.keys(b as object)]);
  for (const k of keys) changedPaths(`${prefix}.${k}`, (a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], out);
}

function get(obj: unknown, path: string[]): unknown {
  return path.reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
}

/** Data halaman Pengaturan: semua grup + panel kanan (riwayat, AI) + izin ubah. */
export async function settingsPageData(v: Viewer) {
  requirePermission(v, "settings", "view");
  const [settings, history] = await Promise.all([getAllSettings(), settingsHistory(v)]);
  const canUpdate = can(v, "settings", "update");
  return { settings, canUpdate, side: { history, ai: settings.ai, canUpdate, bugFixConfigured: settings.sla.bugFix.configured } };
}

export async function settingsHistory(v: Viewer, limit = 5): Promise<SettingsChange[]> {
  requirePermission(v, "settings", "view");
  const rows = await db
    .select()
    .from(schema.auditLogs)
    .where(and(sql`${schema.auditLogs.module} = 'Pengaturan'`, like(schema.auditLogs.entity, "settings.%")))
    .orderBy(desc(schema.auditLogs.createdAt), desc(schema.auditLogs.id))
    .limit(limit * 3);
  const out: SettingsChange[] = [];
  for (const r of rows) {
    const key = r.entity.replace(/^settings\./, "") as SettingsKey;
    const paths: string[] = [];
    changedPaths(key, r.oldValue, r.newValue, paths);
    for (const p of paths) {
      const rel = p.split(".").slice(1);
      out.push({
        id: r.id * 100 + out.length,
        path: p,
        before: toValue(p, get(r.oldValue, rel)),
        after: toValue(p, get(r.newValue, rel)),
        actor: r.actorRole ?? r.actorName,
        at: r.createdAt,
      });
      if (out.length >= limit) return out;
    }
  }
  return out;
}
