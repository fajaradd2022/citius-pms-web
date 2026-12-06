import { CircleCheckIcon, Clock3Icon, LockIcon, TicketIcon, TimerIcon, WalletIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ReportFilters } from "@/components/docs/ReportFilters";
import { Avatar, KpiCard, Pill, useDocText } from "@/components/docs/ui";
import { useLabels } from "@/i18n/labels";
import { useFmt } from "@/i18n/format";
import type { developerLoad, ticketTrendByType } from "@/server/services/docs-extra";
import type { teamSlaReport } from "@/server/services/reports";

/**
 * T-D12 · Laporan Tim (SLA & Respon) - khusus Tim Citius (PRD §7.5).
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node kmBw6), 1440x927 px.
 * Data: `teamSlaReport` (periode berjalan & pembanding), tren tiket per jenis, beban L3, saldo kredit.
 */
type Report = Awaited<ReturnType<typeof teamSlaReport>>;

export type TD12Props = {
  report: Report;
  previous: Report["kpi"];
  /** Pembanding: bulan sebelumnya (YYYY-MM) atau rentang sepanjang sama sebelum rentang khusus. */
  compare: { kind: "month"; month: string } | { kind: "days"; days: number };
  trend: Awaited<ReturnType<typeof ticketTrendByType>>;
  load: Awaited<ReturnType<typeof developerLoad>>;
  available: number | null;
  filters: React.ComponentProps<typeof ReportFilters>;
};

type T = ReturnType<typeof useTranslations>;
/** Nama bulan singkat ("Des" / "Dec") untuk "2026-12". */
const shortMonth = (ym: string, locale: string) => new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { month: "short", timeZone: "UTC" }).format(new Date(`${ym}-01T00:00:00Z`));
const toneOf = (pct: number | null) => (pct == null ? { bar: "bg-line-strong", text: "text-ink-2" } : pct >= 90 ? { bar: "bg-success", text: "text-success-dark" } : pct >= 70 ? { bar: "bg-warning", text: "text-warning-dark" } : { bar: "bg-primary", text: "text-danger-dark" });

function diff(t: T, now: number | null, before: number | null, fmt: (n: number) => string, label: string, lowerIsBetter = false) {
  if (now == null || before == null) return { text: t("diff.none", { label }), tone: "text-ink-2" };
  const d = now - before;
  if (d === 0) return { text: t("diff.same", { label }), tone: "text-ink-2" };
  const good = lowerIsBetter ? d < 0 : d > 0;
  return { text: t("diff.change", { sign: d > 0 ? "+" : "−", value: fmt(Math.abs(d)), label }), tone: good ? "text-success" : "text-warning-dark" };
}

function Bar({ label, total, onTime, pct, noData }: { label: string; total: number; onTime: number; pct: number | null; noData: string }) {
  const t = toneOf(pct);
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
      <div className="w-full h-fit shrink-0 flex items-center gap-[8px]">
        <div className="text-[13px] text-ink font-normal">{label}</div>
        <div className="flex-1 h-[1px] flex items-start" />
        <div className={`text-[12px] font-bold whitespace-nowrap ${t.text}`}>{total ? `${onTime}/${total} · ${pct}%` : noData}</div>
      </div>
      <div className="w-full h-[8px] shrink-0 flex items-start bg-line-2 rounded-full overflow-hidden">
        <div style={{ width: `${pct ?? 0}%` }} className={`h-[8px] shrink-0 rounded-full ${t.bar}`} />
      </div>
    </div>
  );
}

export default function TD12LaporanTimSLARespon(p: TD12Props) {
  const t = useTranslations("TD12");
  const L = useLabels();
  const f = useFmt();
  const d = useDocText();
  const fmtNum = d.num;
  const { kpi } = p.report;
  const prevLabel = p.compare.kind === "days" ? t("prevDays", { days: p.compare.days }) : shortMonth(p.compare.month, f.locale);
  const masuk = diff(t, kpi.masuk, p.previous.masuk, (n) => fmtNum(n), prevLabel);
  const avg = diff(t, kpi.avgResponseMinutes, p.previous.avgResponseMinutes, (n) => f.minutes(n), prevLabel, true);
  const resp = p.report.compliance.find((c) => c.kind === "response");
  const bars = [
    ...p.report.compliance.filter((c) => c.kind !== "fix").map((c) => ({ key: c.kind, label: L.slaKind(c.kind), total: c.total, onTime: c.onTime, pct: c.pct })),
    ...p.report.fixByPriority.map((x) => ({ key: x.priority, label: t("fixPriority", { priority: L.priority(x.priority) }), total: x.total, onTime: x.onTime, pct: x.pct })),
  ];
  const members = p.report.perMember.filter((m) => m.count > 0 || m.level === "L1");
  const maxTrend = Math.max(1, ...p.trend.map((t) => t.cr + t.other));
  const maxLoad = Math.max(1, ...p.load.map((l) => l.cards));
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-md:p-[16px]">
        <ReportFilters {...p.filters} />
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
          <KpiCard icon={TicketIcon} label={t("kpi.in")} value={kpi.masuk} note={masuk.text} noteTone={masuk.tone} />
          <KpiCard icon={CircleCheckIcon} label={t("kpi.done")} value={kpi.selesai} note={kpi.masuk ? t("kpi.doneNote", { pct: Math.round((kpi.selesai / kpi.masuk) * 100) }) : "—"} noteTone="text-success" />
          <KpiCard
            icon={TimerIcon}
            label={t("kpi.onTime")}
            value={kpi.onTimePct == null ? "—" : `${kpi.onTimePct}%`}
            note={resp?.total ? t("kpi.onTimeNote", { onTime: resp.onTime, total: resp.total }) : t("kpi.onTimeNone")}
            noteTone={toneOf(kpi.onTimePct).text}
          />
          <KpiCard icon={Clock3Icon} label={t("kpi.avg")} value={kpi.avgResponseMinutes == null ? "—" : f.minutes(kpi.avgResponseMinutes)} note={avg.text} noteTone={avg.tone} />
          <KpiCard icon={WalletIcon} label={t("kpi.credit")} value={t("md", { value: fmtNum(kpi.creditUsed) })} note={p.available == null ? t("kpi.creditPeriod") : t("kpi.creditAvailable", { md: fmtNum(p.available) })} />
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
          <Card className="flex-1 h-fit max-xl:w-full min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
              <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{t("sla.title")}</h2>
              <div className="flex-1 h-[1px] flex items-start" />
              <Badge size="sm">
                <LockIcon className="size-[12px] shrink-0" />
                {t("sla.teamOnly")}
              </Badge>
            </div>
            {bars.map((b) => (
              <Bar key={b.key} label={b.label} total={b.total} onTime={b.onTime} pct={b.pct} noData={t("sla.noData")} />
            ))}
          </Card>
          <Card className="max-w-[420px] shrink-0 h-fit gap-[12px] max-xl:w-full">
            <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{t("members.title")}</h2>
            {members.length === 0 && <p className="text-[13px] text-ink-2">{t("members.none")}</p>}
            {members.map((m) => {
              const pct = m.count ? Math.round((m.onTime / m.count) * 100) : null;
              return (
                <div key={m.name} className="w-full h-fit shrink-0 flex gap-[10px] py-[8px] items-center border-b border-line-2 last:border-b-0 max-w-full">
                  <Avatar name={m.name} size={30} />
                  <div className="flex-1 min-w-0 h-fit flex flex-col gap-[2px] items-start">
                    <div className="truncate text-[13px] text-ink font-semibold">
                      {t("members.nameLevel", { name: m.name, level: m.level ?? "—" })}
                    </div>
                    <div className="text-[12px] text-ink-2 font-normal">{m.count ? t("members.stat", { count: m.count, avg: m.avgMinutes == null ? "—" : f.minutes(m.avgMinutes) }) : t("members.noTickets")}</div>
                  </div>
                  {pct != null && <Pill tone={pct >= 90 ? "success" : pct >= 70 ? "warning" : "danger"}>{pct}%</Pill>}
                </div>
              );
            })}
          </Card>
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
          <Card className="flex-1 h-fit gap-[12px] max-xl:w-full min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[12px] items-center flex-wrap">
              <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{t("trend.title")}</h2>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-fit shrink-0 h-fit flex gap-[16px] items-start">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                  <div className="size-[10px] shrink-0 bg-primary rounded-[3px]" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("trend.other")}</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                  <div className="size-[10px] shrink-0 bg-[#FCA5A5] rounded-[3px]" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("trend.cr")}</div>
                </div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
              <div role="img" aria-label={t("trend.aria")} className="w-full h-[150.5px] shrink-0 flex gap-[14px] items-end border-b border-line -mb-[0.5px] max-w-full">
                {p.trend.map((x) => {
                  const total = x.cr + x.other;
                  return (
                    <div key={x.month} className="flex-1 h-fit flex flex-col gap-[4px] items-center" title={t("trend.barTitle", { month: f.monthName(x.month), other: x.other, cr: x.cr })}>
                      <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">{total}</div>
                      <div className="w-[28px] h-fit shrink-0 flex flex-col items-start overflow-hidden rounded-[4px_4px_0px_0px]">
                        <div style={{ height: Math.round((x.cr / maxTrend) * 120) }} className="w-full shrink-0 bg-[#FCA5A5]" />
                        <div style={{ height: Math.round((x.other / maxTrend) * 120) }} className="w-full shrink-0 bg-primary" />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
                {p.trend.map((x) => (
                  <div key={x.month} className="text-[11px] flex-1 text-ink-3 font-normal text-center">
                    {shortMonth(x.month, f.locale)}
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <Card className="max-w-[420px] shrink-0 h-fit gap-[10px] max-xl:w-full">
            <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{t("load.title")}</h2>
            {p.load.length === 0 && <p className="text-[13px] text-ink-2">{t("load.none")}</p>}
            {p.load.map((d) => (
              <div key={d.name} className="w-full h-fit shrink-0 flex gap-[10px] py-[6px] items-center">
                <Avatar name={d.name} size={30} />
                <div className="text-[13px] w-[70px] shrink-0 truncate text-ink font-semibold" title={d.name}>
                  {d.name.split(" ")[0]}
                </div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full overflow-hidden">
                  <div style={{ width: `${(d.cards / maxLoad) * 100}%` }} className="h-[8px] shrink-0 bg-info rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">
                  {t("load.stat", { cards: d.cards, md: fmtNum(d.mandays) })}
                </div>
                {d.overdue > 0 && (
                  <Badge tone="red" size="sm" className="text-danger-dark">
                    {t("load.overdue", { count: d.overdue })}
                  </Badge>
                )}
              </div>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}
