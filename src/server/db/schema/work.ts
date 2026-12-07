import { sql } from "drizzle-orm";
import { boolean, date, index, integer, numeric, pgTable, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { boardSystemKey, creditKind, priority, releaseStatus } from "./enums";
import { organizations, users } from "./identity";
import { tickets } from "./tickets";

/** Mandays disimpan numeric(6,1) - boleh setengah hari (0,5 md). Dibaca sebagai string → `Number()`. */
const mandays = () => numeric({ precision: 6, scale: 1 });

// ---------------------------------------------------------------------------
// Kredit mandays (PRD §11.4)
// ---------------------------------------------------------------------------

export const creditPeriods = pgTable("credit_periods", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  orgId: integer()
    .notNull()
    .references(() => organizations.id),
  startDate: date({ mode: "string" }).notNull(),
  endDate: date({ mode: "string" }).notNull(),
  initialMandays: mandays().notNull(),
  carriedOver: mandays().notNull().default("0"),
  closedAt: timestamp({ withTimezone: true }),
});

export const creditLedger = pgTable(
  "credit_ledger",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    orgId: integer()
      .notNull()
      .references(() => organizations.id),
    periodId: integer().references(() => creditPeriods.id),
    kind: creditKind().notNull(),
    /** Positif untuk TOPUP/CARRY_OVER, negatif untuk CONSUME/EXPIRE; ALLOCATE/UNALLOCATE = besaran alokasi (tidak mengubah Tersedia). */
    mandays: mandays().notNull(),
    availableAfter: mandays().notNull(),
    /** Tiket CR yang dialokasikan / dipotong (PRD §11.4 - per tiket CR, tanpa MoU). */
    ticketId: integer().references(() => tickets.id),
    releaseId: integer(),
    reference: text(),
    note: text(),
    createdBy: text().references(() => users.id),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.orgId, t.createdAt)],
);

// ---------------------------------------------------------------------------
// Release Version (PRD §11.3)
// ---------------------------------------------------------------------------

export const releases = pgTable("releases", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  version: text().notNull().unique(),
  releaseDate: date({ mode: "string" }),
  summary: text().notNull().default(""),
  status: releaseStatus().notNull().default("draft"),
  createdBy: text().references(() => users.id),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp({ withTimezone: true }),
  publishedBy: text().references(() => users.id),
  pdfUrl: text(),
});

export const releaseItems = pgTable("release_items", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  releaseId: integer()
    .notNull()
    .references(() => releases.id, { onDelete: "cascade" }),
  /** PRD §11.3: 1 tiket hanya masuk ke 1 Release. */
  ticketId: integer()
    .notNull()
    .unique()
    .references(() => tickets.id),
  changeNote: text().notNull().default(""),
});

// ---------------------------------------------------------------------------
// Kanban (PRD §9)
// ---------------------------------------------------------------------------

export const boards = pgTable("boards", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: text().notNull(),
});

export const boardColumns = pgTable("board_columns", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  boardId: integer()
    .notNull()
    .references(() => boards.id, { onDelete: "cascade" }),
  name: text().notNull(),
  position: integer().notNull(),
  /** `todo` = kolom tujuan kartu baru / UAT gagal; `uat` & `done` terkunci (PRD §9.2). */
  systemKey: boardSystemKey(),
});

export const cards = pgTable(
  "cards",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    boardId: integer()
      .notNull()
      .references(() => boards.id),
    columnId: integer()
      .notNull()
      .references(() => boardColumns.id),
    ticketId: integer().references(() => tickets.id),
    title: text().notNull(),
    description: text().notNull().default(""),
    labels: text().array().notNull().default(sql`'{}'::text[]`),
    priority: priority().notNull().default("NORMAL"),
    dueDate: date({ mode: "string" }),
    mandays: mandays(),
    position: integer().notNull().default(0),
    /** Catatan UAT terakhir (wajib saat masuk Siap UAT, PRD §9.4). */
    uatNote: text(),
    /** CR Dihentikan - kartu terkunci di Done (PRD §9.2). */
    terminated: boolean().notNull().default(false),
    createdBy: text().references(() => users.id),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.columnId, t.position), index().on(t.ticketId)],
);

export const cardAssignees = pgTable(
  "card_assignees",
  {
    cardId: integer()
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    userId: text()
      .notNull()
      .references(() => users.id),
  },
  (t) => [primaryKey({ columns: [t.cardId, t.userId] })],
);

export const cardChecklistItems = pgTable("card_checklist_items", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  cardId: integer()
    .notNull()
    .references(() => cards.id, { onDelete: "cascade" }),
  text: text().notNull(),
  isDone: boolean().notNull().default(false),
  position: integer().notNull().default(0),
});

export const cardComments = pgTable("card_comments", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  cardId: integer()
    .notNull()
    .references(() => cards.id, { onDelete: "cascade" }),
  authorId: text()
    .notNull()
    .references(() => users.id),
  body: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
