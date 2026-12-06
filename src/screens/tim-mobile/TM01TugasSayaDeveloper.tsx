import Link from "next/link";
import { useTranslations } from "next-intl";
import { BellIcon, CalendarIcon, EllipsisVerticalIcon, FilePenLineIcon, ListChecksIcon, SquareKanbanIcon, TicketIcon, TimerIcon } from "lucide-react";
import { TimTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { initialsOf, teamMobileHref } from "@/components/team-mobile/TasksLinks";
import { useTeamText } from "@/components/team-mobile/useTeamText";
import { fmtIso } from "@/lib/labels";
import type { TaskItem } from "@/server/services/reports";

/**
 * T-M01 · Tugas Saya (Developer)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node Lva5q), 390x898 px.
 * Data: `myTasks` (PRD §9.6) - kartu yang di-assign + tiket/MoU sesuai level, urut sisa SLA / tenggat.
 */
export type TasksTab = "all" | "card" | "ticket";

const KIND: Record<TaskItem["kind"], { chip: string; text: string; icon: typeof TicketIcon }> = {
  card: { chip: "bg-purple-tint", text: "text-[#5B21B6]", icon: SquareKanbanIcon },
  ticket: { chip: "bg-info-tint", text: "text-info-dark", icon: TicketIcon },
  mou: { chip: "bg-warning-tint", text: "text-warning-dark", icon: FilePenLineIcon },
};

const BORDER: Record<TaskItem["state"], string> = {
  breached: "border-primary",
  warn: "border-[#F97316]",
  ok: "border-success",
  paused: "border-line-strong",
  none: "border-line-strong",
};

const isToday = (iso: string | null, now: Date) => !!iso && fmtIso(iso) === fmtIso(now);

function TaskCard({ t, now }: { t: TaskItem; now: Date }) {
  const tr = useTranslations("TM01");
  const tt = useTeamText();
  const k = KIND[t.kind];
  const href = teamMobileHref(t.href) ?? "/t-m01";
  const late = t.state === "breached";
  const remaining = t.dueAt ? Math.round((new Date(t.dueAt).getTime() - now.getTime()) / 60_000) : null;
  return (
    <Link href={href} className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
      <div className={`w-full h-fit shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] ${BORDER[t.state]} -ml-[2px]`}>
        <div className="w-full h-fit shrink-0 flex gap-[6px] items-center min-w-0">
          <Badge size="sm" className={`${k.chip} ${k.text}`}>
            {tr(`kind.${t.kind}`)}
          </Badge>
          <div className="min-w-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
            <div className="truncate text-[11px] text-ink-soft font-semibold whitespace-nowrap">{tt.taskAction(t.action)}</div>
          </div>
          <div className="flex-1 h-[1px] flex items-start" />
          {remaining != null && (t.state === "breached" || t.state === "warn") && (
            <Badge tone={late ? "red" : "yellow"} size="sm" className={late ? "text-danger-dark" : undefined}>
              <TimerIcon className="size-[12px] shrink-0" />
              {tt.remaining(remaining)}
            </Badge>
          )}
          {t.state === "paused" && (
            <Badge tone="gray" size="sm" className="text-ink-2">
              {tr("paused")}
            </Badge>
          )}
        </div>
        <div className="text-[13px] leading-[18px] w-full text-ink font-semibold break-words">{tt.taskTitle(t)}</div>
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-center min-w-0">
          <k.icon className="size-[12px] shrink-0 text-ink-3" />
          <div className="min-w-0 flex-1 truncate text-[11px] text-ink-2 font-semibold">{tt.taskSubtitle(t.subtitle)}</div>
          {t.dueAt && (
            <div className={`w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px] ${late ? "bg-primary-tint" : ""}`}>
              <CalendarIcon className={`size-[12px] shrink-0 ${late ? "text-primary" : "text-ink-3"}`} />
              <div className={`text-[11px] font-semibold whitespace-nowrap ${late ? "text-primary" : "text-ink-2"}`}>{tt.shortDay(t.dueAt)}</div>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

function Section({ title, items, now }: { title: string; items: TaskItem[]; now: Date }) {
  if (!items.length) return null;
  return (
    <>
      <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
        <div className="text-[16px] text-ink font-bold whitespace-nowrap">{title}</div>
        <div className="text-[12px] text-ink-3 font-medium">{items.length}</div>
        <div className="flex-1 h-[1px] flex items-start" />
      </div>
      {items.map((t) => (
        <TaskCard key={t.key} t={t} now={now} />
      ))}
    </>
  );
}

/** Header sapaan + isi daftar tugas - dipakai juga sebagai latar T-M08 (menu ⋮). */
export function TasksContent({ tasks, userName, tab, menuHref = "/t-m08" }: { tasks: TaskItem[]; userName: string; tab: TasksTab; menuHref?: string }) {
  const t = useTranslations("TM01");
  const tt = useTeamText();
  const now = new Date();
  const counts = { all: tasks.length, card: tasks.filter((t) => t.kind === "card").length, ticket: tasks.filter((t) => t.kind !== "card").length };
  const shown = tab === "all" ? tasks : tab === "card" ? tasks.filter((t) => t.kind === "card") : tasks.filter((t) => t.kind !== "card");
  const late = shown.filter((t) => t.state === "breached");
  const today = shown.filter((t) => t.state !== "breached" && isToday(t.dueAt, now));
  const rest = shown.filter((t) => t.state !== "breached" && !isToday(t.dueAt, now));
  const firstName = userName.split(/\s+/)[0] ?? userName;
  const segs: { key: TasksTab; label: string }[] = [
    { key: "all", label: t("tabs.all", { count: counts.all }) },
    { key: "card", label: t("tabs.card", { count: counts.card }) },
    { key: "ticket", label: t("tabs.ticket", { count: counts.ticket }) },
  ];
  return (
    <>
      {/* Greeting Header */}
      <div className="w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[20px] pb-[4px] items-center">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{tt.today(now)}</div>
          <div className="w-full truncate text-[24px] text-ink font-bold whitespace-nowrap">{t("hello", { name: firstName })}</div>
        </div>
        <Link href="/t-m16" aria-label={t("notifications")} className="size-[40px] shrink-0 flex justify-center items-center rounded-full">
          <BellIcon className="size-[18px] shrink-0 text-ink-2" />
        </Link>
        <Link href="/t-m07" aria-label={t("account")} className="size-[40px] shrink-0 flex justify-center items-center bg-purple rounded-full">
          <div className="text-[15px] text-white font-semibold whitespace-nowrap">{initialsOf(userName)}</div>
        </Link>
        <Link href={menuHref} aria-label={t("more")} className="size-[40px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-full">
          <EllipsisVerticalIcon className="size-[18px] shrink-0 text-ink" />
        </Link>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Summary */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
          <div className="flex-1 h-fit flex flex-col gap-[2px] p-[12px] items-start bg-info-tint rounded-[12px] min-w-0">
            <div className="text-[22px] text-info-dark font-bold whitespace-nowrap">{tasks.filter((t) => t.state !== "breached" && isToday(t.dueAt, now)).length}</div>
            <div className="text-[12px] text-info-dark font-semibold whitespace-nowrap">{t("today")}</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[2px] p-[12px] items-start bg-primary-tint rounded-[12px] min-w-0">
            <div className="text-[22px] text-danger-dark font-bold whitespace-nowrap">{tasks.filter((t) => t.state === "breached").length}</div>
            <div className="text-[12px] text-danger-dark font-semibold whitespace-nowrap">{t("late")}</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[2px] p-[12px] items-start bg-purple-tint rounded-[12px] min-w-0">
            <div className="text-[22px] text-[#5B21B6] font-bold whitespace-nowrap">{tasks.filter((t) => t.state === "warn").length}</div>
            <div className="text-[12px] text-[#5B21B6] font-semibold whitespace-nowrap">{t("warn")}</div>
          </div>
        </div>
        {/* Segment */}
        <nav aria-label={t("tabsLabel")} className="w-full h-fit shrink-0 flex gap-[4px] p-[4px] items-start bg-line-2 rounded-[12px]">
          {segs.map((s) => (
            <Link
              key={s.key}
              href={s.key === "all" ? "/t-m01" : `/t-m01?tab=${s.key}`}
              replace
              scroll={false}
              aria-current={tab === s.key ? "page" : undefined}
              className={`flex-1 h-[34px] flex justify-center items-center rounded-[9px] min-w-0 ${tab === s.key ? "bg-surface" : ""}`}
            >
              <div className={`truncate text-[13px] whitespace-nowrap ${tab === s.key ? "text-ink font-semibold" : "text-ink-2 font-medium"}`}>{s.label}</div>
            </Link>
          ))}
        </nav>
        {shown.length === 0 ? (
          <Card as="div" className="items-center gap-[8px] px-[16px] py-[32px] text-center">
            <ListChecksIcon className="size-[28px] text-ink-3" />
            <div className="text-[14px] font-semibold text-ink">{t("emptyTitle")}</div>
            <div className="text-[12px] text-ink-2">{t("emptyBody")}</div>
          </Card>
        ) : (
          <>
            <Section title={t("late")} items={late} now={now} />
            <Section title={t("today")} items={today} now={now} />
            <Section title={t("next")} items={rest} now={now} />
          </>
        )}
      </div>
    </>
  );
}

export default function TM01TugasSayaDeveloper({ tasks, userName, tab }: { tasks: TaskItem[]; userName: string; tab: TasksTab }) {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      <TasksContent tasks={tasks} userName={userName} tab={tab} />
      <TimTabBar active="Tugas" />
    </div>
  );
}
