/** Pengganti `@/server/dal` untuk tes: viewer "login" diatur langsung, tanpa cookie/Better Auth. */
import { requirePermission, type Viewer } from "@/server/access";
import { UnauthorizedError } from "@/server/errors";
import type { FeatureKey, Permission } from "@/lib/rbac";

const store = globalThis as { __pmsTestViewer?: Viewer | null };

export function setTestViewer(v: Viewer | null) {
  store.__pmsTestViewer = v;
}

export async function getViewer(): Promise<Viewer | null> {
  return store.__pmsTestViewer ?? null;
}

export async function requireViewer(): Promise<Viewer> {
  const v = await getViewer();
  if (!v) throw new UnauthorizedError();
  return v;
}

export async function requireViewerPage(): Promise<Viewer> {
  return requireViewer();
}

export async function requireAccess(feature: FeatureKey, perm: Permission = "view"): Promise<Viewer> {
  const v = await requireViewer();
  requirePermission(v, feature, perm);
  return v;
}
