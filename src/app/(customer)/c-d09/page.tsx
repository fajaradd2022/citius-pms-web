import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { monthlyExtras } from "@/server/services/customer-extra";
import { monthlyReport } from "@/server/services/reports";
import Screen from "@/screens/customer-desktop/CD09LaporanBulananApprover";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D09");

/** Bulan berjalan (WIB) & 12 bulan terakhir untuk pilihan. */
function monthOptions() {
  const now = new Date(Date.now() + 7 * 3600_000);
  return Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1)).toISOString().slice(0, 7));
}

/** `/c-d09?month=2026-12` - laporan customer TANPA SLA (PRD §7.5). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D09");
  const months = monthOptions();
  const want = one((await searchParams).month);
  const month = want && /^\d{4}-(0[1-9]|1[0-2])$/.test(want) && want <= months[0] ? want : months[0];
  if (!months.includes(month)) months.push(month);
  const [report, extras] = await Promise.all([monthlyReport(v, month), monthlyExtras(v, month)]);
  return <Screen month={month} months={months} report={report} extras={extras} canExport={can(v, "reports", "export")} />;
}
