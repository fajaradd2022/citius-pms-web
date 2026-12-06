import Link from "next/link";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { ArrowLeftIcon, ChevronLeftIcon, ChevronRightIcon, CircleCheckIcon, Clock3Icon, FileSpreadsheetIcon, TicketIcon, TimerIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { teamSlaReport } from "@/server/services/reports";

/**
 * T-M13 · Laporan Tim (SLA)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node v1MCb9), 390x844 px.
 * Data: `teamSlaReport` (PRD §7.5) untuk periode `?from=&to=` (default bulan berjalan) + periode sebelumnya sebagai pembanding.
 */
type Report = Awaited<ReturnType<typeof teamSlaReport>>;
/** Periode laporan; `month` / `prevMonth` (`YYYY-MM`) terisi bila periode = satu bulan penuh - label disusun di UI sesuai bahasa. */
export type ReportPeriod = { from: string; to: string; month: string | null; prevMonth: string | null; prevHref: string; nextHref: string | null };

const pctTone = (pct: number | null) =>
  pct == null
    ? { text: "text-ink-3", bar: "bg-line" }
    : pct >= 90
      ? { text: "text-success-dark", bar: "bg-success" }
      : pct >= 75
        ? { text: "text-warning-dark", bar: "bg-warning" }
        : { text: "text-danger-dark", bar: "bg-primary" };

function Delta({ value, unit = "", invert = false, prevLabel }: { value: number | null; unit?: string; invert?: boolean; prevLabel: string }) {
  const t = useTranslations("TM13");
  if (value == null) return <div className="text-[12px] text-ink-3 font-medium whitespace-nowrap">{t("deltaNone", { prev: prevLabel })}</div>;
  const good = invert ? value <= 0 : value >= 0;
  const sign = value > 0 ? "+" : value < 0 ? "−" : "±";
  return (
    <div className={`text-[12px] font-medium whitespace-nowrap ${good ? "text-success" : "text-primary"}`}>
      {t("delta", { value: `${sign}${Math.abs(value)}${unit}`, prev: prevLabel })}
    </div>
  );
}

function Kpi({ icon: Icon, label, value, children }: { icon: typeof TimerIcon; label: string; value: string; children: React.ReactNode }) {
  return (
    <Card as="div" className="w-auto flex-1 h-fit gap-[8px] p-[14px] min-w-0">
      <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
        <Icon className="size-[16px] shrink-0 text-ink-3" />
        <div className="min-w-0 truncate text-[12px] text-ink-2 font-semibold">{label}</div>
      </div>
      <div className={`max-w-full text-ink font-bold tracking-[-0.5px] ${value.length > 7 ? "text-[19px] leading-[31px]" : "text-[26px] whitespace-nowrap"}`}>{value}</div>
      {children}
    </Card>
  );
}

function Bar({ label, total, onTime, pct }: { label: string; total: number; onTime: number; pct: number | null }) {
  const t = useTranslations("TM13");
  const tone = pctTone(pct);
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[5px] items-start">
      <div className="w-full h-fit shrink-0 flex items-start gap-[8px]">
        <div className="min-w-0 truncate text-[13px] text-ink font-normal">{label}</div>
        <div className="flex-1 h-[1px] flex items-start" />
        <div className={`text-[12px] font-bold whitespace-nowrap ${tone.text}`}>{total ? `${onTime}/${total} · ${pct}%` : t("noData")}</div>
      </div>
      <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
        <div className={`shrink-0 h-[6px] rounded-full ${tone.bar}`} style={{ width: `${pct ?? 0}%` }} />
      </div>
    </div>
  );
}

export default function TM13LaporanTimSLA({ report: r, prev, period, canExport }: { report: Report; prev: Report; period: ReportPeriod; canExport: boolean }) {
  const t = useTranslations("TM13");
  const tc = useTranslations("common");
  const f = useFmt();
  const L = useLabels();
  const label = period.month ? f.monthName(period.month) : `${f.longDate(period.from)} – ${f.longDate(period.to)}`;
  const prevLabel = period.prevMonth ? f.longDate(`${period.prevMonth}-15`).split(" ")[1] : t("prevPeriod");
  const resp = r.compliance.find((c) => c.kind === "response");
  const avgDelta = r.kpi.avgResponseMinutes != null && prev.kpi.avgResponseMinutes != null ? Math.round(r.kpi.avgResponseMinutes - prev.kpi.avgResponseMinutes) : null;
  const members = r.perMember.filter((m) => m.count > 0);
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton aria-label={tc("back")} fallback="/t-m08" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
          <div className="w-full truncate text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("subtitle", { period: label })}</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Periode */}
        <Card as="div" className="h-fit shrink-0 flex-row items-center gap-[8px] p-[4px]">
          <Link href={period.prevHref} replace aria-label={t("prev")} className="size-[34px] shrink-0 flex items-center justify-center rounded-[9px] hover:bg-canvas">
            <ChevronLeftIcon className="size-[18px] text-ink" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col items-center">
            <div className="max-w-full truncate text-[13px] font-semibold text-ink">{label}</div>
            <div className="max-w-full truncate text-[11px] text-ink-3">
              {f.longDate(period.from)} – {f.longDate(period.to)}
            </div>
          </div>
          {period.nextHref ? (
            <Link href={period.nextHref} replace aria-label={t("next")} className="size-[34px] shrink-0 flex items-center justify-center rounded-[9px] hover:bg-canvas">
              <ChevronRightIcon className="size-[18px] text-ink" />
            </Link>
          ) : (
            <span aria-hidden className="size-[34px] shrink-0 flex items-center justify-center text-line-strong">
              <ChevronRightIcon className="size-[18px]" />
            </span>
          )}
        </Card>
        {/* KPI Row */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
          <Kpi icon={TimerIcon} label={t("onTime")} value={r.kpi.onTimePct == null ? "—" : `${r.kpi.onTimePct}%`}>
            <div className={`text-[12px] font-medium whitespace-nowrap ${pctTone(r.kpi.onTimePct).text}`}>{resp && resp.total ? t("ofTickets", { onTime: resp.onTime, total: resp.total }) : t("noResponse")}</div>
          </Kpi>
          <Kpi icon={Clock3Icon} label={t("avg")} value={r.kpi.avgResponseMinutes == null ? "—" : f.minutes(r.kpi.avgResponseMinutes)}>
            <Delta value={avgDelta} unit={` ${t("minUnit")}`} invert prevLabel={prevLabel} />
          </Kpi>
        </div>
        {/* KPI Row */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
          <Kpi icon={TicketIcon} label={t("incoming")} value={String(r.kpi.masuk)}>
            <Delta value={r.kpi.masuk - prev.kpi.masuk} prevLabel={prevLabel} />
          </Kpi>
          <Kpi icon={CircleCheckIcon} label={t("closed")} value={String(r.kpi.selesai)}>
            <div className="text-[12px] text-success font-medium whitespace-nowrap">{r.kpi.masuk ? `${Math.round((r.kpi.selesai / r.kpi.masuk) * 100)}%` : "—"}</div>
          </Kpi>
        </div>
        {/* Kepatuhan SLA */}
        <Card as="div" className="h-fit shrink-0 gap-[12px] p-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("compliance")}</div>
            <div className="flex-1 h-[1px] flex items-start" />
          </div>
          {r.compliance
            .filter((c) => c.kind !== "fix")
            .map((c) => (
              <Bar key={c.kind} label={L.slaKind(c.kind)} total={c.total} onTime={c.onTime} pct={c.pct} />
            ))}
          {r.fixByPriority.map((x) => (
            <Bar key={x.priority} label={t("bugFix", { priority: L.priority(x.priority) })} total={x.total} onTime={x.onTime} pct={x.pct} />
          ))}
        </Card>
        {/* Respon per anggota */}
        {members.length > 0 && (
          <Card as="div" className="h-fit shrink-0 gap-[10px] p-[16px]">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("perMember")}</div>
            {members.map((m) => (
              <div key={m.name} className="w-full flex items-center gap-[8px] text-[13px]">
                <span className="min-w-0 flex-1 truncate text-ink">
                  {m.name} <span className="text-ink-3">· {m.level}</span>
                </span>
                <span className="shrink-0 text-ink-2">
                  {t("memberOnTime", { onTime: m.onTime, count: m.count })}
                </span>
                <span className="shrink-0 whitespace-nowrap text-right font-semibold text-ink">{m.avgMinutes == null ? "—" : f.minutes(m.avgMinutes)}</span>
              </div>
            ))}
          </Card>
        )}
        {/* Button Export Excel */}
        {canExport && (
          <a
            href={`/api/export/sla-report?format=xlsx&from=${period.from}&to=${period.to}`}
            className={buttonClass("success", "lg", "w-full")}
          >
            <FileSpreadsheetIcon className="size-[16px] shrink-0" />
            {t("export")}
          </a>
        )}
      </div>
    </div>
  );
}
