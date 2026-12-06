import "server-only";
import { NextResponse } from "next/server";
import { getLocale } from "next-intl/server";
import { ZodError } from "zod";
import type { Locale } from "@/i18n/config";
import { translateServerMessage } from "@/i18n/server-errors";
import { AppError } from "@/server/errors";

/** Pembungkus Route Handler: error domain → JSON dengan status HTTP yang sesuai. */
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    const locale = (await getLocale().catch(() => "id")) as Locale;
    const tr = (m: string) => translateServerMessage(m, locale);
    if (e instanceof AppError) return NextResponse.json({ error: tr(e.message), code: e.code }, { status: e.status });
    if (e instanceof ZodError) return NextResponse.json({ error: tr(e.issues[0]?.message ?? "Data tidak valid."), code: "validation", issues: e.issues }, { status: 400 });
    console.error("[route]", e);
    return NextResponse.json({ error: tr("Terjadi kesalahan di server. Coba lagi.") }, { status: 500 });
  }
}

export function fileResponse(body: Buffer | Uint8Array, fileName: string, mime: string, inline = false) {
  return new Response(new Uint8Array(body), {
    headers: {
      "content-type": mime,
      "content-length": String(body.byteLength),
      "content-disposition": `${inline ? "inline" : "attachment"}; filename="${fileName.replace(/"/g, "")}"`,
      "cache-control": "private, no-store",
    },
  });
}

export const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Nama file export: `<Nama>_YYYY-MM-DD_HHmm` (WIB). */
export function stampName(base: string, ext: string) {
  const d = new Date(Date.now() + 7 * 3600_000).toISOString();
  return `${base}_${d.slice(0, 10)}_${d.slice(11, 13)}${d.slice(14, 16)}.${ext}`;
}
