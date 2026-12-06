import { boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { auditAction, language, outboxStatus } from "./enums";
import { organizations, users } from "./identity";

/** PRD §11.7 - isi halaman Pengaturan (key → nilai jsonb). */
export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
  updatedBy: text().references(() => users.id),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** PRD §11.8 - append-only. Tidak ada service yang meng-update/menghapus baris ini. */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    /** null = Sistem. */
    actorId: text().references(() => users.id),
    actorName: text().notNull(),
    actorRole: text(),
    module: text().notNull(),
    entity: text().notNull(),
    entityId: text(),
    action: auditAction().notNull(),
    oldValue: jsonb(),
    newValue: jsonb(),
    ip: text(),
    userAgent: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.createdAt), index().on(t.module, t.action)],
);

/** Notifikasi in-app (lonceng) - cadangan jika WA gagal (PRD §4.1 no. 12). */
export const notifications = pgTable(
  "notifications",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    event: text().notNull(),
    title: text().notNull(),
    body: text().notNull().default(""),
    /** Variabel template saat dikirim - judul & isi dirender ulang dalam bahasa pembaca (PRD §13.1). */
    vars: jsonb().$type<Record<string, string | number | null>>(),
    link: text(),
    readAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.userId, t.createdAt)],
);

/** PRD §10.1 - antrian pesan WA; dikirim worker dengan retry 3x. */
export const waOutbox = pgTable(
  "wa_outbox",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    event: text().notNull(),
    chatId: text().notNull(),
    recipientUserId: text().references(() => users.id),
    message: text().notNull(),
    status: outboxStatus().notNull().default("queued"),
    attempts: integer().notNull().default(0),
    lastError: text(),
    /** Kunci penggabungan "maks 1 per 15 menit" untuk balasan tiket (PRD §10.2 no. 4). */
    dedupeKey: text(),
    notBefore: timestamp({ withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    sentAt: timestamp({ withTimezone: true }),
  },
  (t) => [index().on(t.status, t.notBefore), index().on(t.dedupeKey)],
);

/** PRD §10.1 - template per event & bahasa. */
export const waTemplates = pgTable(
  "wa_templates",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    event: text().notNull(),
    lang: language().notNull(),
    name: text().notNull(),
    body: text().notNull(),
    isActive: boolean().notNull().default(true),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex().on(t.event, t.lang)],
);

/** PRD §11.7 tab API. Key mentah hanya ditampilkan sekali; yang disimpan hash SHA-256. */
export const apiKeys = pgTable("api_keys", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  orgId: integer()
    .notNull()
    .references(() => organizations.id),
  name: text().notNull(),
  description: text().notNull().default(""),
  prefix: text().notNull(),
  keyHash: text().notNull().unique(),
  scopes: text().array().notNull(),
  expiresAt: timestamp({ withTimezone: true }),
  lastUsedAt: timestamp({ withTimezone: true }),
  revokedAt: timestamp({ withTimezone: true }),
  createdBy: text().references(() => users.id),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const webhooks = pgTable("webhooks", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  url: text().notNull(),
  events: text().array().notNull(),
  /**
   * Signing secret HMAC. HMAC butuh nilai asli, jadi tidak bisa di-hash satu arah:
   * disimpan terenkripsi AES-256-GCM (kunci dari BETTER_AUTH_SECRET) dan hanya ditampilkan sekali.
   */
  secretEnc: text().notNull(),
  isActive: boolean().notNull().default(false),
  updatedBy: text().references(() => users.id),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const webhookDeliveries = pgTable("webhook_deliveries", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  webhookId: integer()
    .notNull()
    .references(() => webhooks.id, { onDelete: "cascade" }),
  event: text().notNull(),
  payload: jsonb().notNull(),
  status: outboxStatus().notNull().default("queued"),
  attempts: integer().notNull().default(0),
  responseCode: integer(),
  lastError: text(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  sentAt: timestamp({ withTimezone: true }),
});
