import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Proxy Next 16 (pengganti middleware): pemeriksaan OPTIMISTIS saja - ada cookie sesi atau tidak.
 * Verifikasi sesi & izin yang sebenarnya dilakukan di DAL / setiap layar / setiap Server Action.
 */
// /c-m12 = tawaran install APK & /c-m13 = tidak ada koneksi - bisa dibuka sebelum login.
const PUBLIC = [/^\/login/, /^\/api\/auth\//, /^\/api\/v1\//, /^\/api\/docs/, /^\/download\//, /^\/\.well-known\//, /^\/c-m12/, /^\/c-m13/];

export default function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (PUBLIC.some((r) => r.test(pathname))) return NextResponse.next();
  // Link WA di browser Android (bukan APK) → tawaran install dulu, sebelum login (PRD §10.5).
  const ua = req.headers.get("user-agent") ?? "";
  if (/^\/(t|mou)\//.test(pathname) && /Android/i.test(ua) && !ua.includes("CitiusPMS-App") && !req.cookies.get("pms-browser-ok")) {
    const url = req.nextUrl.clone();
    url.pathname = "/c-m12";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  if (getSessionCookie(req, { cookiePrefix: "pms" })) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Lewati aset statis & file publik.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:png|jpg|jpeg|svg|webp|ico|apk|json|txt)$).*)"],
};
