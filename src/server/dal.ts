import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { loadViewer, requirePermission, type Viewer } from "@/server/access";
import { UnauthorizedError } from "@/server/errors";
import type { FeatureKey, Permission } from "@/lib/rbac";

/**
 * Data Access Layer (pola Next 16 `guides/data-security`): sesi diverifikasi dekat dengan data,
 * bukan di layout/proxy. `cache()` hanya men-dedupe dalam satu render; di Server Action / Route Handler
 * pengecekan dijalankan ulang setiap panggilan.
 */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h });
  if (!session) return null;
  const viewer = await loadViewer(session.user.id);
  if (!viewer) return null;
  viewer.ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip");
  viewer.userAgent = h.get("user-agent");
  return viewer;
});

/** Untuk halaman: belum login → ke /login (dengan `next` agar kembali ke halaman semula). */
export async function requireViewerPage(next?: string): Promise<Viewer> {
  const v = await getViewer();
  if (!v) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  return v;
}

/** Untuk Server Action / Route Handler: lempar 401 (bukan redirect). */
export async function requireViewer(): Promise<Viewer> {
  const v = await getViewer();
  if (!v) throw new UnauthorizedError();
  return v;
}

export async function requireAccess(feature: FeatureKey, perm: Permission = "view"): Promise<Viewer> {
  const v = await requireViewer();
  requirePermission(v, feature, perm);
  return v;
}
