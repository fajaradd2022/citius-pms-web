import { BellRingIcon, CircleCheckIcon, FileSpreadsheetIcon, TicketIcon, WalletIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { MonthSelect } from "@/components/customer/MonthSelect";
import { useCustomerFmt } from "@/components/customer/format";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import { fmtIso } from "@/lib/labels";
import type { monthlyReport } from "@/server/services/reports";
import type { monthlyExtras } from "@/server/services/customer-extra";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * C-D09 · Laporan Bulanan (Approver)
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node C3ADpM), 1440x943 px.
 * Data: `monthlyReport` + `monthlyExtras` (`?month=YYYY-MM`). TANPA SLA / respon awal (PRD §7.5). Export: Excel saja.
 */
export type CD09Props = {
  month: string;
  months: string[];
  report: Awaited<ReturnType<typeof monthlyReport>>;
  extras: Awaited<ReturnType<typeof monthlyExtras>>;
  canExport: boolean;
};

const TYPE_COLORS: Record<string, { bg: string; css: string }> = {
  BUG: { bg: "bg-primary", css: "var(--primary)" },
  CR: { bg: "bg-info", css: "var(--info)" },
  QUESTION: { bg: "bg-teal", css: "var(--teal)" },
  DATA_MASTER: { bg: "bg-purple", css: "var(--purple)" },
  NONE: { bg: "bg-line-strong", css: "var(--line-strong)" },
};

export default function CD09LaporanBulananApprover({ month, months, report: r, extras: x, canExport }: CD09Props) {
  const t = useTranslations("CD09");
  const L = useLabels();
  const sys = useSystemText();
  const f = useCustomerFmt();
  const typeLabel = (k: string) => (k === "NONE" ? t("unclassified") : L.classification(k));
  const prevLabel = f.monthShort(x.trend[4]?.month ?? month);
  const delta = r.totals.total - x.prevTotal;
  const closedPct = r.totals.total ? Math.round((r.totals.closed / r.totals.total) * 100) : 0;
  const awaitingTotal = x.awaiting.scope + x.awaiting.uat + x.awaiting.info;
  const awaitingParts = [x.awaiting.scope && t("awaiting.scope", { count: x.awaiting.scope }), x.awaiting.uat && t("awaiting.uat", { count: x.awaiting.uat }), x.awaiting.info && t("awaiting.info", { count: x.awaiting.info })].filter(Boolean).join(" · ");
  const maxBar = Math.max(1, ...x.trend.map((t) => t.total));

  // Donut "Tiket menurut jenis" (conic-gradient, urutan tetap).
  const types = ["BUG", "CR", "QUESTION", "DATA_MASTER", "NONE"]
    .map((k) => ({ k, n: r.byType.filter((b) => (b.classification ?? "NONE") === k).reduce((s, b) => s + b.n, 0) }))
    .filter((t) => t.n > 0 || t.k !== "NONE");
  const typeTotal = types.reduce((s, t) => s + t.n, 0);
  let acc = 0;
  const stops = types
    .filter((t) => t.n > 0)
    .map((t) => {
      const from = (acc / typeTotal) * 100;
      acc += t.n;
      return `${TYPE_COLORS[t.k].css} ${from}% ${(acc / typeTotal) * 100}%`;
    });
  const donut = typeTotal ? `conic-gradient(${stops.join(", ")})` : "var(--line-2)";

  // Per modul: 5 teratas + "Lainnya".
  const top = x.byModule.slice(0, x.byModule.length > 6 ? 5 : 6);
  const rest = x.byModule.slice(top.length);
  const modules = rest.length ? [...top, { module: t("others"), total: rest.reduce((s, m) => s + m.total, 0), closed: rest.reduce((s, m) => s + m.closed, 0) }] : top;

  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
          <div className="w-[200px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
            <MonthSelect value={month} months={months} />
          </div>
          <div className="flex-1 h-[1px] flex items-start" />
          {canExport && (
            <a
              href={`/api/export/monthly?format=xlsx&month=${month}`}
              download
              className={buttonClass("success", "md")}
            >
              <FileSpreadsheetIcon className="size-[16px] shrink-0" />
              {t("exportExcel")}
            </a>
          )}
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <TicketIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("ticketsIn")}</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">{r.totals.total}</div>
            <div className={`text-[12px] font-medium whitespace-nowrap ${delta > 0 ? "text-success" : delta < 0 ? "text-ink-2" : "text-ink-2"}`}>
              {delta === 0 ? t("sameAs", { month: prevLabel }) : t("deltaFrom", { delta: `${delta > 0 ? "+" : "−"}${Math.abs(delta)}`, month: prevLabel })}
            </div>
          </Card>
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <CircleCheckIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("done")}</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">{r.totals.closed}</div>
            <div className="text-[12px] text-success font-medium whitespace-nowrap">{t("donePct", { pct: closedPct })}</div>
          </Card>
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <BellRingIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("needAction")}</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">{awaitingTotal}</div>
            <div className="text-[12px] text-warning-dark font-medium whitespace-nowrap">{awaitingParts || t("none")}</div>
          </Card>
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <WalletIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("creditUsed")}</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">{f.mandays(r.credit.usedThisMonth)}</div>
            <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">{t("available", { value: f.mandays(r.credit.available) })}</div>
          </Card>
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
          <Card as="div" className="flex-1 h-fit gap-[16px] p-[24px] max-xl:w-full min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
              <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("perMonth")}</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-fit shrink-0 h-fit flex gap-[16px] items-start">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                  <div className="size-[10px] shrink-0 bg-primary rounded-[3px]" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("bugOther")}</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                  <div className="size-[10px] shrink-0 bg-[#FCA5A5] rounded-[3px]" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">CR</div>
                </div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
              <div className="w-full h-[180.5px] shrink-0 flex gap-[20px] items-end border-b border-line -mb-[0.5px] max-w-full" role="img" aria-label={t("chartLabel", { list: x.trend.map((m) => `${f.monthShortYear(m.month)} ${m.total}`).join(", ") })}>
                {x.trend.map((m) => (
                  <div key={m.month} className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">{m.total}</div>
                    <div className="w-[36px] h-fit shrink-0 flex flex-col items-start">
                      {m.cr > 0 && <div style={{ height: Math.round((m.cr / maxBar) * 150) }} className="w-full shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />}
                      {m.other > 0 && <div style={{ height: Math.round((m.other / maxBar) * 150) }} className={`w-full shrink-0 bg-primary ${m.cr ? "" : "rounded-[4px_4px_0px_0px]"}`} />}
                    </div>
                  </div>
                ))}
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[20px] items-start">
                {x.trend.map((m) => (
                  <div key={m.month} className={`text-[11px] flex-1 font-normal text-center ${m.month === month ? "text-ink font-semibold" : "text-ink-3"}`}>
                    {f.monthShort(m.month)}
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <Card as="div" className="max-w-[400px] shrink-0 h-fit gap-[16px] p-[24px] max-xl:w-full">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("byType")}</div>
            <div className="w-full h-fit shrink-0 flex gap-[24px] items-center">
              <div className="size-[140px] shrink-0 relative rounded-full" style={{ background: donut }}>
                <div className="absolute inset-[22px] rounded-full bg-surface" />
                <div className="w-[80px] h-fit absolute left-[30px] top-[44px] flex flex-col items-center z-4">
                  <div className="text-[24px] text-ink font-bold whitespace-nowrap">{typeTotal}</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">{t("tickets")}</div>
                </div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[10px] items-start">
                {types.map((ty) => (
                  <div key={ty.k} className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                    <div className={`size-[8px] shrink-0 rounded-[50%] ${TYPE_COLORS[ty.k].bg}`} />
                    <div className="text-[13px] text-ink font-normal whitespace-nowrap">{typeLabel(ty.k)}</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[13px] text-ink font-bold whitespace-nowrap">{ty.n}</div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
          <Card as="div" className="flex-1 h-fit gap-[16px] max-xl:w-full min-w-0">
            <div className="w-full h-fit shrink-0 flex items-center">
              <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("byModule", { month: f.monthShortYear(month) })}</div>
            </div>
            {modules.length === 0 && <div className="text-[13px] text-ink-2">{t("noTickets")}</div>}
            {modules.map((m) => (
              <div key={m.module} className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="text-[13px] w-[110px] shrink-0 text-ink font-normal truncate">{m.module}</div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full">
                  <div style={{ width: `${m.total ? Math.round((m.closed / m.total) * 100) : 0}%` }} className="shrink-0 h-[8px] bg-primary rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">
                  {t("closedOf", { closed: m.closed, total: m.total })}
                </div>
              </div>
            ))}
          </Card>
          {x.ledger && (
            <Card as="div" className="max-w-[400px] shrink-0 h-fit p-[24px] max-xl:w-full">
              <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("creditUsage", { month: f.monthShortYear(month) })}</div>
              <Card as="div" padded={false} className="h-fit shrink-0">
                <div className="w-full h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px] max-w-full">
                  <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.date")}</div>
                  </div>
                  <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.txn")}</div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MD</div>
                  </div>
                </div>
                {x.ledger.length === 0 && <div className="w-full px-[12px] py-[16px] text-center text-[12px] text-ink-2">{t("noTxn")}</div>}
                {x.ledger.map((l, i) => {
                  const alloc = l.kind === "allocate" || l.kind === "unallocate";
                  const [, mm, dd] = fmtIso(l.createdAt).split("-");
                  return (
                    <div key={l.id} className={`w-full min-h-[44.5px] shrink-0 flex items-stretch border-b border-line-2 -mb-[0.5px] max-w-full ${i % 2 ? "bg-[#FCFCFD]" : "bg-surface"}`}>
                      <div className="w-[90px] shrink-0 flex gap-[6px] px-[12px] items-center">
                        <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">
                          {dd}-{mm}
                        </div>
                      </div>
                      <div className="flex-1 flex gap-[6px] px-[12px] py-[6px] items-center min-w-0">
                        <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">
                          {L.creditKind(l.kind)}
                          {l.reference || l.note ? ` · ${sys(l.reference ?? l.note)}` : ""}
                        </div>
                      </div>
                      <div className="w-[60px] shrink-0 flex gap-[6px] px-[12px] items-center">
                        <div className={`text-[13px] leading-[18px] flex-1 font-bold ${!alloc && l.mandays > 0 ? "text-success" : "text-ink"}`}>
                          {alloc ? "—" : `${l.mandays > 0 ? "+" : "−"}${f.md(Math.abs(l.mandays))}`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </Card>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
