import { CalendarIcon, SquareCheckIcon, TicketIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Avatar, LabelPill, SlaPill } from "@/components/team/ui";
import { useFmt } from "@/i18n/format";
import type { getBoard } from "@/server/services/board";

/** Tampilan kartu Kanban (PRD §9.3) - mengikuti mockup T-D04. */
export type BoardData = Awaited<ReturnType<typeof getBoard>>;
export type BoardColumn = BoardData["columns"][number];
export type BoardCardData = BoardColumn["cards"][number];

export const PRIORITY_EDGE = { CRITICAL: "border-primary", HIGH: "border-[#F97316]", NORMAL: "border-line-strong" } as const;

type Tr = (key: string, values?: Record<string, string | number>) => string;

function dueText(card: BoardCardData, systemKey: string | null, t: Tr, f: ReturnType<typeof useFmt>) {
  const shortDate = (d: string) => f.longDate(d).replace(/ \d{4}$/, "");
  if (systemKey === "done") {
    if (card.terminated) return { text: t("terminated"), late: false };
    if (card.ticketStatus === "READY_RELEASE") return { text: t("awaitingRelease"), late: false };
    if (card.ticketStatus === "CLOSED") return { text: t("done"), late: false };
  }
  if (systemKey === "uat" && card.sla?.kind === "uat") return { text: t("uatUntil", { date: shortDate(new Date(card.sla.dueAt).toISOString()) }), late: card.sla.state === "breached" };
  if (!card.dueDate) return null;
  const late = systemKey !== "done" && card.dueDate < new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  return { text: shortDate(card.dueDate), late };
}

export function BoardCardView({ card, systemKey, dragging = false }: { card: BoardCardData; systemKey: string | null; dragging?: boolean }) {
  const t = useTranslations("board.card");
  const f = useFmt();
  const due = dueText(card, systemKey, t as Tr, f);
  const done = card.checklist && card.checklist.total > 0 && card.checklist.done === card.checklist.total;
  const labels = card.labels.filter((l) => l !== "Dihentikan");
  return (
    <div
      className={`w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden ${
        dragging ? "shadow-[0px_16px_30px_#1118272E] rotate-[-2deg]" : "shadow-[0px_1px_2px_#1118270D]"
      } ${card.terminated ? "opacity-80" : ""}`}
    >
      <div className={`w-full h-fit flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] ${PRIORITY_EDGE[card.priority]}`}>
        <div className="w-full h-fit shrink-0 flex gap-[6px] items-center flex-wrap">
          {labels.slice(0, 3).map((l) => (
            <LabelPill key={l} label={l} />
          ))}
          {card.terminated && <LabelPill label="Dihentikan" />}
          <div className="flex-1 h-[1px] flex items-start" />
          {card.sla && systemKey !== "done" && <SlaPill sla={card.sla} icon />}
        </div>
        <div className="text-[13px] leading-[18px] w-full text-ink font-semibold text-left">{card.title}</div>
        {card.ticketNumber && (
          <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
            <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
            <span className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">{card.ticketNumber}</span>
            {card.mandays && <span className="text-[11px] text-ink-2 font-normal whitespace-nowrap">· {f.mandays(card.mandays)}</span>}
          </div>
        )}
        {card.checklist && card.checklist.total > 0 && (
          <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
            <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
              <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
              <span className="text-[11px] text-ink-2 font-normal whitespace-nowrap">
                {card.checklist.done}/{card.checklist.total}
              </span>
            </div>
            <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
              <div style={{ width: `${(card.checklist.done / card.checklist.total) * 100}%` }} className={`shrink-0 h-[4px] rounded-full ${done ? "bg-success" : "bg-info"}`} />
            </div>
          </div>
        )}
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
          <div className="w-fit shrink-0 h-fit flex -space-x-[6px] items-start">
            {card.assignees.slice(0, 4).map((a) => (
              <Avatar key={a.id} name={a.name} size={24} />
            ))}
            {card.assignees.length === 0 && <span className="text-[11px] text-ink-3">{t("noAssignee")}</span>}
          </div>
          <div className="flex-1 h-[1px] flex items-start" />
          {due && (
            <div className={`w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px] ${due.late ? "bg-primary-tint" : ""}`}>
              <CalendarIcon className={`size-[12px] shrink-0 ${due.late ? "text-primary" : "text-ink-3"}`} />
              <span className={`text-[11px] font-semibold whitespace-nowrap ${due.late ? "text-primary" : "text-ink-2"}`}>{due.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
