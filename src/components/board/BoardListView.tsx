"use client";

import { useTranslations } from "next-intl";
import { Avatar, LabelPill, SlaPill, useColumnName } from "@/components/team/ui";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import type { BoardData } from "./BoardCard";

/** Tampilan alternatif "List" board (PRD §9.4, desktop) - semua kartu dalam satu tabel. */
const COLS = [
  { key: "title", w: "flex-1 min-w-[240px]" },
  { key: "ticket", w: "w-[120px]" },
  { key: "column", w: "w-[140px]" },
  { key: "labels", w: "w-[200px]" },
  { key: "priority", w: "w-[90px]" },
  { key: "assignee", w: "w-[150px]" },
  { key: "due", w: "w-[110px]" },
  { key: "checklist", w: "w-[90px]" },
  { key: "sla", w: "w-[150px]" },
];

export function BoardListView({ board, onOpen }: { board: BoardData; onOpen: (id: number) => void }) {
  const t = useTranslations("board.list");
  const L = useLabels();
  const f = useFmt();
  const columnName = useColumnName();
  const rows = board.columns.flatMap((c) => c.cards.map((card) => ({ card, column: c })));
  return (
    <div className="w-full px-[24px] pb-[24px]">
      <div className="w-full overflow-x-auto rounded-[12px] bg-surface outline outline-offset-[-0.5px] outline-line">
        <div role="table" aria-label={t("label")} className="min-w-[1280px]">
          <div role="row" className="flex h-[41px] border-b border-line bg-canvas">
            {COLS.map((c) => (
              <div key={c.key} role="columnheader" className={`${c.w} flex shrink-0 items-center px-[12px] text-[11px] font-bold uppercase tracking-[0.4px] text-ink-2`}>
                {t(`col.${c.key}`)}
              </div>
            ))}
          </div>
          {rows.length === 0 && <div className="px-[16px] py-[40px] text-center text-[13px] text-ink-2">{t("empty")}</div>}
          {rows.map(({ card, column }, i) => (
            <div
              key={card.id}
              role="row"
              tabIndex={0}
              onClick={() => onOpen(card.id)}
              onKeyDown={(e) => e.key === "Enter" && onOpen(card.id)}
              className={`flex min-h-[56px] cursor-pointer border-b border-line-2 hover:bg-canvas ${i % 2 ? "bg-[#FCFCFD]" : ""}`}
            >
              <div role="cell" className="flex-1 min-w-[240px] flex shrink-0 items-center px-[12px] text-[13px] font-semibold text-ink">
                {card.title}
              </div>
              <div role="cell" className="w-[120px] flex shrink-0 items-center px-[12px] text-[12px] font-semibold text-primary">
                {card.ticketNumber ?? t("internal")}
              </div>
              <div role="cell" className="w-[140px] flex shrink-0 items-center px-[12px] text-[12px] text-ink">
                {columnName(column.name)}
              </div>
              <div role="cell" className="w-[200px] flex shrink-0 flex-wrap items-center gap-[4px] px-[12px]">
                {card.labels.slice(0, 3).map((l) => (
                  <LabelPill key={l} label={l} />
                ))}
              </div>
              <div role="cell" className="w-[90px] flex shrink-0 items-center px-[12px] text-[12px] text-ink">
                {L.priority(card.priority)}
              </div>
              <div role="cell" className="w-[150px] flex shrink-0 items-center gap-[6px] px-[12px]">
                <span className="flex -space-x-[6px]">
                  {card.assignees.slice(0, 3).map((a) => (
                    <Avatar key={a.id} name={a.name} size={22} />
                  ))}
                </span>
                <span className="truncate text-[12px] text-ink-2">{card.assignees.map((a) => a.name.split(" ")[0]).join(", ") || "—"}</span>
              </div>
              <div role="cell" className="w-[110px] flex shrink-0 items-center px-[12px] text-[12px] text-ink-2">
                {card.dueDate ? f.longDate(card.dueDate) : "—"}
              </div>
              <div role="cell" className="w-[90px] flex shrink-0 items-center px-[12px] text-[12px] text-ink-2">
                {card.checklist ? `${card.checklist.done}/${card.checklist.total}` : "—"}
              </div>
              <div role="cell" className="w-[150px] flex shrink-0 items-center px-[12px]">
                {card.sla ? <SlaPill sla={card.sla} icon /> : <span className="text-[12px] text-ink-3">—</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
