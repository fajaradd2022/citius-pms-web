"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { Avatar, LabelPill, SlaPill, useColumnName } from "@/components/team/ui";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import type { BoardData } from "./BoardCard";

/**
 * Tampilan alternatif "List" board (PRD §9.4, desktop) - semua kartu dalam satu tabel dengan toolbar standar
 * (§12.6): Kolom · Excel · PDF · Print · Show rows · Refresh · Cari. Filter & pencarian board ada di URL
 * (`q`, `mine`, `assignee`, …) sehingga export `/api/export/cards` memuat kartu yang sama dengan yang tampil.
 */
const COLS = [
  { key: "title", w: "flex-1 min-w-[240px]", exportKey: "title" },
  { key: "ticket", w: "w-[120px]", exportKey: "ticket" },
  { key: "column", w: "w-[140px]", exportKey: "column" },
  { key: "labels", w: "w-[200px]", exportKey: "labels" },
  { key: "priority", w: "w-[90px]", exportKey: "priority" },
  { key: "assignee", w: "w-[150px]", exportKey: "assignee" },
  { key: "due", w: "w-[110px]", exportKey: "due" },
  { key: "checklist", w: "w-[90px]", exportKey: "checklist" },
  { key: "sla", w: "w-[150px]" },
] as const;

const FILTER_PARAMS = ["mine", "assignee", "label", "priority", "module"] as const;

export function BoardListView({ board, onOpen }: { board: BoardData; onOpen: (id: number) => void }) {
  const t = useTranslations("board.list");
  const tt = useTranslations("table");
  const L = useLabels();
  const f = useFmt();
  const columnName = useColumnName();
  const params = useSearchParams();
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const label = (key: string) => t(`col.${key}`);
  const visible = COLS.filter((c) => !hidden.has(label(c.key)));

  const all = board.columns.flatMap((c) => c.cards.map((card) => ({ card, column: c })));
  const size = Math.min(Math.max(Number(params.get("size") ?? 10) || 10, 5), 100);
  const pageCount = Math.max(1, Math.ceil(all.length / size));
  const page = Math.min(Math.max(Number(params.get("page") ?? 1) || 1, 1), pageCount);
  const rows = all.slice((page - 1) * size, page * size);
  const from = all.length ? (page - 1) * size + 1 : 0;

  return (
    <div className="w-full px-[24px] pb-[24px]">
      <div className="w-full overflow-hidden rounded-[12px] bg-surface outline outline-offset-[-0.5px] outline-line">
        <TableToolbar
          exportName={t("exportName")}
          columns={COLS.map((c) => label(c.key))}
          onColumnsChange={setHidden}
          server={{
            table: "cards",
            total: all.length,
            notFound: [],
            canExport: true,
            columnKeys: Object.fromEntries(COLS.filter((c) => "exportKey" in c).map((c) => [label(c.key), (c as { exportKey: string }).exportKey])),
            params: Object.fromEntries(FILTER_PARAMS.map((k) => [k, params.get(k) ?? undefined])),
          }}
        />
        <div className="w-full overflow-x-auto" data-table-scroll>
          <div role="table" aria-label={t("label")} className="min-w-[1280px]">
            <div role="row" className="flex h-[41px] border-y border-line bg-canvas">
              {visible.map((c) => (
                <div key={c.key} role="columnheader" className={`${c.w} flex shrink-0 items-center px-[12px] text-[11px] font-bold uppercase tracking-[0.4px] text-ink-2`}>
                  {label(c.key)}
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
                {visible.map((c) => (
                  <div key={c.key} role="cell" className={`${c.w} flex shrink-0 items-center px-[12px]`}>
                    {c.key === "title" && <span className="text-[13px] font-semibold text-ink">{card.title}</span>}
                    {c.key === "ticket" && <span className="text-[12px] font-semibold text-primary">{card.ticketNumber ?? t("internal")}</span>}
                    {c.key === "column" && <span className="text-[12px] text-ink">{columnName(column.name)}</span>}
                    {c.key === "labels" && (
                      <span className="flex flex-wrap items-center gap-[4px]">
                        {card.labels.slice(0, 3).map((l) => (
                          <LabelPill key={l} label={l} />
                        ))}
                      </span>
                    )}
                    {c.key === "priority" && <span className="text-[12px] text-ink">{L.priority(card.priority)}</span>}
                    {c.key === "assignee" && (
                      <span className="flex min-w-0 items-center gap-[6px]">
                        <span className="flex -space-x-[6px]">
                          {card.assignees.slice(0, 3).map((a) => (
                            <Avatar key={a.id} name={a.name} size={22} />
                          ))}
                        </span>
                        <span className="truncate text-[12px] text-ink-2">{card.assignees.map((a) => a.name.split(" ")[0]).join(", ") || "—"}</span>
                      </span>
                    )}
                    {c.key === "due" && <span className="text-[12px] text-ink-2">{card.dueDate ? f.longDate(card.dueDate) : "—"}</span>}
                    {c.key === "checklist" && <span className="text-[12px] text-ink-2">{card.checklist ? `${card.checklist.done}/${card.checklist.total}` : "—"}</span>}
                    {c.key === "sla" && (card.sla ? <SlaPill sla={card.sla} icon /> : <span className="text-[12px] text-ink-3">—</span>)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <TablePagination urlState summary={tt("summary", { from, to: Math.min(page * size, all.length), total: all.length })} pageCount={pageCount} />
      </div>
    </div>
  );
}
