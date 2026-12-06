import { CalendarDaysIcon, CalendarIcon, CircleCheckIcon, TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Card } from "@/components/ui/card";
import { TaskTable } from "@/components/team/TaskTable";
import { fmtDate } from "@/lib/labels";
import type { TaskItem } from "@/server/services/reports";

/**
 * T-D06 · Tugas Saya
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node j3NRh), 1440x770 px.
 * Data: `myTasks` (PRD §9.6 - kartu di-assign, tiket menunggu layer saya, MoU) + `myDoneThisWeek`.
 */
export type TD06Props = { items: TaskItem[]; doneThisWeek: number; userLabel: string; now: string };

function Stat({ icon: Icon, tone, value, label }: { icon: typeof CalendarIcon; tone: string; value: number; label: string }) {
  return (
    <Card as="div" className="flex-1 min-w-[180px] h-fit flex-row gap-[12px] p-[16px] items-center">
      <div className={`size-[40px] shrink-0 flex justify-center items-center rounded-[10px] ${tone}`}>
        <Icon className="size-[18px] shrink-0" />
      </div>
      <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
        <div className="text-[22px] text-ink font-bold whitespace-nowrap">{value}</div>
        <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{label}</div>
      </div>
    </Card>
  );
}

export default function TD06TugasSaya({ items, doneThisWeek, userLabel, now }: TD06Props) {
  const t = useTranslations("TD06");
  const nowDate = new Date(now);
  const weekEnd = nowDate.getTime() + 7 * 86_400_000;
  const late = items.filter((t) => t.state === "breached").length;
  const today = items.filter((t) => t.state !== "breached" && t.dueAt && fmtDate(t.dueAt) === fmtDate(nowDate)).length;
  const week = items.filter((t) => t.state !== "breached" && t.dueAt && new Date(t.dueAt).getTime() <= weekEnd).length;
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle", { user: userLabel })} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
        <div className="w-full h-fit shrink-0 flex gap-[12px] items-start flex-wrap">
          <Stat icon={TriangleAlertIcon} tone="bg-primary-tint text-danger-dark" value={late} label={t("stats.late")} />
          <Stat icon={CalendarIcon} tone="bg-warning-tint text-warning-dark" value={today} label={t("stats.today")} />
          <Stat icon={CalendarDaysIcon} tone="bg-info-tint text-info-dark" value={week} label={t("stats.week")} />
          <Stat icon={CircleCheckIcon} tone="bg-success-tint text-success-dark" value={doneThisWeek} label={t("stats.doneWeek")} />
        </div>
        <Card as="div" padded={false} className="h-fit shrink-0">
          <TaskTable items={items} now={now} />
        </Card>
      </div>
    </>
  );
}
