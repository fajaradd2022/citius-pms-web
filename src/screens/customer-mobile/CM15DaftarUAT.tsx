import Link from "next/link";
import { useTranslations } from "next-intl";
import { ClipboardCheckIcon, TimerIcon } from "lucide-react";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { BellButton, MoreMenuButton } from "@/components/customer-mobile/header";
import { EmptyState, ModuleChip, StatusPill } from "@/components/customer-mobile/cards";
import { useFmt } from "@/i18n/format";
import type { TicketListItem } from "@/server/services/ticket-query";
import type { UatDeadline } from "@/server/services/customer-mobile-extra";

/**
 * C-M15 · Daftar UAT
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node DoaYK), 390x844 px.
 * Data: `listTickets` status UAT + batas UAT + riwayat hasil cek (Sesuai / Belum sesuai).
 */
export type CM15Props = {
  tab: "todo" | "done";
  pending: TicketListItem[];
  deadlines: Record<number, UatDeadline>;
  done: { ticketId: number; number: string; title: string; module: string; result: "ok" | "rejected"; at: string }[];
};

export default function CM15DaftarUAT({ tab, pending, deadlines, done }: CM15Props) {
  const t = useTranslations("CM15");
  const f = useFmt();
  const chips = [
    { key: "todo", label: t("chipTodo", { count: pending.length }), href: "/c-m15" },
    { key: "done", label: t("chipDone", { count: done.length }), href: "/c-m15?tab=done" },
  ] as const;
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <h1 className="text-[24px] text-ink font-bold whitespace-nowrap">UAT</h1>
          <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">{t("subtitle")}</div>
        </div>
        <BellButton />
        <MoreMenuButton />
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start relative z-2">
        <nav aria-label={t("filter")} className="w-fit max-w-full h-fit shrink-0 flex gap-[8px] items-start overflow-x-auto no-scrollbar">
          {chips.map((c) => {
            const on = c.key === tab;
            return (
              <Link
                key={c.key}
                href={c.href}
                aria-current={on ? "page" : undefined}
                className={`w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center outline outline-offset-[-0.5px] rounded-full ${on ? "bg-primary-tint outline-primary" : "bg-surface outline-line"}`}
              >
                <div className={`text-[13px] font-medium whitespace-nowrap ${on ? "text-primary-hover" : "text-ink"}`}>{c.label}</div>
              </Link>
            );
          })}
        </nav>
        {tab === "todo" && (
          <>
            {pending.map((tk) => {
              const d = deadlines[tk.id];
              return (
                <Link key={tk.id} href={`/c-m09?no=${encodeURIComponent(tk.number)}`} className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] hover:bg-canvas/60">
                  <div className="w-full h-fit shrink-0 flex gap-[8px] items-center min-w-0">
                    <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">{tk.number}</div>
                    <ModuleChip name={tk.module} />
                    <div className="flex-1 h-[1px] flex items-start" />
                    <StatusPill status={tk.status} size="sm" />
                  </div>
                  <div className="text-[15px] leading-[20px] w-full text-ink font-semibold break-words">{tk.title}</div>
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("readySince", { date: f.date(d?.startedAt ?? tk.updatedAt) })}</div>
                  {d && (
                    <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full overflow-hidden">
                      <div className={`shrink-0 h-[6px] rounded-full ${d.daysLeft <= 1 ? "bg-warning" : "bg-info"}`} style={{ width: `${Math.round(d.progress * 100)}%` }} />
                    </div>
                  )}
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <TimerIcon className="size-[13px] shrink-0 text-warning-dark" />
                    <div className="text-[12px] text-warning-dark font-semibold min-w-0 truncate">{d ? (d.daysLeft > 0 ? t("daysLeft", { count: d.daysLeft }) : t("dueToday")) : t("noResponseOk")}</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className={buttonClass("primary", "sm")}>{t("start")}</div>
                  </div>
                </Link>
              );
            })}
            {pending.length === 0 && <EmptyState icon={ClipboardCheckIcon} title={t("emptyTodo")} body={t("emptyTodoBody")} />}
          </>
        )}
        {(tab === "done" || done.length > 0) && (
          <>
            {tab === "todo" && <div className="text-[14px] text-ink font-bold whitespace-nowrap pt-[4px]">{t("doneHeading")}</div>}
            {done.map((u) => (
              <Link key={`${u.ticketId}-${u.at}`} href={`/c-m07?no=${encodeURIComponent(u.number)}`} className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] hover:bg-canvas/60">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[11px] text-ink-2 font-bold whitespace-nowrap">
                    {u.number} · {f.date(u.at)}
                  </div>
                  <div className="text-[13px] leading-[18px] w-full text-ink font-medium break-words">{u.title}</div>
                </div>
                {u.result === "ok" ? (
                  <Badge tone="green" size="sm" dot>
                    {t("ok")}
                  </Badge>
                ) : (
                  <Badge tone="red" size="sm" className="text-danger-dark">
                    <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                    {t("notOk")}
                  </Badge>
                )}
              </Link>
            ))}
            {tab === "done" && done.length === 0 && <EmptyState icon={ClipboardCheckIcon} title={t("emptyDone")} />}
          </>
        )}
      </div>
      <div className="w-full flex-1 flex items-start relative z-3" />
      <CustomerTabBar active="UAT" />
    </div>
  );
}
