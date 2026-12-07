import Link from "next/link";
import { AlarmClockIcon, Clock3Icon, FilePenLineIcon, InboxIcon, TriangleAlertIcon, WalletIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { Avatar, useSlaText } from "@/components/team/ui";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { STATUS_TONE_CLASS, TICKET_STATUS, type TicketStatus } from "@/lib/ticket-status";
import type { teamDashboard } from "@/server/services/reports";
import type { dashboardExtras } from "@/server/services/team-extra";

/**
 * T-D01 · Dashboard Tim
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node J55k3), 1440x992 px.
 * Data: `teamDashboard` (KPI, per status, SLA berisiko, kredit) + `dashboardExtras` (beban developer, tiket masuk, aktivitas).
 */
export type TD01Props = {
  data: Awaited<ReturnType<typeof teamDashboard>>;
  extras: Awaited<ReturnType<typeof dashboardExtras>>;
  now: string;
  canTickets: boolean;
};

const FLOW: TicketStatus[] = ["NEW", "TRIAGE", "NEED_INFO", "ANALYSIS", "SCOPE_DRAFTING", "SCOPE_WAITING_APPROVAL", "SCOPE_APPROVED", "DISPUTE", "WAITING_CREDIT", "IN_DEVELOPMENT", "UAT", "READY_RELEASE"];
const KPI_CARD = "flex-1 min-w-[180px] h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]";

function Kpi({ icon: Icon, label, value, note, noteTone = "text-ink-2", href }: { icon: typeof InboxIcon; label: string; value: React.ReactNode; note: string; noteTone?: string; href?: string }) {
  const body = (
    <>
      <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
        <Icon className="size-[16px] shrink-0 text-ink-3" />
        <div className="min-w-0 truncate text-[12px] text-ink-2 font-semibold" title={label}>{label}</div>
      </div>
      <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">{value}</div>
      <div className={`max-w-full truncate text-[12px] font-medium ${noteTone}`} title={note}>{note}</div>
    </>
  );
  return href ? (
    <Link href={href} className={`${KPI_CARD} hover:bg-canvas`}>
      {body}
    </Link>
  ) : (
    <div className={KPI_CARD}>{body}</div>
  );
}

export default function TD01DashboardTim({ data, extras, now, canTickets }: TD01Props) {
  const t = useTranslations("TD01");
  const system = useTranslations("team")("system");
  const L = useLabels();
  const f = useFmt();
  const slaText = useSlaText();
  const { kpi, slaRisk, credit } = data;
  const responseRisk = slaRisk.filter((s) => s.kind === "response").length;
  const breached = slaRisk.filter((s) => s.state === "breached");
  const counts = Object.fromEntries(data.byStatus.map((s) => [s.status, s.n])) as Record<string, number>;
  const maxFlow = Math.max(1, ...FLOW.map((s) => counts[s] ?? 0));
  const maxLoad = Math.max(1, ...extras.workload.map((w) => w.activeCards));
  const maxDay = Math.max(1, ...extras.intake14.map((d) => d.cr + d.other));
  // Ruang lingkup CR menunggu persetujuan customer - tanpa batas waktu, tampilkan yang tertahan paling lama.
  const scope = extras.scopeWaiting;
  const ticketHref = (no: string) => `/t-d03?no=${encodeURIComponent(no)}`;
  const nowDate = new Date(now);
  const longDay = nowDate.toLocaleDateString(f.locale === "en" ? "en-GB" : "id-ID", { timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const subtitle = `${t("subtitleTime", { date: longDay, time: f.time(nowDate) })}${data.myTaskCount ? ` · ${t("myTasks", { count: data.myTaskCount })}` : ""}`;

  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={subtitle} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
          <Kpi icon={InboxIcon} label={t("kpi.active")} value={kpi.active} note={t("kpi.activeNote", { count: extras.newThisWeek })} href={canTickets ? "/t-d02" : undefined} />
          <Kpi
            icon={Clock3Icon}
            label={t("kpi.pending")}
            value={kpi.awaitingResponse}
            note={responseRisk ? t("kpi.pendingRisk", { count: responseRisk }) : t("kpi.pendingOk")}
            noteTone={responseRisk ? "text-primary" : "text-ink-2"}
            href={canTickets ? "/t-d02?chip=pending" : undefined}
          />
          <Kpi
            icon={TriangleAlertIcon}
            label={t("kpi.breached")}
            value={breached.length}
            note={breached[0]?.ticket ? `${breached[0].ticket.number} · ${L.slaKind(breached[0].kind)}` : t("kpi.none")}
            noteTone={breached.length ? "text-primary" : "text-ink-2"}
            href={canTickets ? "/t-d02?chip=sla" : undefined}
          />
          <Kpi
            icon={FilePenLineIcon}
            label={t("kpi.scopeWaiting")}
            value={scope.count}
            note={scope.oldest ? (scope.oldest.since ? t("kpi.scopeSince", { number: scope.oldest.number, ago: f.timeAgo(scope.oldest.since) }) : scope.oldest.number) : t("kpi.none")}
            noteTone={scope.count ? "text-warning-dark" : "text-ink-2"}
          />
          {credit && (
            <Kpi icon={WalletIcon} label={t("kpi.credit")} value={f.mandays(credit.available)} note={t("kpi.creditNote", { total: f.mandays(credit.total), date: f.date(credit.period.end) })} />
          )}
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
          <Card className="flex-1 h-fit gap-[16px] p-[24px] max-xl:w-full min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
              <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{t("flow.title")}</h2>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("flow.caption")}</div>
            </div>
            {FLOW.map((s) => {
              const n = counts[s] ?? 0;
              return (
                <div key={s} className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">{s}</div>
                  <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]" title={L.status(s)}>
                    {n > 0 && <div style={{ width: `${(n / maxFlow) * 100}%` }} className={`shrink-0 h-[18px] rounded-[5px] ${STATUS_TONE_CLASS[TICKET_STATUS[s].tone].dot}`} />}
                  </div>
                  <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">{n}</div>
                </div>
              );
            })}
          </Card>
          <div className="w-full max-w-[420px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-xl:w-full">
            <Card className="h-fit shrink-0 gap-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{t("sla.title")}</h2>
                <div className="flex-1 h-[1px] flex items-start" />
                <Badge tone="red" size="sm" className="text-danger-dark">
                  {slaRisk.length}
                </Badge>
              </div>
              {slaRisk.length === 0 && <div className="text-[13px] text-ink-2">{t("sla.empty")}</div>}
              {slaRisk.map((s) => {
                const red = s.state === "breached";
                const body = (
                  <>
                    <AlarmClockIcon className={`size-[16px] shrink-0 ${red ? "text-primary" : "text-warning-dark"}`} />
                    <div className="flex-1 min-w-0 h-fit flex flex-col gap-[2px] items-start">
                      <div className="max-w-full truncate text-[13px] text-ink font-semibold">
                        {s.ticket?.number ?? "—"} · {L.slaKind(s.kind)}
                      </div>
                      <div className="max-w-full truncate text-[11px] text-ink-2 font-normal">
                        {s.ticket ? `${s.ticket.status} · ${s.ticket.title}` : ""}
                      </div>
                    </div>
                    <Badge tone={red ? "red" : "yellow"} size="sm" className={red ? "text-danger-dark" : undefined}>
                      {slaText(s).toLowerCase()}
                    </Badge>
                  </>
                );
                return s.ticket && canTickets ? (
                  <Link key={`${s.ticketId}-${s.kind}`} href={ticketHref(s.ticket.number)} className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center bg-canvas rounded-[10px] hover:bg-line-2">
                    {body}
                  </Link>
                ) : (
                  <div key={`${s.ticketId}-${s.kind}`} className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center bg-canvas rounded-[10px]">
                    {body}
                  </div>
                );
              })}
            </Card>
            <Card className="h-fit shrink-0 gap-[12px]">
              <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{t("workload.title")}</h2>
              {extras.workload.length === 0 && <div className="text-[13px] text-ink-2">{t("workload.empty")}</div>}
              {extras.workload.map((w) => (
                <div key={w.id} className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                  <Avatar name={w.name} size={28} className="ring-0" />
                  <div className="flex-1 min-w-0 h-fit flex flex-col gap-[4px] items-start">
                    <div className="w-full h-fit shrink-0 flex items-start gap-[8px]">
                      <div className="min-w-0 truncate text-[13px] text-ink font-semibold">
                        {w.name}
                        {w.level ? ` (${w.level})` : ""}
                      </div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("workload.cards", { count: w.activeCards })}</div>
                    </div>
                    <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
                      <div style={{ width: `${(w.activeCards / maxLoad) * 100}%` }} className="shrink-0 h-[6px] bg-primary rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
          <Card className="flex-1 h-fit gap-[16px] p-[24px] max-xl:w-full min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
              <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{t("intake.title")}</h2>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-fit shrink-0 h-fit flex gap-[16px] items-start">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                  <div className="size-[10px] shrink-0 bg-primary rounded-[3px]" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("intake.other")}</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                  <div className="size-[10px] shrink-0 bg-[#FCA5A5] rounded-[3px]" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("intake.cr")}</div>
                </div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
              <div className="w-full h-[150.5px] shrink-0 flex gap-[8px] items-end border-b border-line -mb-[0.5px]">
                {extras.intake14.map((d) => {
                  const total = d.cr + d.other;
                  const cr = Math.round((d.cr / maxDay) * 120);
                  const other = Math.round((d.other / maxDay) * 120);
                  return (
                    <div key={d.day} className="flex-1 h-fit flex flex-col gap-[4px] items-center" title={t("intake.tooltip", { date: f.date(d.day), other: d.other, cr: d.cr })}>
                      <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">{total}</div>
                      <div className="w-full max-w-[22px] h-fit shrink-0 flex flex-col items-start overflow-hidden rounded-[4px_4px_0px_0px]">
                        {cr > 0 && <div style={{ height: cr }} className="w-full shrink-0 bg-[#FCA5A5]" />}
                        {other > 0 && <div style={{ height: other }} className="w-full shrink-0 bg-primary" />}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                {extras.intake14.map((d) => (
                  <div key={d.day} className="text-[11px] flex-1 text-ink-3 font-normal text-center">
                    {Number(d.day.slice(8))}
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <Card className="max-w-[420px] shrink-0 h-fit gap-[12px] p-[24px] max-xl:w-full">
            <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{t("activity.title")}</h2>
            {extras.activity.length === 0 && <div className="text-[13px] text-ink-2">{t("activity.empty")}</div>}
            {extras.activity.map((a, i) => {
              const created = !a.fromStatus || a.fromStatus === "DRAFT";
              const today = f.date(a.createdAt) === f.date(now);
              const actor = a.actorName ?? system;
              return (
                <div key={`${a.createdAt}-${i}`} className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                  <Avatar name={actor} size={26} className="ring-0" />
                  <div className="text-[13px] leading-[18px] flex-1 min-w-0 text-ink font-normal">
                    {actor} {created ? t("activity.created") : t("activity.changed")}{" "}
                    {canTickets ? (
                      <Link href={ticketHref(a.number)} className="font-semibold hover:text-primary">
                        {a.number}
                      </Link>
                    ) : (
                      a.number
                    )}
                    {created ? "" : ` → ${a.toStatus}`}
                  </div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{today ? f.time(a.createdAt) : f.date(a.createdAt).slice(0, 5)}</div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </>
  );
}
