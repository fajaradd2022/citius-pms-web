import { boolean, index, integer, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { dataScope, language, level, orgType } from "./enums";

const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/** PRD §14 `organizations` - DSSP (customer) & Citius (vendor). */
export const organizations = pgTable("organizations", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: text().notNull(),
  shortName: text().notNull(),
  type: orgType().notNull(),
  createdAt: timestamps.createdAt,
});

/** PRD §5.1 & §14 `roles`. */
export const roles = pgTable("roles", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  /** Kunci stabil untuk role bawaan (`pic`, `approver`, `l1`…`l4`, `super_admin`); null untuk role custom. */
  systemKey: text().unique(),
  name: text().notNull(),
  description: text().notNull().default(""),
  orgType: orgType().notNull(),
  isSystem: boolean().notNull().default(false),
  isLocked: boolean().notNull().default(false),
  updatedBy: text(),
  ...timestamps,
});

/** PRD §14 `role_permissions` - matriks izin per menu/fitur. */
export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: integer()
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    featureKey: text().notNull(),
    canView: boolean().notNull().default(false),
    canCreate: boolean().notNull().default(false),
    canUpdate: boolean().notNull().default(false),
    canDelete: boolean().notNull().default(false),
    canApprove: boolean().notNull().default(false),
    canExport: boolean().notNull().default(false),
    dataScope: dataScope().notNull().default("all"),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.featureKey] })],
);

/**
 * Tabel `user` Better Auth diperluas dengan kolom PRD §14 `users`
 * (satu tabel user, tidak ada duplikasi data).
 */
export const users = pgTable(
  "users",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    /** Wajib di Better Auth; untuk login username dipakai alamat sintetis `<username>@pms.local`. */
    email: text().notNull().unique(),
    emailVerified: boolean().notNull().default(false),
    image: text(),
    username: text().unique(),
    displayUsername: text(),
    // --- kolom PMS ---
    orgId: integer()
      .notNull()
      .references(() => organizations.id),
    roleId: integer()
      .notNull()
      .references(() => roles.id),
    level: level(),
    /** Jabatan - dicatat di jejak persetujuan ruang lingkup CR (PRD §11.2 no. 4). */
    jobTitle: text().notNull().default(""),
    waNumber: text(),
    waVerifiedAt: timestamp({ withTimezone: true }),
    language: language().notNull().default("id"),
    isActive: boolean().notNull().default(true),
    ...timestamps,
  },
  (t) => [index().on(t.orgId), index().on(t.roleId)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: text().primaryKey(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    token: text().notNull().unique(),
    ipAddress: text(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [index().on(t.userId)],
);

export const accounts = pgTable(
  "accounts",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    ...timestamps,
  },
  (t) => [index().on(t.userId)],
);

export const verifications = pgTable("verifications", {
  id: text().primaryKey(),
  identifier: text().notNull(),
  value: text().notNull(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  ...timestamps,
});

/** PRD §14 `user_notification_prefs`. Baris tidak ada = aktif (default). */
export const userNotificationPrefs = pgTable(
  "user_notification_prefs",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    eventKey: text().notNull(),
    waEnabled: boolean().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.eventKey] })],
);

/** PRD §14 `user_table_prefs` - kolom tampil, jumlah baris, urutan per tabel. */
export const userTablePrefs = pgTable(
  "user_table_prefs",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tableKey: text().notNull(),
    visibleColumns: jsonb().$type<string[]>(),
    pageSize: integer(),
    sort: jsonb().$type<{ key: string; dir: "asc" | "desc" }>(),
  },
  (t) => [uniqueIndex().on(t.userId, t.tableKey)],
);
