import { eq } from "drizzle-orm";
import { db, schema, type Tx } from "@/server/db";
import type { Actor } from "@/server/audit";
import { ForbiddenError } from "@/server/errors";
import {
  FEATURE_KEYS,
  FEATURES,
  fullRow,
  sanitizeRow,
  type DataScope,
  type FeatureKey,
  type Permission,
  type PermissionMatrix,
  type PermissionRow,
  type SystemRoleKey,
} from "@/lib/rbac";

/**
 * Pengguna yang sedang bertindak + matriks izinnya (PRD §5.1).
 * Dibangun dari sesi (DAL), dan juga dipakai service/worker tanpa ketergantungan ke Next.js.
 */
export type Viewer = {
  id: string;
  name: string;
  username: string | null;
  jobTitle: string;
  orgId: number;
  orgName: string;
  orgType: "customer" | "vendor";
  roleId: number;
  roleKey: SystemRoleKey | null;
  roleName: string;
  level: "L1" | "L2" | "L3" | "L4" | null;
  language: "id" | "en";
  waNumber: string | null;
  isSuperAdmin: boolean;
  perms: Record<FeatureKey, PermissionRow>;
  ip?: string | null;
  userAgent?: string | null;
};

export async function loadRoleMatrix(roleId: number, orgType: "customer" | "vendor", locked: boolean, tx: Tx = db) {
  const rows = await tx.select().from(schema.rolePermissions).where(eq(schema.rolePermissions.roleId, roleId));
  const byKey = new Map(rows.map((r) => [r.featureKey, r]));
  const out = {} as Record<FeatureKey, PermissionRow>;
  for (const f of FEATURE_KEYS) {
    if (locked) {
      out[f] = fullRow(f);
      continue;
    }
    const r = byKey.get(f);
    const row: PermissionRow = r
      ? { view: r.canView, create: r.canCreate, update: r.canUpdate, delete: r.canDelete, approve: r.canApprove, export: r.canExport, scope: r.dataScope }
      : { view: false, create: false, update: false, delete: false, approve: false, export: false, scope: "all" };
    out[f] = sanitizeRow(f, row, orgType);
  }
  return out;
}

export async function loadViewer(userId: string, tx: Tx = db): Promise<Viewer | null> {
  const [u] = await tx
    .select({
      id: schema.users.id,
      name: schema.users.name,
      username: schema.users.username,
      jobTitle: schema.users.jobTitle,
      orgId: schema.users.orgId,
      orgName: schema.organizations.name,
      orgType: schema.organizations.type,
      roleId: schema.users.roleId,
      roleKey: schema.roles.systemKey,
      roleName: schema.roles.name,
      roleLocked: schema.roles.isLocked,
      level: schema.users.level,
      language: schema.users.language,
      waNumber: schema.users.waNumber,
      isActive: schema.users.isActive,
    })
    .from(schema.users)
    .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
    .innerJoin(schema.organizations, eq(schema.organizations.id, schema.users.orgId))
    .where(eq(schema.users.id, userId));
  if (!u || !u.isActive) return null;
  const perms = await loadRoleMatrix(u.roleId, u.orgType, u.roleLocked, tx);
  return {
    id: u.id,
    name: u.name,
    username: u.username,
    jobTitle: u.jobTitle,
    orgId: u.orgId,
    orgName: u.orgName,
    orgType: u.orgType,
    roleId: u.roleId,
    roleKey: (u.roleKey as SystemRoleKey | null) ?? null,
    roleName: u.roleName,
    level: u.level,
    language: u.language,
    waNumber: u.waNumber,
    isSuperAdmin: u.roleLocked,
    perms,
  };
}

export function can(v: Viewer, feature: FeatureKey, perm: Permission): boolean {
  if (!FEATURES[feature].applicable.includes(perm)) return false;
  return v.perms[feature]?.[perm] === true;
}

export function scopeOf(v: Viewer, feature: FeatureKey): DataScope {
  return v.perms[feature]?.scope ?? "own";
}

/** Penegakan izin di server (PRD §5.1 "Izin dicek di server"). */
export function requirePermission(v: Viewer, feature: FeatureKey, perm: Permission, message?: string) {
  if (!can(v, feature, perm)) throw new ForbiddenError(message);
}

export const isCustomer = (v: Viewer) => v.orgType === "customer";
export const isTeam = (v: Viewer) => v.orgType === "vendor";

export function actorOf(v: Viewer): Actor {
  return { userId: v.id, name: v.name, roleName: v.roleName, ip: v.ip ?? null, userAgent: v.userAgent ?? null };
}

/** Ringkasan menu yang boleh tampil (izin Lihat) - dikirim ke client untuk sidebar / bottom nav / menu ⋮. */
export function visibleFeatures(v: Viewer): FeatureKey[] {
  return FEATURE_KEYS.filter((f) => can(v, f, "view"));
}

export type { PermissionMatrix };
