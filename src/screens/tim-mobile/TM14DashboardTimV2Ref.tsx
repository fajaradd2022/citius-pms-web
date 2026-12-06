import Link from "next/link";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import {
  BellIcon,
  BriefcaseIcon,
  ChartNoAxesColumnIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  CoinsIcon,
  EllipsisVerticalIcon,
  FilePenLineIcon,
  FlagIcon,
  HourglassIcon,
  InboxIcon,
  KanbanIcon,
  LayoutGridIcon,
  ListChecksIcon,
  RocketIcon,
  SearchIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SquareKanbanIcon,
  TimerIcon,
  TriangleAlertIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import { TimTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { initialsOf, teamMobileHref } from "@/components/team-mobile/TasksLinks";
import { useTeamText } from "@/components/team-mobile/useTeamText";
import type { teamDashboard } from "@/server/services/reports";

/**
 * T-M14 · Dashboard Tim v2 (ref)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node i7KYIf), 390x1128 px.
 * Data: `teamDashboard` - KPI tiket, SLA berisiko, kredit (bila punya izin), Tugas Saya.
 */
type Dashboard = Awaited<ReturnType<typeof teamDashboard>>;
export type DashboardAccess = { tickets: boolean; myTasks: boolean; board: boolean; mou: boolean; credit: boolean; release: boolean; reports: boolean };

/** Tiket di tahap awal dibuka di layar triage, sisanya di detail diskusi. */
const ticketHref = (number: string, status: string) => `${status === "NEW" || status === "TRIAGE" || status === "ANALYSIS" ? "/t-m06" : "/t-m17"}?no=${encodeURIComponent(number)}`;

type Attention = { key: string; href: string; tone: "danger" | "warning" | "info"; chip: string; code: string; title: string; left: string; flag: string; note: string; cta: string; icon: LucideIcon };

const TONE = {
  danger: { head: "bg-primary-tint", chip: "bg-primary", code: "text-danger-dark", icon: "text-primary" },
  warning: { head: "bg-warning-tint", chip: "bg-warning", code: "text-warning-dark", icon: "text-warning" },
  info: { head: "bg-info-tint", chip: "bg-info", code: "text-info-dark", icon: "text-info" },
};

function QuickItem({ href, icon: Icon, label, badge }: { href: string; icon: LucideIcon; label: string; badge?: number }) {
  return (
    <Link href={href} className="h-fit flex flex-col gap-[7px] items-center min-w-0">
      <div className="w-full h-[64px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px] relative">
        <Icon className="size-[24px] shrink-0 relative z-0 text-primary" />
        {!!badge && (
          <div className="w-fit h-[18px] absolute right-[6px] top-[6px] flex px-[6px] justify-center items-center bg-primary outline-[2px] outline-white outline-offset-[-1px] rounded-full z-1">
            <div className="text-[10px] text-white font-bold whitespace-nowrap">{badge > 99 ? "99+" : badge}</div>
          </div>
        )}
      </div>
      <div className="text-[11px] leading-[14px] w-full text-ink font-medium text-center">{label}</div>
    </Link>
  );
}

function Stat({ icon: Icon, value, label, tone, last }: { icon: LucideIcon; value: string; label: string; tone: string; last?: boolean }) {
  return (
    <div className={`flex-1 h-fit flex flex-col gap-[4px] items-center min-w-0 ${last ? "" : "border-r border-line-2 -mr-[0.5px]"}`}>
      <div className="size-[34px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-full">
        <Icon className="size-[16px] shrink-0 text-ink-2" />
      </div>
      <div className={`text-[15px] font-bold whitespace-nowrap ${tone}`}>{value}</div>
      <div className="w-full truncate px-[2px] text-center text-[11px] text-ink-2 font-normal">{label}</div>
    </div>
  );
}

export default function TM14DashboardTimV2Ref({ data: d, userName, roleLabel, unread, access }: { data: Dashboard; userName: string; roleLabel: string; unread: number; access: DashboardAccess }) {
  const t = useTranslations("TM14");
  const f = useFmt();
  const L = useLabels();
  const tt = useTeamText();
  const risk = d.slaRisk.filter((b) => b.ticket);
  const breached = d.slaRisk.filter((b) => b.state === "breached").length;
  const first = risk[0];

  const attention: Attention[] = [
    ...risk.map((b): Attention => {
      const k = b.ticket!;
      return {
        key: `sla-${b.ticketId}-${b.kind}`,
        href: ticketHref(k.number, k.status),
        tone: b.state === "breached" ? "danger" : "warning",
        chip: L.priority(k.priority),
        code: k.number,
        title: `${L.slaKind(b.kind)} · ${k.title}`,
        left: tt.remaining(b.remainingMinutes),
        flag: k.status,
        note: b.state === "breached" ? t("slaBreached") : t("slaWarn"),
        cta: b.kind === "response" ? t("ctaRespond") : t("ctaOpen"),
        icon: TimerIcon,
      };
    }),
    ...d.myTasks
      .filter((k) => !risk.some((b) => k.subtitle === b.ticket!.number))
      .map((k): Attention => ({
        key: `task-${k.key}`,
        href: teamMobileHref(k.href) ?? "/t-m01",
        tone: k.state === "breached" ? "danger" : k.state === "warn" ? "warning" : "info",
        chip: t(`kind.${k.kind}`),
        code: k.kind === "card" ? (k.subtitle.split(" · ")[0] ?? "") : tt.taskSubtitle(k.subtitle),
        title: tt.taskTitle(k),
        left: k.dueAt ? tt.remaining(Math.round((new Date(k.dueAt).getTime() - Date.now()) / 60_000)) : t("noDue"),
        flag: k.kind === "card" ? tt.column(k.subtitle.split(" · ")[1] ?? "Board") : k.kind === "mou" ? "MoU" : t("task"),
        note: tt.taskAction(k.action),
        cta: k.kind === "card" ? t("ctaWork") : t("ctaOpen"),
        icon: k.kind === "card" ? SquareKanbanIcon : k.kind === "mou" ? FilePenLineIcon : ListChecksIcon,
      })),
  ].slice(0, 10);

  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[6px] px-[16px] pb-[12px] items-center">
        <Link href="/t-m07" aria-label={t("account")} className="size-[42px] shrink-0 flex justify-center items-center bg-primary rounded-full">
          <div className="text-[14px] text-white font-bold whitespace-nowrap">{initialsOf(userName)}</div>
        </Link>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="w-full truncate text-[18px] text-ink font-bold whitespace-nowrap">{t("hello", { name: userName.split(/\s+/)[0] })}</div>
          <div className="max-w-full h-fit shrink-0 flex gap-[4px] items-center">
            <BriefcaseIcon className="size-[13px] shrink-0 text-primary" />
            <div className="min-w-0 truncate text-[12px] text-ink-2 font-medium whitespace-nowrap">{roleLabel}</div>
          </div>
        </div>
        <Link href="/t-m16" aria-label={unread ? t("notificationsUnread", { count: unread }) : t("notifications")} className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <BellIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
          {unread > 0 && <div className="size-[9px] absolute left-[23px] top-[9px] bg-primary outline-[2px] outline-white outline-offset-[-1px] rounded-[50%] z-1" />}
        </Link>
        <Link href="/t-m08" aria-label={t("more")} className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Search Wrap */}
      {access.tickets && (
        <div className="w-full h-fit shrink-0 flex px-[16px] pb-[16px] items-start">
          <form action="/t-m02" role="search" className="flex-1 h-[46px] flex gap-[10px] pr-[8px] pl-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0 focus-within:outline-primary">
            <SearchIcon className="size-[18px] shrink-0 text-ink-3" />
            <input type="hidden" name="view" value="all" />
            <input name="q" type="search" minLength={3} placeholder={t("searchPlaceholder")} aria-label={t("search")} className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-3" />
            <Link href="/t-m02" aria-label={t("filter")} className="size-[32px] shrink-0 flex justify-center items-center bg-line-2 rounded-[8px]">
              <SlidersHorizontalIcon className="size-[16px] shrink-0 text-ink" />
            </Link>
          </form>
        </div>
      )}
      {/* Hero Wrap */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] px-[16px] pb-[20px] items-center">
        <div className="w-full h-[196px] shrink-0 [background-image:linear-gradient(72.459deg,_#B91C1C_9.399%,_#DC2626_58.12%,_#EF4444_90.601%)] bg-no-repeat bg-[length:100%_100%] rounded-[18px] overflow-hidden relative">
          <div className="size-[210px] absolute right-[-52px] top-[-30px] bg-surface/8 rounded-[50%] z-0" />
          <div className="size-[110px] absolute right-[-2px] top-[20px] bg-surface/12 rounded-[50%] z-1" />
          <div className="size-[66px] shadow-[0px_8px_20px_#7F1D1D40] absolute right-[20px] top-[42px] flex justify-center items-center bg-surface rounded-full z-2">
            {risk.length ? <TimerIcon className="size-[32px] shrink-0 text-primary" /> : <ShieldCheckIcon className="size-[32px] shrink-0 text-success" />}
          </div>
          <div className="h-fit absolute left-[18px] right-[96px] top-[18px] flex flex-col gap-[6px] items-start z-3">
            <div className="text-[12px] text-[#FECACA] font-semibold whitespace-nowrap">{risk.length ? (breached ? t("heroBreached") : t("heroWarn")) : t("heroOk")}</div>
            <div className="text-[22px] leading-[25px] text-white font-extrabold tracking-[-0.4px] whitespace-nowrap">
              {risk.length ? (
                <>
                  {t("heroRisk1", { count: risk.length })}
                  <br />
                  {t("heroRisk2")}
                </>
              ) : (
                <>
                  {t("heroNone1")}
                  <br />
                  {t("heroNone2")}
                </>
              )}
            </div>
            {first && (
              <div className="max-w-full h-fit shrink-0 flex gap-[6px] items-center">
                <CircleCheckIcon className="size-[13px] shrink-0 text-[#FECACA]" />
                <div className="min-w-0 truncate text-[12px] text-white font-normal whitespace-nowrap">
                  {first.ticket!.number} {tt.remaining(first.remainingMinutes).toLowerCase()}
                </div>
              </div>
            )}
            <div className="max-w-full h-fit shrink-0 flex gap-[6px] items-center">
              <CircleCheckIcon className="size-[13px] shrink-0 text-[#FECACA]" />
              <div className="min-w-0 truncate text-[12px] text-white font-normal whitespace-nowrap">
                {d.kpi.awaitingResponse ? t("awaiting", { count: d.kpi.awaitingResponse }) : t("allResponded")}
              </div>
            </div>
          </div>
          <div className="h-fit absolute left-[18px] right-[18px] top-[146px] flex gap-[8px] items-start z-4">
            {access.tickets && (
              <Link
                href={first ? ticketHref(first.ticket!.number, first.ticket!.status) : "/t-m02?view=action"}
                className="flex-1 h-[36px] flex gap-[6px] justify-center items-center bg-surface rounded-full min-w-0"
              >
                <ZapIcon className="size-[15px] shrink-0 text-primary" />
                <div className="truncate text-[13px] text-primary font-bold whitespace-nowrap">{first ? t("respondNow") : t("openInbox")}</div>
              </Link>
            )}
            {access.board && (
              <Link href="/t-m03" className="flex-1 h-[36px] flex gap-[6px] justify-center items-center outline-[1.2px] outline-white/70 outline-offset-[-0.6px] rounded-full min-w-0">
                <KanbanIcon className="size-[15px] shrink-0 text-white" />
                <div className="truncate text-[13px] text-white font-semibold whitespace-nowrap">{t("openBoard")}</div>
              </Link>
            )}
          </div>
        </div>
      </div>
      {/* Menu Cepat Section */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pb-[22px] items-start">
        <div className="w-full h-fit shrink-0 flex px-[16px] items-center">
          <div className="text-[16px] flex-1 text-ink font-bold">{t("quickMenu")}</div>
          <Link href="/t-m08" className="w-fit shrink-0 h-fit flex gap-[2px] items-center">
            <div className="text-[13px] text-primary font-semibold whitespace-nowrap">{t("all")}</div>
            <ChevronRightIcon className="size-[14px] shrink-0 text-primary" />
          </Link>
        </div>
        <div className="w-full h-fit shrink-0 grid grid-cols-4 gap-x-[10px] gap-y-[14px] px-[16px]">
          {access.tickets && <QuickItem href="/t-m02?view=action" icon={InboxIcon} label={t("q.newTickets")} badge={d.kpi.awaitingResponse} />}
          {access.myTasks && <QuickItem href="/t-m01" icon={ListChecksIcon} label={t("q.myTasks")} badge={d.myTaskCount} />}
          {access.board && <QuickItem href="/t-m03" icon={KanbanIcon} label={t("q.board")} />}
          {access.mou && <QuickItem href="/t-m09" icon={FilePenLineIcon} label={t("q.mou")} />}
          {access.credit && <QuickItem href="/t-m10" icon={CoinsIcon} label={t("q.credit")} />}
          {access.release && <QuickItem href="/t-m11" icon={RocketIcon} label={t("q.release")} />}
          {access.reports && <QuickItem href="/t-m13" icon={ChartNoAxesColumnIcon} label={t("q.reports")} />}
          <QuickItem href="/t-m08" icon={LayoutGridIcon} label={t("q.more")} />
        </div>
      </div>
      {/* Perlu Perhatian Section */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pb-[22px] items-start">
        <div className="w-full h-fit shrink-0 flex px-[16px] items-center">
          <div className="text-[16px] flex-1 text-ink font-bold">{t("attention")}</div>
          {access.myTasks && (
            <Link href="/t-m01" className="w-fit shrink-0 h-fit flex gap-[2px] items-center">
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">{t("seeAll")}</div>
              <ChevronRightIcon className="size-[14px] shrink-0 text-primary" />
            </Link>
          )}
        </div>
        {attention.length === 0 ? (
          <div className="w-full px-[16px]">
            <div className="w-full flex items-center gap-[10px] rounded-[16px] bg-surface p-[16px] outline outline-line outline-offset-[-0.5px]">
              <ShieldCheckIcon className="size-[20px] shrink-0 text-success" />
              <div className="text-[13px] text-ink-2">{t("attentionEmpty")}</div>
            </div>
          </div>
        ) : (
          <div className="w-full h-fit shrink-0 flex gap-[12px] px-[16px] items-start overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-px-[16px] min-w-0 max-w-full">
            {attention.map((a) => {
              const tone = TONE[a.tone];
              return (
                <Link key={a.key} href={a.href} className="w-[232px] shrink-0 h-fit flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px] overflow-hidden snap-start">
                  <div className={`w-full h-[86px] shrink-0 ${tone.head} relative`}>
                    <div className="size-[120px] absolute left-[140px] top-[-20px] bg-surface/40 rounded-[50%] z-0" />
                    <div className="size-[48px] absolute left-[170px] top-[18px] flex justify-center items-center bg-surface rounded-full z-1">
                      <a.icon className={`size-[22px] shrink-0 ${tone.icon}`} />
                    </div>
                    <div className={`w-fit h-[22px] absolute left-[12px] top-[12px] flex px-[8px] items-center ${tone.chip} rounded-[6px] z-2`}>
                      <div className="text-[11px] text-white font-bold whitespace-nowrap">{a.chip}</div>
                    </div>
                    <div className={`max-w-[150px] truncate text-[12px] absolute left-[12px] top-[52px] ${tone.code} font-semibold whitespace-nowrap z-3`}>{a.code}</div>
                  </div>
                  <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[12px] items-start">
                    <div className="line-clamp-2 min-h-[40px] text-[14px] leading-[20px] w-full text-ink font-bold">{a.title}</div>
                    <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                      <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                        <HourglassIcon className="size-[13px] shrink-0 text-ink-2" />
                        <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{a.left}</div>
                      </div>
                      <div className="min-w-0 h-fit flex gap-[4px] items-center">
                        <FlagIcon className="size-[13px] shrink-0 text-ink-2" />
                        <div className="truncate text-[12px] text-ink-2 font-normal whitespace-nowrap">{a.flag}</div>
                      </div>
                    </div>
                    <div className="max-w-full h-fit shrink-0 flex gap-[5px] items-center">
                      {a.tone === "info" ? <ShieldCheckIcon className="size-[13px] shrink-0 text-success" /> : <TriangleAlertIcon className={`size-[13px] shrink-0 ${a.tone === "danger" ? "text-primary" : "text-warning"}`} />}
                      <div className={`truncate text-[11px] font-medium whitespace-nowrap ${a.tone === "info" ? "text-success-dark" : a.tone === "danger" ? "text-danger-dark" : "text-warning-dark"}`}>{a.note}</div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex pt-[4px] items-center">
                      <div className="text-[11px] flex-1 text-ink-3 font-normal">{t("tapForDetail")}</div>
                      <div className="w-fit shrink-0 h-[30px] flex px-[14px] justify-center items-center bg-primary rounded-[8px]">
                        <div className="text-[12px] text-white font-bold whitespace-nowrap">{a.cta}</div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
      {/* Ringkasan Wrap */}
      <div className="w-full h-fit shrink-0 flex px-[16px] pb-[16px] items-start">
        <div className="flex-1 h-fit flex py-[14px] px-[6px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px] min-w-0">
          <Stat icon={InboxIcon} value={String(d.kpi.awaitingResponse)} label={t("stat.new")} tone="text-warning-dark" />
          <Stat icon={TriangleAlertIcon} value={String(breached)} label={t("stat.breached")} tone="text-primary" />
          <Stat icon={SquareKanbanIcon} value={String(d.kpi.inDev)} label={t("stat.inDev")} tone="text-ink" last={!d.credit} />
          {d.credit && <Stat icon={CoinsIcon} value={f.mandays(d.credit.available)} label={t("stat.credit")} tone="text-success-dark" last />}
        </div>
      </div>
      <TimTabBar active="Dashboard" />
    </div>
  );
}
