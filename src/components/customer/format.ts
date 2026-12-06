import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import { fmtIso } from "@/lib/labels";

/** Format kecil khusus layar customer sesuai bahasa aktif (aman di server & client component). */

const MONTHS: Record<Locale, string[]> = {
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

/** Angka mandays tanpa satuan: 6 → "6", 0.5 → "0,5" (id) / "0.5" (en). */
export const mdNum = (n: number | string | null | undefined, locale: Locale = "id") => {
  const v = Number(n ?? 0);
  if (Number.isInteger(v)) return String(v);
  return locale === "en" ? v.toFixed(1) : v.toFixed(1).replace(".", ",");
};

const parts = (d: string) => fmtIso(d).split("-").map(Number) as [number, number, number];

/** "14–23 Des" (bulan sama) / "28 Nov – 3 Des"; `withYear` menambah tahun di belakang. */
export function fmtRange(start: string | null | undefined, end: string | null | undefined, withYear = false, locale: Locale = "id"): string {
  if (!start && !end) return "—";
  const M = MONTHS[locale];
  const [y1, m1, d1] = parts(start ?? end!);
  const [y2, m2, d2] = parts(end ?? start!);
  const year = withYear ? ` ${y2}` : "";
  if (y1 === y2 && m1 === m2) return d1 === d2 ? `${d1} ${M[m1 - 1]}${year}` : `${d1}–${d2} ${M[m1 - 1]}${year}`;
  return `${d1} ${M[m1 - 1]}${y1 !== y2 && withYear ? ` ${y1}` : ""} – ${d2} ${M[m2 - 1]}${year}`;
}

export const yearOf = (d: string | null | undefined) => (d ? parts(d)[0] : "");

/** "2026-12" → "Des". */
export const monthShort = (ym: string, locale: Locale = "id") => MONTHS[locale][Number(ym.split("-")[1]) - 1];

/** Salam sesuai jam WIB (kunci katalog `customer.fmt.greeting.*`). */
export function greetingKey(now = new Date()): "morning" | "midday" | "afternoon" | "evening" {
  const h = Number(now.toLocaleTimeString("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", hour12: false }));
  return h < 11 ? "morning" : h < 15 ? "midday" : h < 18 ? "afternoon" : "evening";
}

/** Nama dokumen rilis: "v1.1" → "Baseline v1.1" (PRD §11.3). */
export const releaseName = (version: string) => (/^v\d/i.test(version) ? `Baseline ${version}` : version);

/**
 * `useFmt()` + format khusus layar customer:
 *   cf.md(0.5) → "0,5" / "0.5";  cf.range(a, b) → "14–23 Des";  cf.ago(d) → "2 jam lalu" / "2 hours ago";
 *   cf.today() → "Jumat, 5 Desember 2026";  cf.greeting() → "Selamat pagi" / "Good morning".
 */
export function useCustomerFmt() {
  const f = useFmt();
  const t = useTranslations("customer.fmt");
  return useMemo(() => {
    const locale = f.locale;
    return {
      ...f,
      md: (n: number | string | null | undefined) => mdNum(n, locale),
      range: (start: string | null | undefined, end: string | null | undefined, withYear = false) => fmtRange(start, end, withYear, locale),
      monthShort: (ym: string) => monthShort(ym, locale),
      /** "Des 2026". */
      monthShortYear: (ym: string) => `${monthShort(ym, locale)} ${ym.split("-")[0]}`,
      /** Waktu relatif sederhana: "baru saja", "2 jam lalu", "3 hari lalu". */
      ago: (d: string | Date, now = new Date()) => {
        const min = Math.round((now.getTime() - new Date(d).getTime()) / 60_000);
        if (min < 1) return t("ago.justNow");
        if (min < 60) return t("ago.minutes", { n: min });
        const h = Math.round(min / 60);
        if (h < 24) return t("ago.hours", { n: h });
        return t("ago.days", { n: Math.round(h / 24) });
      },
      /** Tanggal panjang hari ini: "Jumat, 5 Desember 2026" / "Friday, 5 December 2026". */
      today: (now = new Date()) =>
        now.toLocaleDateString(locale === "id" ? "id-ID" : "en-GB", { timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      greeting: (now = new Date()) => t(`greeting.${greetingKey(now)}`),
    };
  }, [f, t]);
}
export type CustomerFmt = ReturnType<typeof useCustomerFmt>;
