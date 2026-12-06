import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { teamSlaReport } from "@/server/services/reports";
import Screen, { type ReportPeriod } from "@/screens/tim-mobile/TM13LaporanTimSLA";
import { fmtIso } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M13");

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n: number) => String(n).padStart(2, "0");
/** m = 1..12 */
const monthRange = (y: number, m: number) => ({ from: `${y}-${pad(m)}-01`, to: `${y}-${pad(m)}-${pad(new Date(Date.UTC(y, m, 0)).getUTCDate())}` });
const addDays = (iso: string, d: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + d * 86_400_000).toISOString().slice(0, 10);

/** `/t-m13?from=2026-12-01&to=2026-12-31` - default bulan berjalan (WIB). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M13");
  const sp = await searchParams;
  const today = fmtIso(new Date());
  const [ty, tm] = today.split("-").map(Number);
  const qFrom = one(sp.from);
  const qTo = one(sp.to);
  const valid = !!qFrom && !!qTo && ISO.test(qFrom) && ISO.test(qTo) && qFrom <= qTo;
  const { from, to } = valid ? { from: qFrom!, to: qTo! } : monthRange(ty, tm);

  const [fy, fm, fd] = from.split("-").map(Number);
  const fullMonth = fd === 1 && to === monthRange(fy, fm).to;
  let prev: { from: string; to: string };
  let next: { from: string; to: string };
  // Label periode disusun di layar (bahasa aktif): bulan penuh → `month` / `prevMonth`.
  let month: string | null = null;
  let prevMonth: string | null = null;
  if (fullMonth) {
    const pm = fm === 1 ? 12 : fm - 1;
    prev = monthRange(fm === 1 ? fy - 1 : fy, pm);
    next = monthRange(fm === 12 ? fy + 1 : fy, fm === 12 ? 1 : fm + 1);
    month = `${fy}-${pad(fm)}`;
    prevMonth = prev.from.slice(0, 7);
  } else {
    const days = Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;
    const prevTo = addDays(from, -1);
    prev = { from: addDays(prevTo, -(days - 1)), to: prevTo };
    const nextFrom = addDays(to, 1);
    next = { from: nextFrom, to: addDays(nextFrom, days - 1) };
  }
  const period: ReportPeriod = {
    from,
    to,
    month,
    prevMonth,
    prevHref: `/t-m13?from=${prev.from}&to=${prev.to}`,
    nextHref: next.from <= today ? `/t-m13?from=${next.from}&to=${next.to}` : null,
  };
  const [report, prevReport] = await Promise.all([teamSlaReport(v, { from, to }), teamSlaReport(v, prev)]);
  return <Screen report={report} prev={prevReport} period={period} canExport={can(v, "reports", "export")} />;
}
