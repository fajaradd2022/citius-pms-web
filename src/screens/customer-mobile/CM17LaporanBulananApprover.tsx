import { useTranslations } from "next-intl";
import { ArrowLeftIcon, BellRingIcon, CircleCheckIcon, FileSpreadsheetIcon, LayersIcon, TicketIcon, WalletIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MonthSelect } from "@/components/customer-mobile/month-select";
import { useFmt } from "@/i18n/format";
import type { Locale } from "@/i18n/config";

/**
 * C-M17 · Laporan Bulanan (Approver)
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node Bn9SG), 390x692 px.
 * Data: `monthlyReport` (TANPA SLA / respon awal - PRD §7.5) + tren 6 bulan; export Excel saja (`/api/export/monthly`).
 */
const MONTHS: Record<Locale, string[]> = {
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
export const monthLabel = (ym: string, locale: Locale, long = false) => {
  const [y, m] = ym.split("-").map(Number);
  return long ? `${MONTHS[locale][m - 1]} ${y}` : MONTHS[locale][m - 1];
};

export type CM17Props = {
  month: string;
  monthOptions: { value: string; label: string }[];
  totals: { total: number; closed: number; active: number; cancelled: number };
  byModule: { module: string; n: number }[];
  credit: { usedThisMonth: number; available: number } | null;
  action: { needInfo: number; scope: number; uat: number; total: number };
  trend: { ym: string; total: number; closed: number }[];
  canExport: boolean;
};

function Kpi({ icon: Icon, label, value, note, noteClass }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; note: string; noteClass: string }) {
  return (
    <Card as="div" className="flex-1 w-auto h-fit gap-[8px] p-[14px] min-w-0">
      <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
        <Icon className="size-[16px] shrink-0 text-ink-3" />
        <div className="text-[12px] text-ink-2 font-semibold truncate">{label}</div>
      </div>
      <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">{value}</div>
      <div className={`text-[12px] font-medium truncate max-w-full ${noteClass}`}>{note}</div>
    </Card>
  );
}

export default function CM17LaporanBulananApprover(p: CM17Props) {
  const t = useTranslations("CM17");
  const tc = useTranslations("common");
  const f = useFmt();
  const ml = (ym: string, long = false) => monthLabel(ym, f.locale, long);
  const prev = p.trend.length >= 2 ? p.trend[p.trend.length - 2] : null;
  const diff = prev ? p.totals.total - prev.total : 0;
  const pct = p.totals.total ? Math.round((p.totals.closed / p.totals.total) * 100) : 0;
  const max = Math.max(1, ...p.trend.map((t) => t.total));
  const parts = [p.action.scope && t("scopeCount", { count: p.action.scope }), p.action.uat && `${p.action.uat} UAT`, p.action.needInfo && t("infoCount", { count: p.action.needInfo })].filter(Boolean).join(" · ");
  const topModules = p.byModule.slice(0, 5);
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton fallback="/c-m10" aria-label={tc("back")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <h1 className="text-[18px] text-ink font-bold whitespace-nowrap">{t("title")}</h1>
          <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">{t("subtitle", { month: ml(p.month, true) })}</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        <MonthSelect value={p.month} options={p.monthOptions} />
        {/* KPI Row */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
          <Kpi
            icon={TicketIcon}
            label={t("incoming")}
            value={String(p.totals.total)}
            note={prev ? (diff === 0 ? t("sameAs", { month: ml(prev.ym) }) : t("diffFrom", { diff: `${diff > 0 ? "+" : ""}${diff}`, month: ml(prev.ym) })) : " "}
            noteClass={diff > 0 ? "text-warning-dark" : "text-success"}
          />
          <Kpi icon={CircleCheckIcon} label={t("closed")} value={String(p.totals.closed)} note={`${pct}%`} noteClass="text-success" />
        </div>
        {/* KPI Row */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
          <Kpi icon={BellRingIcon} label={t("needAction")} value={String(p.action.total)} note={parts || t("none")} noteClass={p.action.total ? "text-warning-dark" : "text-ink-2"} />
          {p.credit ? (
            <Kpi icon={WalletIcon} label={t("creditUsed")} value={f.mandays(p.credit.usedThisMonth)} note={t("available", { mandays: f.mandays(p.credit.available) })} noteClass="text-ink-2" />
          ) : (
            <Kpi icon={LayersIcon} label={t("stillActive")} value={String(p.totals.active)} note={t("cancelled", { count: p.totals.cancelled })} noteClass="text-ink-2" />
          )}
        </div>
        {/* Card: tren */}
        <Card as="div" className="h-fit shrink-0 gap-[10px] p-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("perMonth")}</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="flex items-center gap-[10px] text-[11px] text-ink-2">
              <span className="flex items-center gap-[4px]">
                <span className="size-[8px] rounded-[2px] bg-primary" />
                {t("closed")}
              </span>
              <span className="flex items-center gap-[4px]">
                <span className="size-[8px] rounded-[2px] bg-[#FCA5A5]" />
                {t("other")}
              </span>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
            <div className="w-full h-[110.5px] shrink-0 flex gap-[8px] items-end border-b border-line">
              {p.trend.map((m) => {
                const h = Math.round((m.total / max) * 84);
                const hc = m.total ? Math.round((m.closed / m.total) * h) : 0;
                return (
                  <div key={m.ym} className="flex-1 h-fit flex flex-col gap-[4px] items-center min-w-0" title={t("barTitle", { month: ml(m.ym, true), total: m.total, closed: m.closed })}>
                    <div className={`text-[11px] font-semibold whitespace-nowrap ${m.ym === p.month ? "text-ink" : "text-ink-2"}`}>{m.total}</div>
                    <div className="w-[18px] h-fit shrink-0 flex flex-col items-start rounded-[4px_4px_0px_0px] overflow-hidden">
                      {h - hc > 0 && <div className="w-full shrink-0 bg-[#FCA5A5]" style={{ height: h - hc }} />}
                      {hc > 0 && <div className="w-full shrink-0 bg-primary" style={{ height: hc }} />}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
              {p.trend.map((m) => (
                <div key={m.ym} className={`text-[11px] flex-1 font-normal text-center ${m.ym === p.month ? "text-ink font-semibold" : "text-ink-3"}`}>
                  {ml(m.ym)}
                </div>
              ))}
            </div>
          </div>
        </Card>
        {/* Card: per modul */}
        {topModules.length > 0 && (
          <Card as="div" className="h-fit shrink-0 gap-[10px] p-[16px]">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("perModule")}</div>
            {topModules.map((m) => (
              <div key={m.module} className="w-full flex items-center gap-[10px]">
                <div className="w-[96px] shrink-0 truncate text-[12px] text-ink-2">{m.module}</div>
                <div className="flex-1 h-[6px] bg-line-2 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${Math.round((m.n / Math.max(1, topModules[0].n)) * 100)}%` }} />
                </div>
                <div className="w-[24px] shrink-0 text-right text-[12px] font-semibold text-ink">{m.n}</div>
              </div>
            ))}
          </Card>
        )}
        {/* Button Export Excel */}
        {p.canExport && (
          <a
            href={`/api/export/monthly?format=xlsx&month=${p.month}`}
            download
            className={buttonClass("success", "lg", "w-full")}
          >
            <FileSpreadsheetIcon className="size-[16px] shrink-0 text-white" />
            {t("exportExcel")}
          </a>
        )}
      </div>
    </div>
  );
}
