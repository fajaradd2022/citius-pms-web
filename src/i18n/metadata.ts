import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DEVICE_FRAME } from "@/lib/device-frame";

/**
 * Judul tab per layar dalam bahasa aktif (katalog `meta`, kunci = kode layar PRD).
 * Template root menambahkan "· Citius PMS". Di mode mockup (`DEVICE_FRAME`) kode layar ikut tampil.
 *
 * `export const generateMetadata = screenMetadata("C-D03");`
 */
export function screenMetadata(code: string) {
  return async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("meta");
    const name = t(code);
    return { title: DEVICE_FRAME && code !== "login" ? `${code} ${name}` : name };
  };
}
