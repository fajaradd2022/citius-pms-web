import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { audit } from "@/server/audit";
import { actorOf, requirePermission, type Viewer } from "@/server/access";
import { AppError, NotFoundError, assert } from "@/server/errors";
import { WEBHOOK_EVENTS } from "@/server/notify";

/** Tab API di Pengaturan (PRD §11.7): API key (hash, tampil sekali) & webhook (HMAC-SHA256). */

export const API_SCOPES = ["tickets:write", "tickets:read", "reports:read"] as const;
export type ApiScope = (typeof API_SCOPES)[number];

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function listApiKeys(v: Viewer) {
  requirePermission(v, "settings", "view");
  return db
    .select({ id: schema.apiKeys.id, name: schema.apiKeys.name, description: schema.apiKeys.description, prefix: schema.apiKeys.prefix, scopes: schema.apiKeys.scopes, expiresAt: schema.apiKeys.expiresAt, lastUsedAt: schema.apiKeys.lastUsedAt, revokedAt: schema.apiKeys.revokedAt, createdAt: schema.apiKeys.createdAt, orgName: schema.organizations.shortName })
    .from(schema.apiKeys)
    .innerJoin(schema.organizations, eq(schema.organizations.id, schema.apiKeys.orgId))
    .orderBy(desc(schema.apiKeys.createdAt));
}

function newKey() {
  const raw = `pms_${randomBytes(24).toString("base64url")}`;
  return { raw, prefix: raw.slice(0, 10), hash: sha256(raw) };
}

/** Key mentah dikembalikan SEKALI ke pemanggil; yang disimpan hanya hash SHA-256. */
export async function createApiKey(v: Viewer, input: { name: string; description?: string; orgId: number; scopes: ApiScope[]; expiresAt?: string | null }) {
  requirePermission(v, "settings", "update");
  assert(input.name.trim().length >= 3, "Nama key minimal 3 karakter.");
  assert(input.scopes.length > 0 && input.scopes.every((s) => API_SCOPES.includes(s)), "Pilih minimal 1 akses.");
  const k = newKey();
  await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(schema.apiKeys)
      .values({ orgId: input.orgId, name: input.name.trim(), description: input.description ?? "", prefix: k.prefix, keyHash: k.hash, scopes: input.scopes, expiresAt: input.expiresAt ? new Date(`${input.expiresAt}T23:59:59+07:00`) : null, createdBy: v.id })
      .returning();
    await audit(tx, actorOf(v), { module: "Pengaturan", entity: "api_key", entityId: `${row.name} (${row.prefix}…)`, action: "create", newValue: { scopes: input.scopes, expiresAt: input.expiresAt ?? null } });
  });
  return { key: k.raw, prefix: k.prefix };
}

export async function rotateApiKey(v: Viewer, id: number) {
  requirePermission(v, "settings", "update");
  const [row] = await db.select().from(schema.apiKeys).where(eq(schema.apiKeys.id, id));
  if (!row || row.revokedAt) throw new NotFoundError("API key tidak ditemukan / sudah dicabut.");
  const k = newKey();
  await db.transaction(async (tx) => {
    await tx.update(schema.apiKeys).set({ keyHash: k.hash, prefix: k.prefix, lastUsedAt: null }).where(eq(schema.apiKeys.id, id));
    await audit(tx, actorOf(v), { module: "Pengaturan", entity: "api_key", entityId: row.name, action: "update", oldValue: { prefix: row.prefix }, newValue: { prefix: k.prefix, rotated: true } });
  });
  return { key: k.raw, prefix: k.prefix };
}

export async function revokeApiKey(v: Viewer, id: number) {
  requirePermission(v, "settings", "update");
  await db.transaction(async (tx) => {
    const [before] = await tx.select({ revokedAt: schema.apiKeys.revokedAt }).from(schema.apiKeys).where(eq(schema.apiKeys.id, id));
    const [row] = await tx.update(schema.apiKeys).set({ revokedAt: new Date() }).where(eq(schema.apiKeys.id, id)).returning();
    if (!row) throw new NotFoundError();
    await audit(tx, actorOf(v), { module: "Pengaturan", entity: "api_key", entityId: row.name, action: "delete", oldValue: { status: before?.revokedAt ? "Dicabut" : "Aktif" }, newValue: { status: "Dicabut" } });
  });
}

/** Verifikasi header `Authorization: Bearer pms_…` - dicabut/kedaluwarsa langsung 401 (PRD §16). */
export async function authenticateApiKey(header: string | null) {
  const raw = header?.replace(/^Bearer\s+/i, "").trim();
  if (!raw?.startsWith("pms_")) return null;
  const [row] = await db.select().from(schema.apiKeys).where(eq(schema.apiKeys.keyHash, sha256(raw)));
  if (!row || row.revokedAt || (row.expiresAt && row.expiresAt < new Date())) return null;
  await db.update(schema.apiKeys).set({ lastUsedAt: new Date() }).where(eq(schema.apiKeys.id, row.id));
  return row;
}

// --- WAHA (PRD §10.4 Monitoring) ---------------------------------------------

/** Status sesi WAHA: connected / perlu scan QR / tidak terhubung / dry-run (WAHA_URL kosong). */
export async function wahaStatus(v: Viewer) {
  requirePermission(v, "settings", "view");
  const base = process.env.WAHA_URL;
  const session = process.env.WAHA_SESSION ?? "default";
  if (!base) return { state: "dry-run" as const, session, detail: "WAHA_URL belum diisi – pesan hanya dicatat (tidak dikirim)." };
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/api/sessions/${session}`, { headers: { "x-api-key": process.env.WAHA_API_KEY ?? "" }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return { state: "error" as const, session, detail: `WAHA ${res.status}` };
    const j = (await res.json()) as { status?: string; me?: { id?: string; pushName?: string } };
    const state = j.status === "WORKING" ? "connected" : j.status === "SCAN_QR_CODE" ? "scan_qr" : "disconnected";
    return { state: state as "connected" | "scan_qr" | "disconnected", session, detail: j.me?.id ? `${j.me.pushName ?? ""} (${j.me.id.replace("@c.us", "")})` : (j.status ?? "") };
  } catch (e) {
    return { state: "error" as const, session, detail: String(e).slice(0, 120) };
  }
}

/** Log 100 pesan WA terakhir (antrean outbox). */
export async function outboxLog(v: Viewer, limit = 100) {
  requirePermission(v, "settings", "view");
  return db
    .select({ id: schema.waOutbox.id, event: schema.waOutbox.event, chatId: schema.waOutbox.chatId, recipient: schema.users.name, status: schema.waOutbox.status, attempts: schema.waOutbox.attempts, lastError: schema.waOutbox.lastError, createdAt: schema.waOutbox.createdAt, sentAt: schema.waOutbox.sentAt, message: schema.waOutbox.message })
    .from(schema.waOutbox)
    .leftJoin(schema.users, eq(schema.users.id, schema.waOutbox.recipientUserId))
    .orderBy(desc(schema.waOutbox.id))
    .limit(limit);
}

// --- Webhook ---------------------------------------------------------------

function cryptoKey() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET belum diisi");
  return createHash("sha256").update(`webhook:${secret}`).digest();
}

export function encryptSecret(plain: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", cryptoKey(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64url")).join(".");
}

export function decryptSecret(blob: string) {
  const [iv, tag, enc] = blob.split(".").map((s) => Buffer.from(s, "base64url"));
  const d = createDecipheriv("aes-256-gcm", cryptoKey(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
}

/** Header `X-PMS-Signature: sha256=<hex>` atas body mentah. */
export function signPayload(secret: string, body: string) {
  return `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
}

export async function getWebhook(v: Viewer) {
  requirePermission(v, "settings", "view");
  const [w] = await db.select().from(schema.webhooks).limit(1);
  const deliveries = w ? await db.select().from(schema.webhookDeliveries).where(eq(schema.webhookDeliveries.webhookId, w.id)).orderBy(desc(schema.webhookDeliveries.createdAt)).limit(20) : [];
  return { webhook: w ? { id: w.id, url: w.url, events: w.events, isActive: w.isActive, updatedAt: w.updatedAt } : null, deliveries, events: WEBHOOK_EVENTS };
}

export async function saveWebhook(v: Viewer, input: { url: string; events: string[]; isActive: boolean }) {
  requirePermission(v, "settings", "update");
  if (input.isActive) assert(/^https?:\/\/\S+$/.test(input.url), "URL webhook tidak valid.");
  assert(input.events.every((e) => (WEBHOOK_EVENTS as readonly string[]).includes(e)), "Event webhook tidak dikenal.");
  return db.transaction(async (tx) => {
    const [w] = await tx.select().from(schema.webhooks).limit(1);
    let secret: string | null = null;
    if (w) {
      await tx.update(schema.webhooks).set({ ...input, updatedBy: v.id, updatedAt: new Date() }).where(eq(schema.webhooks.id, w.id));
    } else {
      secret = `whsec_${randomBytes(24).toString("base64url")}`;
      await tx.insert(schema.webhooks).values({ ...input, secretEnc: encryptSecret(secret), updatedBy: v.id });
    }
    await audit(tx, actorOf(v), { module: "Pengaturan", entity: "webhook", entityId: "webhook", action: w ? "update" : "create", oldValue: w ? { url: w.url, events: w.events, isActive: w.isActive } : null, newValue: input });
    return { secret };
  });
}

/** Tombol "Buat ulang" signing secret - ditampilkan sekali. */
export async function regenerateWebhookSecret(v: Viewer) {
  requirePermission(v, "settings", "update");
  const [w] = await db.select().from(schema.webhooks).limit(1);
  if (!w) throw new AppError("Simpan webhook dulu.");
  const secret = `whsec_${randomBytes(24).toString("base64url")}`;
  await db.transaction(async (tx) => {
    await tx.update(schema.webhooks).set({ secretEnc: encryptSecret(secret), updatedBy: v.id, updatedAt: new Date() }).where(eq(schema.webhooks.id, w.id));
    await audit(tx, actorOf(v), { module: "Pengaturan", entity: "webhook", entityId: "webhook", action: "update", newValue: { secret: "dibuat ulang" } });
  });
  return { secret };
}
