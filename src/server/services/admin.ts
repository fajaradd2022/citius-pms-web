import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { and, asc, desc, eq, gte, ilike, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { db, schema, type Tx, outer } from "@/server/db";
import { audit } from "@/server/audit";
import { actorOf, requirePermission, type Viewer } from "@/server/access";
import { AppError, ForbiddenError, NotFoundError, assert } from "@/server/errors";
import { NOTIFY_EVENTS, type NotifyEvent } from "@/server/notify-templates";
import { defaultMatrix, FEATURE_KEYS, sanitizeRow, SYSTEM_ROLE_KEYS, type FeatureKey, type PermissionRow, type SystemRoleKey } from "@/lib/rbac";

// ---------------------------------------------------------------------------
// User (Master Data → User)
// ---------------------------------------------------------------------------

export const waNumberSchema = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s-]/g, "").replace(/^\+/, "").replace(/^0/, "62"))
  .refine((s) => /^62\d{8,13}$/.test(s), "Nomor WA harus format 62xxx (8–13 digit setelah 62).");

export const userInput = z.object({
  name: z.string().trim().min(2).max(100),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._]{3,32}$/, "Username 3–32 karakter: huruf kecil, angka, titik, garis bawah."),
  orgId: z.number().int(),
  roleId: z.number().int(),
  level: z.enum(["L1", "L2", "L3", "L4"]).nullable().default(null),
  jobTitle: z.string().trim().max(100).default(""),
  waNumber: waNumberSchema.nullable().default(null),
  language: z.enum(["id", "en"]).default("id"),
});

/** Buat akun (PRD §11.6: akun dibuat Super Admin / L1). Password awal di-hash Better Auth (scrypt). */
export async function createUser(v: Viewer, raw: z.input<typeof userInput> & { password: string }, tx?: Tx) {
  requirePermission(v, "md_users", "create");
  const input = userInput.parse(raw);
  assert(raw.password.length >= 8, "Password minimal 8 karakter.");
  const run = async (tx: Tx) => {
    await assertRoleMatchesOrg(tx, input.roleId, input.orgId);
    const [dup] = await tx.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.username, input.username));
    if (dup) throw new AppError(`Username ${input.username} sudah dipakai.`, 409);
    const id = randomUUID();
    await tx.insert(schema.users).values({ id, email: `${input.username}@pms.local`, displayUsername: input.username, ...input });
    await tx.insert(schema.accounts).values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: await hashPassword(raw.password) });
    await audit(tx, actorOf(v), { module: "Master Data", entity: "user", entityId: input.username, action: "create", newValue: { ...input } });
    return id;
  };
  return tx ? run(tx) : db.transaction(run);
}

async function assertRoleMatchesOrg(tx: Tx, roleId: number, orgId: number) {
  const [r] = await tx.select({ orgType: schema.roles.orgType }).from(schema.roles).where(eq(schema.roles.id, roleId));
  const [o] = await tx.select({ type: schema.organizations.type }).from(schema.organizations).where(eq(schema.organizations.id, orgId));
  if (!r || !o) throw new AppError("Role / organisasi tidak ditemukan.");
  if (r.orgType !== o.type) throw new AppError("Role tidak sesuai dengan pihak (Tim Citius / Customer).");
}

export async function listUsers(v: Viewer, q?: string) {
  requirePermission(v, "md_users", "view");
  const where = q && q.trim().length >= 3 ? or(ilike(schema.users.name, `%${q}%`), ilike(schema.users.username, `%${q}%`), ilike(schema.users.waNumber, `%${q}%`)) : undefined;
  return db
    .select({
      id: schema.users.id,
      name: schema.users.name,
      username: schema.users.username,
      jobTitle: schema.users.jobTitle,
      orgId: schema.users.orgId,
      orgName: schema.organizations.shortName,
      orgType: schema.organizations.type,
      roleId: schema.users.roleId,
      roleName: schema.roles.name,
      level: schema.users.level,
      waNumber: schema.users.waNumber,
      waVerifiedAt: schema.users.waVerifiedAt,
      language: schema.users.language,
      isActive: schema.users.isActive,
      lastActiveAt: sql<Date | null>`(select max(s.updated_at) from ${schema.sessions} s where s.user_id = ${outer("users")})`,
    })
    .from(schema.users)
    .innerJoin(schema.organizations, eq(schema.organizations.id, schema.users.orgId))
    .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
    .where(where)
    .orderBy(asc(schema.organizations.type), asc(schema.users.name));
}

export async function updateUser(v: Viewer, userId: string, patch: Partial<z.input<typeof userInput>> & { isActive?: boolean }) {
  requirePermission(v, "md_users", "update");
  const parsed = userInput.partial().parse(patch);
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(schema.users).where(eq(schema.users.id, userId));
    if (!before) throw new NotFoundError("User tidak ditemukan.");
    if (parsed.roleId || parsed.orgId) await assertRoleMatchesOrg(tx, parsed.roleId ?? before.roleId, parsed.orgId ?? before.orgId);
    if (userId === v.id && patch.isActive === false) throw new AppError("Tidak bisa menonaktifkan akun sendiri.");
    const set = { ...parsed, ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}), ...(parsed.waNumber !== undefined && parsed.waNumber !== before.waNumber ? { waVerifiedAt: null } : {}) };
    await tx.update(schema.users).set(set).where(eq(schema.users.id, userId));
    // Nonaktif → semua sesi dicabut (karyawan resign / HP hilang).
    if (patch.isActive === false) await tx.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
    await audit(tx, actorOf(v), { module: "Master Data", entity: "user", entityId: before.username, action: "update", oldValue: pick(before, Object.keys(set)), newValue: set });
  });
}

export async function resetPassword(v: Viewer, userId: string, newPassword: string) {
  requirePermission(v, "md_users", "update");
  assert(newPassword.length >= 8, "Password minimal 8 karakter.");
  await db.transaction(async (tx) => {
    const [u] = await tx.select({ username: schema.users.username }).from(schema.users).where(eq(schema.users.id, userId));
    if (!u) throw new NotFoundError();
    await tx.update(schema.accounts).set({ password: await hashPassword(newPassword) }).where(and(eq(schema.accounts.userId, userId), eq(schema.accounts.providerId, "credential")));
    await tx.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
    await audit(tx, actorOf(v), { module: "Master Data", entity: "user", entityId: u.username, action: "update", newValue: { password: "direset", sessions: "dicabut" } });
  });
}

/** Cabut sesi per user / perangkat (PRD §11.6). */
export async function revokeUserSessions(v: Viewer, userId: string, sessionId?: string) {
  if (userId !== v.id) requirePermission(v, "md_users", "update");
  await db.transaction(async (tx) => {
    await tx.delete(schema.sessions).where(and(eq(schema.sessions.userId, userId), sessionId ? eq(schema.sessions.id, sessionId) : undefined));
    await audit(tx, actorOf(v), { module: "Auth", entity: "session", entityId: sessionId ?? userId, action: "delete", newValue: { revoked: sessionId ? "1 sesi" : "semua sesi" } });
  });
}

// ---------------------------------------------------------------------------
// Role & Hak Akses (PRD §5.1)
// ---------------------------------------------------------------------------

export async function listRoles(v: Viewer) {
  requirePermission(v, "roles", "view");
  const roles = await db
    .select({ role: schema.roles, users: sql<number>`(select count(*)::int from ${schema.users} u where u.role_id = ${outer("roles")})` })
    .from(schema.roles)
    .orderBy(asc(schema.roles.orgType), asc(schema.roles.id));
  const perms = await db.select().from(schema.rolePermissions);
  return roles.map(({ role, users }) => {
    const matrix = matrixFromRows(perms.filter((p) => p.roleId === role.id), role.orgType, role.isLocked);
    let granted = 0;
    let total = 0;
    for (const f of FEATURE_KEYS) for (const p of ["view", "create", "update", "delete", "approve", "export"] as const) if (sanitizeRow(f, { view: true, create: true, update: true, delete: true, approve: true, export: true, scope: "all" }, role.orgType)[p]) { total++; if (matrix[f][p]) granted++; }
    return { ...role, users, matrix, granted, total };
  });
}

function matrixFromRows(rows: (typeof schema.rolePermissions.$inferSelect)[], orgType: "customer" | "vendor", locked: boolean) {
  const out = {} as Record<FeatureKey, PermissionRow>;
  for (const f of FEATURE_KEYS) {
    if (locked) {
      out[f] = defaultMatrix("super_admin")[f];
      continue;
    }
    const r = rows.find((x) => x.featureKey === f);
    out[f] = sanitizeRow(f, r ? { view: r.canView, create: r.canCreate, update: r.canUpdate, delete: r.canDelete, approve: r.canApprove, export: r.canExport, scope: r.dataScope } : { view: false, create: false, update: false, delete: false, approve: false, export: false, scope: "all" }, orgType);
  }
  return out;
}

async function writeMatrix(tx: Tx, roleId: number, orgType: "customer" | "vendor", matrix: Partial<Record<FeatureKey, PermissionRow>>) {
  await tx.delete(schema.rolePermissions).where(eq(schema.rolePermissions.roleId, roleId));
  const rows = FEATURE_KEYS.map((f) => {
    const r = sanitizeRow(f, matrix[f] ?? { view: false, create: false, update: false, delete: false, approve: false, export: false, scope: "all" }, orgType);
    return { roleId, featureKey: f, canView: r.view, canCreate: r.create, canUpdate: r.update, canDelete: r.delete, canApprove: r.approve, canExport: r.export, dataScope: r.scope };
  });
  await tx.insert(schema.rolePermissions).values(rows);
}

async function loadRole(tx: Tx, id: number) {
  const [r] = await tx.select().from(schema.roles).where(eq(schema.roles.id, id));
  if (!r) throw new NotFoundError("Role tidak ditemukan.");
  return r;
}

export async function createRole(v: Viewer, input: { name: string; description?: string; orgType: "customer" | "vendor"; copyFromRoleId?: number }) {
  requirePermission(v, "roles", "create");
  assert(input.name.trim().length >= 3, "Nama role minimal 3 karakter.");
  return db.transaction(async (tx) => {
    const [r] = await tx.insert(schema.roles).values({ name: input.name.trim(), description: input.description ?? "", orgType: input.orgType, updatedBy: v.id }).returning();
    let matrix: Partial<Record<FeatureKey, PermissionRow>> = {};
    if (input.copyFromRoleId) {
      const src = await loadRole(tx, input.copyFromRoleId);
      matrix = matrixFromRows(await tx.select().from(schema.rolePermissions).where(eq(schema.rolePermissions.roleId, src.id)), src.orgType, src.isLocked);
    }
    await writeMatrix(tx, r.id, r.orgType, matrix);
    await audit(tx, actorOf(v), { module: "Role & Hak Akses", entity: "role", entityId: r.name, action: "create", newValue: { name: r.name, orgType: r.orgType, copyFrom: input.copyFromRoleId ?? null } });
    return r;
  });
}

/** Simpan matriks izin; tercatat role, menu, izin lama → baru (PRD §5.1 "Berlaku"). */
export async function updateRolePermissions(v: Viewer, roleId: number, matrix: Partial<Record<FeatureKey, PermissionRow>>) {
  requirePermission(v, "roles", "update");
  return db.transaction(async (tx) => {
    const role = await loadRole(tx, roleId);
    if (role.isLocked) throw new ForbiddenError("Role Super Admin terkunci (selalu semua izin).");
    const before = matrixFromRows(await tx.select().from(schema.rolePermissions).where(eq(schema.rolePermissions.roleId, roleId)), role.orgType, false);
    await writeMatrix(tx, roleId, role.orgType, { ...before, ...matrix });
    const after = matrixFromRows(await tx.select().from(schema.rolePermissions).where(eq(schema.rolePermissions.roleId, roleId)), role.orgType, false);
    const changed = FEATURE_KEYS.filter((f) => JSON.stringify(before[f]) !== JSON.stringify(after[f]));
    await tx.update(schema.roles).set({ updatedBy: v.id, updatedAt: new Date() }).where(eq(schema.roles.id, roleId));
    for (const f of changed) {
      await audit(tx, actorOf(v), { module: "Role & Hak Akses", entity: `role.${f}`, entityId: role.name, action: "update", oldValue: before[f], newValue: after[f] });
    }
    return { changed: changed.length };
  });
}

export async function updateRoleInfo(v: Viewer, roleId: number, patch: { name?: string; description?: string }) {
  requirePermission(v, "roles", "update");
  await db.transaction(async (tx) => {
    const role = await loadRole(tx, roleId);
    if (role.isLocked) throw new ForbiddenError("Role Super Admin terkunci.");
    await tx.update(schema.roles).set({ ...patch, updatedBy: v.id }).where(eq(schema.roles.id, roleId));
    await audit(tx, actorOf(v), { module: "Role & Hak Akses", entity: "role", entityId: role.name, action: "update", oldValue: { name: role.name, description: role.description }, newValue: patch });
  });
}

export async function duplicateRole(v: Viewer, roleId: number) {
  const src = await loadRole(db, roleId);
  return createRole(v, { name: `${src.name} (salinan)`, description: src.description, orgType: src.orgType, copyFromRoleId: roleId });
}

export async function resetRoleToDefault(v: Viewer, roleId: number) {
  requirePermission(v, "roles", "update");
  return db.transaction(async (tx) => {
    const role = await loadRole(tx, roleId);
    if (!role.isSystem || !role.systemKey) throw new AppError("Reset ke default hanya untuk role bawaan.");
    if (role.isLocked) throw new ForbiddenError("Role Super Admin terkunci.");
    await writeMatrix(tx, roleId, role.orgType, defaultMatrix(role.systemKey as SystemRoleKey));
    await audit(tx, actorOf(v), { module: "Role & Hak Akses", entity: "role", entityId: role.name, action: "update", newValue: { reset: "default" } });
  });
}

export async function deleteRole(v: Viewer, roleId: number) {
  requirePermission(v, "roles", "delete");
  return db.transaction(async (tx) => {
    const role = await loadRole(tx, roleId);
    if (role.isSystem) throw new AppError("Role bawaan tidak bisa dihapus.", 409);
    const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(schema.users).where(eq(schema.users.roleId, roleId));
    if (n > 0) throw new AppError(`Role masih dipakai ${n} user.`, 409);
    await tx.delete(schema.roles).where(eq(schema.roles.id, roleId));
    await audit(tx, actorOf(v), { module: "Role & Hak Akses", entity: "role", entityId: role.name, action: "delete" });
  });
}

/** Seed / pemulihan: tulis role bawaan + matriks default bila belum ada. */
export async function ensureSystemRoles(tx: Tx) {
  const META: Record<SystemRoleKey, { name: string; description: string; orgType: "customer" | "vendor" }> = {
    pic: { name: "PIC DSSP", description: "Pelapor: buat tiket, UAT, setujui ruang lingkup CR tiketnya", orgType: "customer" },
    approver: { name: "Approver DSSP", description: "Semua hak PIC + setujui ruang lingkup CR organisasi, lihat kredit & laporan bulanan", orgType: "customer" },
    l1: { name: "L1 – Operation", description: "Terima tiket, prioritas, klasifikasi awal, jawab pertanyaan", orgType: "vendor" },
    l2: { name: "L2 – Project Supervisor", description: "Analisis vs Baseline, Bug/CR, ruang lingkup CR, board, release", orgType: "vendor" },
    l3: { name: "L3 – Developer", description: "Kerjakan kartu, mandays & jadwal CR", orgType: "vendor" },
    l4: { name: "L4 – Management", description: "Putuskan sengketa, lihat semua dashboard", orgType: "vendor" },
    super_admin: { name: "Super Admin", description: "Semua izin (terkunci)", orgType: "vendor" },
  };
  const ids = {} as Record<SystemRoleKey, number>;
  for (const key of SYSTEM_ROLE_KEYS) {
    const [existing] = await tx.select().from(schema.roles).where(eq(schema.roles.systemKey, key));
    if (existing) {
      ids[key] = existing.id;
      continue;
    }
    const m = META[key];
    const [r] = await tx.insert(schema.roles).values({ systemKey: key, name: m.name, description: m.description, orgType: m.orgType, isSystem: true, isLocked: key === "super_admin" }).returning();
    await writeMatrix(tx, r.id, r.orgType, defaultMatrix(key));
    ids[key] = r.id;
  }
  return ids;
}

// ---------------------------------------------------------------------------
// Modul & kata kunci, template WA, hari libur
// ---------------------------------------------------------------------------

export async function listModules(v: Viewer) {
  requirePermission(v, "md_modules", "view");
  return db
    .select({ module: schema.modules, tickets: sql<number>`(select count(*)::int from ${schema.tickets} t where t.module_id = ${outer("modules")})` })
    .from(schema.modules)
    .orderBy(asc(schema.modules.position), asc(schema.modules.name));
}

/** Modul aktif untuk chips halaman Buat Tiket - tidak butuh izin admin. */
export async function activeModules() {
  return db.select({ id: schema.modules.id, name: schema.modules.name }).from(schema.modules).where(eq(schema.modules.isActive, true)).orderBy(asc(schema.modules.position), asc(schema.modules.name));
}

const cleanKeywords = (k: string[]) => [...new Set(k.map((x) => x.trim().toLowerCase()).filter(Boolean))];

export async function saveModule(v: Viewer, input: { id?: number; name: string; keywords: string[]; isActive?: boolean }) {
  requirePermission(v, "md_modules", input.id ? "update" : "create");
  assert(input.name.trim().length >= 2, "Nama modul minimal 2 karakter.");
  return db.transaction(async (tx) => {
    const values = { name: input.name.trim(), keywords: cleanKeywords(input.keywords), isActive: input.isActive ?? true };
    const [dup] = await tx.select({ id: schema.modules.id }).from(schema.modules).where(and(sql`lower(${schema.modules.name}) = lower(${values.name})`, input.id ? ne(schema.modules.id, input.id) : undefined));
    if (dup) throw new AppError(`Modul ${values.name} sudah ada.`, 409);
    if (input.id) {
      const [before] = await tx.select().from(schema.modules).where(eq(schema.modules.id, input.id));
      if (!before) throw new NotFoundError();
      await tx.update(schema.modules).set(values).where(eq(schema.modules.id, input.id));
      await audit(tx, actorOf(v), { module: "Master Data", entity: "module", entityId: values.name, action: "update", oldValue: { name: before.name, keywords: before.keywords, isActive: before.isActive }, newValue: values });
      return input.id;
    }
    const [{ max }] = await tx.select({ max: sql<number>`coalesce(max(${schema.modules.position}), 0)` }).from(schema.modules);
    const [m] = await tx.insert(schema.modules).values({ ...values, position: Number(max) + 1 }).returning();
    await audit(tx, actorOf(v), { module: "Master Data", entity: "module", entityId: values.name, action: "create", newValue: values });
    return m.id;
  });
}

export async function deleteModule(v: Viewer, id: number) {
  requirePermission(v, "md_modules", "delete");
  await db.transaction(async (tx) => {
    const [m] = await tx.select().from(schema.modules).where(eq(schema.modules.id, id));
    if (!m) throw new NotFoundError();
    const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(schema.tickets).where(eq(schema.tickets.moduleId, id));
    // Modul yang sudah dipakai tiket hanya dinonaktifkan agar riwayat tetap utuh.
    if (n > 0) await tx.update(schema.modules).set({ isActive: false }).where(eq(schema.modules.id, id));
    else await tx.delete(schema.modules).where(eq(schema.modules.id, id));
    await audit(tx, actorOf(v), { module: "Master Data", entity: "module", entityId: m.name, action: n > 0 ? "update" : "delete", oldValue: { isActive: m.isActive }, newValue: n > 0 ? { isActive: false } : null });
  });
}

export async function listTemplates(v: Viewer) {
  requirePermission(v, "md_modules", "view");
  const rows = await db.select().from(schema.waTemplates).orderBy(asc(schema.waTemplates.event), asc(schema.waTemplates.lang));
  return (Object.keys(NOTIFY_EVENTS) as NotifyEvent[]).map((event) => ({
    event,
    name: NOTIFY_EVENTS[event].name,
    id: rows.find((r) => r.event === event && r.lang === "id") ?? null,
    en: rows.find((r) => r.event === event && r.lang === "en") ?? null,
  }));
}

export async function saveTemplate(v: Viewer, input: { event: NotifyEvent; lang: "id" | "en"; body: string; isActive: boolean }) {
  requirePermission(v, "md_modules", "update");
  assert(input.event in NOTIFY_EVENTS, "Event tidak dikenal.");
  assert(input.body.trim().length >= 10, "Isi template minimal 10 karakter.");
  await db.transaction(async (tx) => {
    const [before] = await tx.select().from(schema.waTemplates).where(and(eq(schema.waTemplates.event, input.event), eq(schema.waTemplates.lang, input.lang)));
    await tx
      .insert(schema.waTemplates)
      .values({ event: input.event, lang: input.lang, name: NOTIFY_EVENTS[input.event].name, body: input.body, isActive: input.isActive })
      .onConflictDoUpdate({ target: [schema.waTemplates.event, schema.waTemplates.lang], set: { body: input.body, isActive: input.isActive, updatedAt: new Date() } });
    await audit(tx, actorOf(v), { module: "Master Data", entity: "wa_template", entityId: `${input.event}.${input.lang}`, action: "update", oldValue: before ? { body: before.body, isActive: before.isActive } : null, newValue: { body: input.body, isActive: input.isActive } });
  });
}

export async function listHolidays(year?: number) {
  return db
    .select()
    .from(schema.holidays)
    .where(year ? and(gte(schema.holidays.date, `${year}-01-01`), lte(schema.holidays.date, `${year}-12-31`)) : undefined)
    .orderBy(asc(schema.holidays.date));
}

export async function saveHoliday(v: Viewer, input: { date: string; name: string }) {
  requirePermission(v, "settings", "update");
  assert(/^\d{4}-\d{2}-\d{2}$/.test(input.date), "Format tanggal YYYY-MM-DD.");
  assert(input.name.trim().length >= 3, "Nama hari libur minimal 3 karakter.");
  await db.transaction(async (tx) => {
    const [before] = await tx.select().from(schema.holidays).where(eq(schema.holidays.date, input.date));
    await tx.insert(schema.holidays).values({ date: input.date, name: input.name.trim() }).onConflictDoUpdate({ target: schema.holidays.date, set: { name: input.name.trim() } });
    await audit(tx, actorOf(v), { module: "Pengaturan", entity: "holiday", entityId: input.date, action: before ? "update" : "create", oldValue: before ? { date: before.date, name: before.name } : null, newValue: { date: input.date, name: input.name.trim() } });
  });
}

export async function deleteHoliday(v: Viewer, date: string) {
  requirePermission(v, "settings", "update");
  await db.transaction(async (tx) => {
    const [before] = await tx.delete(schema.holidays).where(eq(schema.holidays.date, date)).returning();
    // Hapus: "sebelum" = data hari libur yang dihapus, "sesudah" = tidak ada (PRD §11.8).
    await audit(tx, actorOf(v), { module: "Pengaturan", entity: "holiday", entityId: date, action: "delete", oldValue: before ? { date: before.date, name: before.name } : null, newValue: null });
  });
}

// ---------------------------------------------------------------------------
// Audit Log (PRD §11.8) - hanya baca
// ---------------------------------------------------------------------------

export type AuditQuery = { q?: string; module?: string; action?: string; actorId?: string; from?: string; to?: string; page?: number; size?: number; all?: boolean };

export async function listAuditLogs(v: Viewer, query: AuditQuery = {}) {
  requirePermission(v, "audit_log", "view");
  const conds: SQL[] = [];
  if (query.module) conds.push(eq(schema.auditLogs.module, query.module));
  if (query.action) conds.push(sql`${schema.auditLogs.action}::text = ${query.action}`);
  if (query.actorId) conds.push(query.actorId === "system" ? sql`${schema.auditLogs.actorId} is null` : eq(schema.auditLogs.actorId, query.actorId));
  if (query.from) conds.push(gte(schema.auditLogs.createdAt, new Date(`${query.from}T00:00:00+07:00`)));
  if (query.to) conds.push(lte(schema.auditLogs.createdAt, new Date(`${query.to}T23:59:59+07:00`)));
  if (query.q && query.q.trim().length >= 3) {
    const like = `%${query.q.trim()}%`;
    conds.push(or(ilike(schema.auditLogs.actorName, like), ilike(schema.auditLogs.entityId, like), ilike(schema.auditLogs.entity, like), sql`${schema.auditLogs.oldValue}::text ilike ${like}`, sql`${schema.auditLogs.newValue}::text ilike ${like}`)!);
  }
  const where = conds.length ? and(...conds) : undefined;
  const size = Math.min(query.size ?? 20, 100);
  const page = Math.max(query.page ?? 1, 1);
  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(schema.auditLogs).where(where);
  const base = db.select().from(schema.auditLogs).where(where).orderBy(desc(schema.auditLogs.createdAt), desc(schema.auditLogs.id));
  const rows = query.all ? await base.limit(10000) : await base.limit(size).offset((page - 1) * size);
  const modules = (await db.selectDistinct({ m: schema.auditLogs.module }).from(schema.auditLogs).orderBy(asc(schema.auditLogs.module))).map((r) => r.m);
  return { rows, total, page, size, pageCount: Math.max(1, Math.ceil(total / size)), modules };
}

/** Anggota tim aktif (pilihan assignee kartu / penanggung jawab tiket). */
export async function teamMembers(v: Viewer) {
  if (v.orgType !== "vendor") throw new ForbiddenError();
  return db
    .select({ id: schema.users.id, name: schema.users.name, level: schema.users.level, jobTitle: schema.users.jobTitle })
    .from(schema.users)
    .innerJoin(schema.organizations, eq(schema.organizations.id, schema.users.orgId))
    .where(and(eq(schema.organizations.type, "vendor"), eq(schema.users.isActive, true)))
    .orderBy(asc(schema.users.level), asc(schema.users.name));
}

export async function organizationsList() {
  return db.select().from(schema.organizations).orderBy(asc(schema.organizations.id));
}

export async function rolesForSelect() {
  return db.select({ id: schema.roles.id, name: schema.roles.name, orgType: schema.roles.orgType }).from(schema.roles).orderBy(asc(schema.roles.id));
}

function pick<T extends object>(o: T, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, (o as Record<string, unknown>)[k]]));
}
