import { sql } from "drizzle-orm";
import { boolean, date, index, integer, jsonb, numeric, pgTable, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import {
  attachmentOwner,
  classification,
  classificationStage,
  importStatus,
  priority,
  requestType,
  responseStatus,
  scopeDecision,
  scopeStatus,
  slaKind,
  ticketStatus,
  urgency,
} from "./enums";
import { organizations, users } from "./identity";

/** PRD §14 `modules` - master modul Intraweb + kata kunci deteksi (PRD §8.2 opsi B). */
export const modules = pgTable("modules", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: text().notNull().unique(),
  keywords: text().array().notNull().default(sql`'{}'::text[]`),
  isActive: boolean().notNull().default(true),
  position: integer().notNull().default(0),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** Penghitung nomor tiket `C-YYMM/NNNN` - tidak reset per bulan (PRD §7.7). */
export const counters = pgTable("counters", {
  key: text().primaryKey(),
  value: integer().notNull().default(0),
});

export const importBatches = pgTable("import_batches", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  orgId: integer().references(() => organizations.id),
  fileName: text().notNull(),
  fileUrl: text(),
  uploadedBy: text()
    .notNull()
    .references(() => users.id),
  totalRows: integer().notNull().default(0),
  successRows: integer().notNull().default(0),
  failedRows: integer().notNull().default(0),
  options: jsonb().$type<{ notifyGroup?: boolean; createCards?: boolean; audience?: "team" | "customer" }>(),
  status: importStatus().notNull().default("done"),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  cancelledAt: timestamp({ withTimezone: true }),
});

/** PRD §14 `tickets` + kolom tabel §7.7. */
export const tickets = pgTable(
  "tickets",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    number: text().notNull().unique(),
    orgId: integer()
      .notNull()
      .references(() => organizations.id),
    reporterId: text().references(() => users.id),
    /** Pelapor hasil import yang tidak cocok dengan user (PRD §7.8). */
    reporterName: text(),
    moduleId: integer()
      .notNull()
      .references(() => modules.id),
    reportedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    title: text().notNull(),
    description: text().notNull(),
    expectedResult: text().notNull().default(""),
    baselineRef: text(),
    responseStatus: responseStatus().notNull().default("PENDING"),
    respondedAt: timestamp({ withTimezone: true }),
    status: ticketStatus().notNull().default("NEW"),
    /** Status sebelum NEED_INFO - dipulihkan saat customer membalas (PRD §7.4). */
    statusBeforeInfo: ticketStatus(),
    followUpNote: text(),
    classification: classification(),
    classificationStage: classificationStage(),
    developerAnalysis: text(),
    typeSuggested: requestType(),
    priority: priority().notNull().default("NORMAL"),
    urgency: urgency().notNull().default("NORMAL"),
    currentLevel: text().notNull().default("L1"),
    assigneeId: text().references(() => users.id),
    slaPaused: boolean().notNull().default(false),
    /** Ditandai "Gangguan sisi DSSP" (PRD §7.2) - SLA berhenti. */
    customerSideIssue: boolean().notNull().default(false),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedBy: text().references(() => users.id),
    closedAt: timestamp({ withTimezone: true }),
    closeReason: text(),
    replacesTicketId: integer(),
    /**
     * Mandays & jadwal CR - ditentukan langsung developer (L3) setelah ruang lingkup disetujui, tanpa persetujuan
     * customer (PRD §11.1). Terkunci sejak Under Development (keputusan 07-12-2026). numeric(6,1) → string.
     */
    mandays: numeric({ precision: 6, scale: 1 }),
    scheduleStart: date({ mode: "string" }),
    scheduleEnd: date({ mode: "string" }),
    mandaysSetBy: text().references(() => users.id),
    mandaysSetAt: timestamp({ withTimezone: true }),
    deletedAt: timestamp({ withTimezone: true }),
    legacyNumber: text(),
    importBatchId: integer().references(() => importBatches.id),
  },
  (t) => [
    index().on(t.orgId, t.status),
    index().on(t.reporterId),
    index().on(t.assigneeId),
    uniqueIndex()
      .on(t.legacyNumber)
      .where(sql`${t.legacyNumber} is not null and ${t.deletedAt} is null`),
  ],
);

/** PRD §14 `ticket_fields` - field tambahan bebas (current_state, affected, steps…). */
export const ticketFields = pgTable(
  "ticket_fields",
  {
    ticketId: integer()
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    key: text().notNull(),
    value: text().notNull(),
  },
  (t) => [primaryKey({ columns: [t.ticketId, t.key] })],
);

/** Thread diskusi. `isInternal` = komentar internal tim (tidak pernah tampil ke customer). */
export const ticketMessages = pgTable(
  "ticket_messages",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    ticketId: integer()
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    /** null = pesan sistem (mis. perubahan status / catatan UAT otomatis). */
    authorId: text().references(() => users.id),
    body: text().notNull(),
    isInternal: boolean().notNull().default(false),
    kind: text().notNull().default("comment"),
    /** Kartu Ruang Lingkup di Diskusi (`kind = 'scope'`) - versi yang diajukan / diedit / diputuskan (PRD §11.1). */
    scopeId: integer().references(() => ticketScopes.id),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.ticketId, t.createdAt)],
);

/**
 * PRD §11.1, §14 `ticket_scopes` - ruang lingkup CR di dalam tiket (pengganti MoU). 1 baris per versi (v1, v2, …);
 * hanya satu versi aktif (`draft` / `submitted` / `approved`), versi lama `superseded` tetap bisa dilihat.
 * `lockedAt` = terkunci untuk DSSP sejak Under Development.
 */
export const ticketScopes = pgTable(
  "ticket_scopes",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    ticketId: integer()
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    version: integer().notNull(),
    inScope: text().array().notNull().default(sql`'{}'::text[]`),
    outOfScope: text().array().notNull().default(sql`'{}'::text[]`),
    baselineRef: text(),
    note: text(),
    status: scopeStatus().notNull().default("draft"),
    /** Catatan perubahan - wajib untuk edit versi yang sudah diajukan (PRD §11.1). */
    editNote: text(),
    submittedAt: timestamp({ withTimezone: true }),
    approvedAt: timestamp({ withTimezone: true }),
    approvedBy: text().references(() => users.id),
    lockedAt: timestamp({ withTimezone: true }),
    createdBy: text().references(() => users.id),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex().on(t.ticketId, t.version),
    // Satu versi aktif per tiket.
    uniqueIndex("ticket_scopes_active_uq")
      .on(t.ticketId)
      .where(sql`${t.status} <> 'superseded'`),
  ],
);

/** PRD §11.2 no. 4, §14 `scope_decisions` - jejak audit keputusan ruang lingkup (user, jabatan, waktu, IP, perangkat, versi). */
export const scopeDecisions = pgTable(
  "scope_decisions",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    scopeId: integer()
      .notNull()
      .references(() => ticketScopes.id, { onDelete: "cascade" }),
    ticketId: integer()
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    version: integer().notNull(),
    userId: text()
      .notNull()
      .references(() => users.id),
    userName: text().notNull(),
    userTitle: text().notNull(),
    decision: scopeDecision().notNull(),
    reason: text(),
    ip: text(),
    userAgent: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.ticketId, t.createdAt)],
);

/** User yang di-mention (`@Nama`) di pesan diskusi - dasar sorotan di thread & notifikasi `ticket_mention`. */
export const ticketMessageMentions = pgTable(
  "ticket_message_mentions",
  {
    messageId: integer()
      .notNull()
      .references(() => ticketMessages.id, { onDelete: "cascade" }),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.messageId, t.userId] }), index().on(t.userId)],
);

/** Timeline & audit status tiket (PRD §14 `ticket_events`). */
export const ticketEvents = pgTable(
  "ticket_events",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    ticketId: integer()
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    actorId: text().references(() => users.id),
    fromStatus: ticketStatus(),
    toStatus: ticketStatus(),
    note: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.ticketId, t.createdAt)],
);

/** Draft halaman Buat Tiket (PRD §8.5 no. 5 - kedaluwarsa 7 hari). */
export const ticketDrafts = pgTable("ticket_drafts", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  userId: text()
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  answers: jsonb().$type<Record<string, unknown>>().notNull(),
  step: text().notNull(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** PRD §14 `sla_timers`. */
export const slaTimers = pgTable(
  "sla_timers",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    ticketId: integer()
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    kind: slaKind().notNull(),
    startedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    dueAt: timestamp({ withTimezone: true }).notNull(),
    /** Target dalam menit kerja - disimpan agar perubahan Pengaturan tidak mengubah timer berjalan (PRD §11.7). */
    targetMinutes: integer().notNull(),
    pausedAt: timestamp({ withTimezone: true }),
    /** Total menit kerja selama dijeda. */
    pausedMinutes: integer().notNull().default(0),
    completedAt: timestamp({ withTimezone: true }),
    breachedAt: timestamp({ withTimezone: true }),
    /** Reminder yang sudah dikirim (mis. ["45m","h+3"]) agar tidak dobel. */
    remindersSent: text().array().notNull().default(sql`'{}'::text[]`),
  },
  (t) => [index().on(t.ticketId, t.kind), index().on(t.dueAt)],
);

/** PRD §14 `attachments`. */
export const attachments = pgTable(
  "attachments",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    ownerType: attachmentOwner().notNull(),
    ownerId: integer().notNull(),
    fileName: text().notNull(),
    fileUrl: text().notNull(),
    mime: text().notNull(),
    size: integer().notNull(),
    uploadedBy: text().references(() => users.id),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.ownerType, t.ownerId)],
);

/** Master hari libur (PRD §11.7 tab Jam Kerja). */
export const holidays = pgTable("holidays", {
  date: date({ mode: "string" }).primaryKey(),
  name: text().notNull(),
});
