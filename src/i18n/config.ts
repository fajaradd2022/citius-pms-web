/** Bahasa aplikasi (PRD §4.1 no. 3): Indonesia & Inggris. Aman diimpor dari client. */
export const LOCALES = ["id", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "id";
/** Cookie bahasa - dipakai sebelum login & disinkronkan dengan bahasa akun setelah login. */
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);

/** Zona waktu tampilan (PRD §15): semua waktu WIB. */
export const TIME_ZONE = "Asia/Jakarta";
