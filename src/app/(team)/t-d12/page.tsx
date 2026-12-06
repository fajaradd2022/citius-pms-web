import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { activeModules } from "@/server/services/admin";
import { developerLoad, teamCreditBalance, ticketTrendByType } from "@/server/services/docs-extra";
import { teamSlaReport } from "@/server/services/reports";
import Screen from "@/screens/tim-desktop/TD12LaporanTimSLARespon";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D12");

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const lastDay = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return `${ym}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, "0")}`;
};
const shiftMonth = (ym: string, n: number) => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
};
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** `/t-d12?month=2026-12` atau `?from=2026-12-01&to=2026-12-15`, `&module=<id>&level=L1..L4`. */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D12");
  const sp = await searchParams;
  const thisMonth = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 7);
  const qFrom = one(sp.from);
  const qTo = one(sp.to);
  const custom = !!(qFrom && qTo && ISO.test(qFrom) && ISO.test(qTo) && qFrom <= qTo);
  const rawMonth = one(sp.month);
  const month = custom ? "" : rawMonth && /^\d{4}-\d{2}$/.test(rawMonth) ? rawMonth : thisMonth;
  const from = custom ? qFrom! : `${month}-01`;
  const to = custom ? qTo! : lastDay(month);
  // Pembanding: bulan sebelumnya, atau rentang sepanjang sama tepat sebelum rentang khusus.
  const days = Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;
  const prev = custom ? { from: addDays(from, -days), to: addDays(from, -1) } : { from: `${shiftMonth(month, -1)}-01`, to: lastDay(shiftMonth(month, -1)) };
  // Label pembanding dirangkai di UI sesuai bahasa aktif.
  const compare = custom ? ({ kind: "days", days } as const) : ({ kind: "month", month: shiftMonth(month, -1) } as const);
  const moduleId = Number(one(sp.module)) || undefined;
  const lv = one(sp.level);
  const level = lv && /^L[1-4]$/.test(lv) ? lv : undefined;

  const [report, previous, trend, load, balance, modules] = await Promise.all([
    teamSlaReport(v, { from, to, moduleId, level }),
    teamSlaReport(v, { ...prev, moduleId, level }),
    ticketTrendByType(v),
    developerLoad(v),
    teamCreditBalance(v),
    activeModules(),
  ]);
  const months = Array.from({ length: 12 }, (_, i) => shiftMonth(thisMonth, -i));
  return (
    <Screen
      report={report}
      previous={previous.kpi}
      compare={compare}
      trend={trend}
      load={load}
      available={balance?.available ?? null}
      filters={{ months, month, from, to, modules, moduleId: moduleId ?? null, level: level ?? null, canExport: can(v, "reports", "export") }}
    />
  );
}
