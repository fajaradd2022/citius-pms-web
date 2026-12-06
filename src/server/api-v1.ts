import "server-only";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db, schema } from "@/server/db";
import { loadViewer, type Viewer } from "@/server/access";
import { AppError, ForbiddenError, UnauthorizedError } from "@/server/errors";
import { getSetting } from "@/server/settings";
import { authenticateApiKey, type ApiScope } from "@/server/services/integrations";
import { fullRow, emptyRow, FEATURE_KEYS, type FeatureKey, type PermissionRow } from "@/lib/rbac";

/**
 * API publik v1 (PRD §11.7 tab API): Bearer API key, scope per key, data hanya organisasi pemilik key,
 * batas permintaan per menit per key.
 */
const hits = new Map<number, number[]>();

async function rateLimit(keyId: number) {
  const limit = (await getSetting("api")).rateLimitPerMinute;
  const now = Date.now();
  const recent = (hits.get(keyId) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= limit) throw new AppError(`Batas ${limit} permintaan per menit terlampaui.`, 429, "rate_limited");
  recent.push(now);
  hits.set(keyId, recent);
}

export type ApiContext = { keyId: number; orgId: number; scopes: string[]; viewer: Viewer };

export async function authApi(req: Request, scope: ApiScope): Promise<ApiContext> {
  const key = await authenticateApiKey(req.headers.get("authorization"));
  if (!key) throw new UnauthorizedError("API key tidak valid, dicabut, atau kedaluwarsa.");
  if (!key.scopes.includes(scope)) throw new ForbiddenError(`API key tidak punya akses ${scope}.`);
  await rateLimit(key.id);
  const [org] = await db.select().from(schema.organizations).where(eq(schema.organizations.id, key.orgId));
  // Viewer sintetis untuk baca data organisasi pemilik key (cakupan "Organisasi sendiri").
  const perms = {} as Record<FeatureKey, PermissionRow>;
  for (const f of FEATURE_KEYS) perms[f] = emptyRow();
  perms.tickets = { ...fullRow("tickets"), scope: "org" };
  perms.reports = { ...fullRow("reports"), scope: "org" };
  const viewer: Viewer = {
    id: `api-key-${key.id}`,
    name: `API: ${key.name}`,
    username: null,
    jobTitle: "",
    orgId: org.id,
    orgName: org.name,
    orgType: org.type,
    roleId: 0,
    roleKey: null,
    roleName: "API",
    level: null,
    language: "id",
    waNumber: null,
    isSuperAdmin: false,
    perms,
    ip: req.headers.get("x-forwarded-for"),
    userAgent: req.headers.get("user-agent"),
  };
  return { keyId: key.id, orgId: key.orgId, scopes: key.scopes, viewer };
}

/** Pelapor untuk POST tiket: username user aktif di organisasi pemilik key. */
export async function reporterViewer(ctx: ApiContext, username: string) {
  const [u] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(and(eq(schema.users.username, username.trim().toLowerCase()), eq(schema.users.orgId, ctx.orgId), eq(schema.users.isActive, true)));
  if (!u) throw new AppError("Pelapor (reporter) harus username user aktif di organisasi pemilik API key.", 422);
  return (await loadViewer(u.id))!;
}

export function apiJson(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });
}
