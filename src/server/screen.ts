import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { can, visibleFeatures, type Viewer } from "@/server/access";
import { getViewer } from "@/server/dal";
import type { FeatureKey } from "@/lib/rbac";

/**
 * Penjaga akses setiap layar (PRD §5.1 "akses langsung lewat URL ditolak"):
 * - harus login (proxy hanya cek cookie; verifikasi sesi di sini),
 * - layar customer hanya untuk organisasi customer, layar tim untuk vendor, SA-M untuk Super Admin,
 * - menu tanpa izin Lihat → dialihkan ke beranda masing-masing.
 */
type Audience = "customer" | "team" | "superadmin" | "any";

const AUDIENCE: Record<string, Audience> = { C: "customer", T: "team", SA: "superadmin" };

/** Fitur yang wajib punya izin Lihat untuk membuka layar. */
const SCREEN_FEATURE: Record<string, FeatureKey> = {
  "C-D01": "dashboard", "C-D02": "tickets", "C-D03": "tickets", "C-D04": "tickets", "C-D05": "mou", "C-D06": "tickets", "C-D07": "release",
  "C-D08": "mou", "C-D09": "reports", "C-D10": "ticket_import", "C-D12": "tickets",
  "C-M02": "dashboard", "C-M03": "tickets", "C-M04": "tickets", "C-M05": "tickets", "C-M06": "tickets", "C-M07": "tickets", "C-M08": "mou",
  "C-M09": "tickets", "C-M14": "mou", "C-M15": "tickets", "C-M16": "release", "C-M17": "reports", "C-M18": "ticket_import",
  "T-D01": "dashboard", "T-D02": "tickets", "T-D03": "tickets", "T-D04": "board", "T-D05": "board", "T-D06": "my_tasks", "T-D07": "mou", "T-D07a": "mou",
  "T-D08": "credit", "T-D09": "release", "T-D09a": "release", "T-D10": "md_users", "T-D10b": "md_modules", "T-D10c": "md_modules", "T-D10d": "roles",
  "T-D11": "settings", "T-D11b": "settings", "T-D11c": "settings", "T-D11d": "settings", "T-D11e": "settings", "T-D11f": "settings", "T-D11g": "settings",
  "T-D11h": "settings", "T-D11i": "settings", "T-D12": "reports", "T-D14": "audit_log",
  "T-M01": "my_tasks", "T-M02": "tickets", "T-M03": "board", "T-M04": "board", "T-M05": "board", "T-M06": "tickets", "T-M09": "mou", "T-M10": "credit",
  "T-M11": "release", "T-M12": "release", "T-M13": "reports", "T-M14": "dashboard", "T-M15": "mou", "T-M17": "tickets", "T-M17b": "tickets",
  "SA-M02": "md_users", "SA-M03": "md_users", "SA-M04": "md_modules", "SA-M05": "md_modules", "SA-M06": "settings", "SA-M07": "settings",
  "SA-M08": "settings", "SA-M09": "settings", "SA-M10": "settings", "SA-M11": "settings", "SA-M12": "settings", "SA-M13": "settings", "SA-M14": "settings",
  "SA-M15": "settings", "SA-M16": "audit_log", "SA-M17": "roles", "SA-M18": "roles",
};

export async function isMobileRequest() {
  const ua = (await headers()).get("user-agent") ?? "";
  return /Android|iPhone|iPod|Mobile/i.test(ua) && !/iPad|Tablet/i.test(ua);
}

/**
 * Link WA di HP Android (PRD §10.5): bila dibuka dari browser (bukan dari APK - penanda `CitiusPMS-App`
 * di user-agent) dan pengguna belum memilih "Lanjut di Browser" (cookie 30 hari), tampilkan tawaran install.
 */
export async function androidInstallOffer(path: string) {
  const h = await headers();
  const ua = h.get("user-agent") ?? "";
  if (!/Android/i.test(ua) || ua.includes("CitiusPMS-App")) return;
  if ((h.get("cookie") ?? "").includes("pms-browser-ok=1")) return;
  redirect(`/c-m12?next=${encodeURIComponent(path)}`);
}

/** Beranda per peran & perangkat. */
export function homeFor(v: Viewer, mobile: boolean): string {
  if (v.orgType === "customer") return mobile ? "/c-m02" : "/c-d01";
  if (v.isSuperAdmin && mobile) return "/sa-m00";
  if (mobile) return can(v, "dashboard", "view") ? "/t-m14" : "/t-m01";
  return can(v, "dashboard", "view") ? "/t-d01" : can(v, "my_tasks", "view") ? "/t-d06" : "/t-d02";
}

export async function requireScreen(code: string): Promise<Viewer> {
  const v = await getViewer();
  const path = `/${code.toLowerCase()}`;
  if (!v) redirect(`/login?next=${encodeURIComponent(path)}`);
  const audience = AUDIENCE[code.split("-")[0]] ?? "any";
  const ok =
    audience === "any" ||
    (audience === "customer" && v.orgType === "customer") ||
    (audience === "team" && v.orgType === "vendor") ||
    (audience === "superadmin" && v.isSuperAdmin);
  const feature = SCREEN_FEATURE[code];
  if (!ok || (feature && !can(v, feature, "view"))) redirect(homeFor(v, await isMobileRequest()));
  return v;
}

/** Ringkasan sesi untuk client (sidebar, topbar, bottom nav, menu ⋮) - tanpa data sensitif. */
export type AppSession = {
  user: { id: string; name: string; initials: string; username: string | null; roleName: string; roleKey: string | null; orgName: string; orgType: "customer" | "vendor"; level: string | null; isSuperAdmin: boolean; language: "id" | "en" };
  features: FeatureKey[];
  perms: Viewer["perms"];
};

export function sessionOf(v: Viewer): AppSession {
  const initials = v.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return {
    user: { id: v.id, name: v.name, initials, username: v.username, roleName: v.roleName, roleKey: v.roleKey, orgName: v.orgName, orgType: v.orgType, level: v.level, isSuperAdmin: v.isSuperAdmin, language: v.language },
    features: visibleFeatures(v),
    perms: v.perms,
  };
}
