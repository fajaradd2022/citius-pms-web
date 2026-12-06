import "server-only";
import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { ZodError } from "zod";
import type { Locale } from "@/i18n/config";
import { translateServerMessage } from "@/i18n/server-errors";
import { AppError } from "@/server/errors";
import type { ActionResult } from "@/lib/action-result";

/**
 * Pembungkus setiap Server Action: auth & izin dicek di dalam `fn` (lewat DAL / service),
 * error domain diterjemahkan ke pesan aman, lalu semua halaman di-render ulang (data selalu segar).
 */
export async function run<T>(fn: () => Promise<T>, opts: { revalidate?: boolean } = {}): Promise<ActionResult<T>> {
  try {
    const data = await fn();
    // Aksi baca / draft tidak mengubah data halaman - lewati render ulang.
    if (opts.revalidate !== false) revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (e) {
    // redirect()/notFound() Next dilempar sebagai error khusus - teruskan.
    if (e && typeof e === "object" && "digest" in e && typeof (e as { digest: unknown }).digest === "string" && (e as { digest: string }).digest.startsWith("NEXT_")) throw e;
    const locale = (await getLocale().catch(() => "id")) as Locale;
    const tr = (m: string) => translateServerMessage(m, locale);
    if (e instanceof AppError) return { ok: false, error: tr(e.message), code: e.code };
    if (e instanceof ZodError) return { ok: false, error: tr(e.issues[0]?.message ?? "Data tidak valid."), code: "validation" };
    console.error("[action]", e);
    return { ok: false, error: tr("Terjadi kesalahan di server. Coba lagi."), code: "server_error" };
  }
}
