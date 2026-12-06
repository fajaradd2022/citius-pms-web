import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { fmtDate, fmtDateTime, fmtIso, fmtTime } from "@/lib/labels";
import type { Locale } from "./config";

/**
 * Format tampilan sesuai bahasa aktif (semua waktu WIB - PRD §15). Bisa dipakai di server & client component.
 *   const f = useFmt();  f.longDate(d) → "12 Des 2026" / "12 Dec 2026";  f.minutes(200) → "3 jam 20 mnt" / "3 h 20 min"
 */
const MONTHS: Record<Locale, string[]> = {
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
const MONTHS_LONG: Record<Locale, string[]> = {
  id: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

export function longDate(d: Date | string | null | undefined, locale: Locale): string {
  if (!d) return "—";
  const [y, m, day] = fmtIso(d).split("-").map(Number);
  return `${day} ${MONTHS[locale][m - 1]} ${y}`;
}

/** "Desember 2026" untuk "2026-12". */
export function monthName(ym: string, locale: Locale): string {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS_LONG[locale][m - 1]} ${y}`;
}

export function useFmt() {
  const locale = useLocale() as Locale;
  const t = useTranslations("time");
  return useMemo(() => {
    const minutes = (min: number) => {
      const m = Math.abs(Math.round(min));
      const h = Math.floor(m / 60);
      const r = m % 60;
      const s = h >= 24 ? t("durDaysHours", { d: Math.floor(h / 24), h: h % 24 }) : h > 0 ? (r ? t("durHoursMinutes", { h, m: r }) : t("durHours", { h })) : t("durMinutes", { m: r });
      return min < 0 ? t("overdue", { duration: s }) : s;
    };
    const timeAgo = (d: Date | string) => {
      const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
      if (s < 60) return t("justNow");
      if (s < 3600) return t("minutesAgo", { n: Math.floor(s / 60) });
      if (s < 86400) return t("hoursAgo", { n: Math.floor(s / 3600) });
      if (s < 172800) return t("yesterday");
      return t("daysAgo", { n: Math.floor(s / 86400) });
    };
    const mandays = (n: number | string | null | undefined) => {
      if (n == null || n === "") return "—";
      const v = Number(n);
      return `${Number.isInteger(v) ? v : v.toLocaleString(locale === "id" ? "id-ID" : "en-US", { maximumFractionDigits: 1 })} md`;
    };
    return {
      locale,
      date: fmtDate,
      time: fmtTime,
      dateTime: fmtDateTime,
      longDate: (d: Date | string | null | undefined) => longDate(d, locale),
      monthName: (ym: string) => monthName(ym, locale),
      minutes,
      timeAgo,
      mandays,
      number: (n: number) => n.toLocaleString(locale === "id" ? "id-ID" : "en-US"),
    };
  }, [locale, t]);
}
