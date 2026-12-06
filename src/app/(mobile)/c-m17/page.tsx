import { getLocale } from "next-intl/server";
import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { monthlyReport } from "@/server/services/reports";
import { actionBreakdown, monthlyTrend } from "@/server/services/customer-mobile-extra";
import Screen, { monthLabel } from "@/screens/customer-mobile/CM17LaporanBulananApprover";
import { fmtIso } from "@/lib/labels";
import type { Locale } from "@/i18n/config";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M17");

/** `/c-m17?m=2026-12` - default bulan berjalan (WIB). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-M17");
  const current = fmtIso(new Date()).slice(0, 7);
  const m = one((await searchParams).m);
  const month = m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) && m <= current ? m : current;
  const [report, trend, action, locale] = await Promise.all([monthlyReport(v, month), monthlyTrend(v, month, 6), actionBreakdown(v), getLocale() as Promise<Locale>]);
  const [cy, cm] = current.split("-").map(Number);
  const monthOptions = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(cy, cm - 1 - i, 1));
    const value = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    return { value, label: monthLabel(value, locale, true) };
  });
  if (!monthOptions.some((o) => o.value === month)) monthOptions.push({ value: month, label: monthLabel(month, locale, true) });
  return (
    <Screen
      month={month}
      monthOptions={monthOptions}
      totals={report.totals}
      byModule={report.byModule}
      credit={can(v, "credit", "view") ? { usedThisMonth: report.credit.usedThisMonth, available: report.credit.available } : null}
      action={action}
      trend={trend}
      canExport={can(v, "reports", "export")}
    />
  );
}
