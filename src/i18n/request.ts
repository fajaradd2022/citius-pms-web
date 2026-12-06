import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { getViewer } from "@/server/dal";
import { getSetting } from "@/server/settings";
import { DEFAULT_LOCALE, LOCALE_COOKIE, TIME_ZONE, isLocale, type Locale } from "./config";
import { loadMessages } from "./messages";

/**
 * Bahasa per permintaan (tanpa prefix URL):
 * 1. bahasa akun user yang login (PRD §11.6 halaman Akun → Bahasa),
 * 2. cookie NEXT_LOCALE (pilihan di halaman login),
 * 3. bahasa default di Pengaturan → Umum (PRD §11.7).
 */
export async function resolveLocale(): Promise<Locale> {
  const viewer = await getViewer().catch(() => null);
  if (viewer && isLocale(viewer.language)) return viewer.language;
  const fromCookie = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(fromCookie)) return fromCookie;
  try {
    const general = await getSetting("general");
    return isLocale(general.defaultLanguage) ? general.defaultLanguage : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export default getRequestConfig(async () => {
  const locale = await resolveLocale();
  return {
    locale,
    timeZone: TIME_ZONE,
    messages: loadMessages(locale),
    // Kunci yang belum diterjemahkan tidak boleh membuat halaman gagal - tampilkan teks Indonesia.
    onError(error) {
      if (process.env.NODE_ENV !== "production") console.warn("[i18n]", error.message);
    },
    getMessageFallback({ namespace, key }) {
      const id = loadMessages("id");
      const value = [...(namespace ? namespace.split(".") : []), ...key.split(".")].reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), id);
      return typeof value === "string" ? value : `${namespace ? `${namespace}.` : ""}${key}`;
    },
  };
});
