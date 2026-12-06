import { NextResponse } from "next/server";

/**
 * Android App Links (PRD §10.5): sidik jari SHA-256 sertifikat penandatangan APK Citius.
 * Isi ANDROID_APP_ID & ANDROID_CERT_SHA256 (pisahkan dengan koma bila lebih dari satu) di env server.
 */
export function GET() {
  const pkg = process.env.ANDROID_APP_ID ?? "id.citius.pms";
  const fingerprints = (process.env.ANDROID_CERT_SHA256 ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return NextResponse.json(
    fingerprints.length
      ? [{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: pkg, sha256_cert_fingerprints: fingerprints } }]
      : [],
    { headers: { "cache-control": "public, max-age=3600" } },
  );
}
