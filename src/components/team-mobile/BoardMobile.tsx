"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowRightLeftIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EllipsisVerticalIcon,
  FunnelIcon,
  LoaderCircleIcon,
  LockIcon,
  PlusIcon,
  SearchIcon,
  SquareCheckIcon,
  TicketIcon,
} from "lucide-react";
import { createCardAction } from "@/app/actions/work";
import { useAction } from "@/components/app/use-action";
import { StatusBar } from "@/components/layout/StatusBar";
import { Button } from "@/components/ui/button";
import { InboxSearch } from "@/components/team-mobile/InboxControls";
import { BoardMoveSheet, type MoveColumn } from "@/components/team-mobile/BoardMoveSheet";
import { initialsOf } from "@/components/team-mobile/TasksLinks";
import { useTeamText } from "@/components/team-mobile/useTeamText";
import { CardLabelChip, PRIORITY_BORDER, SlaChip, avatarTone, columnDot, dueInfo } from "@/components/team-mobile/TicketBits";
import { useFmt } from "@/i18n/format";
import type { getBoard } from "@/server/services/board";

/**
 * Board Kanban mobile (T-M03 / T-M04, PRD §9): satu kolom per layar, geser horizontal (scroll-snap) atau ketuk tab.
 * Tidak ada drag di mobile – kartu dipindah lewat tombol "Pindah ke…" (bottom sheet).
 */
export type BoardData = Awaited<ReturnType<typeof getBoard>>;
type Column = BoardData["columns"][number];
type Card = Column["cards"][number];

export function BoardMobile({
  board,
  initialColumnId,
  sheetCardId,
  mine,
  q,
}: {
  board: BoardData;
  initialColumnId?: number;
  /** T-M04: sheet "Pindah ke…" langsung terbuka untuk kartu ini. */
  sheetCardId?: number;
  mine: boolean;
  q: string;
}) {
  const t = useTranslations("teamMobile.board");
  const tm = useTranslations("teamMobile.menu");
  const tt = useTeamText();
  const router = useRouter();
  const { columns, canCreate, canUpdate } = board;
  const startIdx = Math.max(0, columns.findIndex((c) => c.id === initialColumnId));
  const [active, setActive] = useState(startIdx);
  const [searchOpen, setSearchOpen] = useState(!!q);
  const [moving, setMoving] = useState<Card | null>(() => (sheetCardId ? (columns.flatMap((c) => c.cards).find((c) => c.id === sheetCardId) ?? null) : null));
  const track = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const total = columns.reduce((s, c) => s + c.cards.length, 0);
  const moveColumns: MoveColumn[] = columns.map(({ id, name, systemKey }) => ({ id, name, systemKey }));

  // Posisi awal kolom (tanpa animasi).
  useLayoutEffect(() => {
    const el = track.current;
    if (el) el.scrollLeft = startIdx * el.clientWidth;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tab aktif selalu terlihat + simpan kolom di URL agar Kembali dari Detail Kartu tetap di kolom yang sama.
  useEffect(() => {
    const bar = tabs.current;
    const tab = bar?.querySelector<HTMLElement>(`[data-col-index="${active}"]`);
    if (bar && tab) bar.scrollTo({ left: Math.max(0, tab.offsetLeft - 16), behavior: "smooth" });
    const col = columns[active];
    if (!col || sheetCardId) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("col") !== String(col.id)) {
      url.searchParams.set("col", String(col.id));
      window.history.replaceState(window.history.state, "", url);
    }
  }, [active, columns, sheetCardId]);

  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    setActive((prev) => (prev === i ? prev : Math.min(Math.max(i, 0), columns.length - 1)));
  }, [columns.length]);

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    setActive(i);
  };

  const closeSheet = () => {
    setMoving(null);
    if (sheetCardId) router.replace(`/t-m03?col=${columns[active]?.id ?? ""}`, { scroll: false });
  };

  const filterHref = () => {
    const p = new URLSearchParams();
    if (!mine) p.set("mine", "1");
    if (q) p.set("q", q);
    if (columns[active]) p.set("col", String(columns[active].id));
    return `/t-m03${p.size ? `?${p}` : ""}`;
  };

  const prev = columns[active - 1];
  const next = columns[active + 1];

  return (
    <>
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex flex-col gap-[10px] pt-[8px] px-[16px] pb-[12px]">
        <div className="w-full flex gap-[12px] items-center">
          {/* Header Text */}
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[24px] text-ink font-bold whitespace-nowrap">Board</div>
            <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">
              {t("subtitle", { count: total })}
              {mine ? ` · ${t("mine")}` : ""}
            </div>
          </div>
          {/* Header Btn funnel: Kartu saya */}
          <Link
            href={filterHref()}
            replace
            scroll={false}
            aria-label={mine ? t("showAll") : t("onlyMine")}
            aria-pressed={mine}
            className={`block size-[40px] shrink-0 outline outline-offset-[-0.5px] rounded-full relative ${mine ? "bg-primary-tint outline-primary" : "bg-surface outline-line"}`}
          >
            <FunnelIcon className={`size-[18px] absolute left-[11px] top-[11px] z-0 ${mine ? "text-primary" : "text-ink"}`} />
          </Link>
          {/* Header Btn search */}
          <button
            type="button"
            aria-label={t("search")}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((v) => !v)}
            className={`size-[40px] shrink-0 outline outline-offset-[-0.5px] rounded-full relative text-left ${searchOpen || q ? "bg-primary-tint outline-primary" : "bg-surface outline-line"}`}
          >
            <SearchIcon className={`size-[18px] absolute left-[11px] top-[11px] z-0 ${searchOpen || q ? "text-primary" : "text-ink"}`} />
          </button>
          {/* Header Btn more */}
          <Link href="/t-m08" aria-label={tm("more")} className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
            <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
          </Link>
        </div>
        {searchOpen && <InboxSearch initial={q} placeholder={t("searchPlaceholder")} />}
      </div>
      {/* Column Tabs */}
      <div ref={tabs} role="tablist" aria-label={t("columns")} className="w-full h-[36.5px] shrink-0 flex gap-[6px] px-[16px] items-start overflow-x-auto no-scrollbar border-b border-line -mb-[0.5px]">
        {columns.map((col, i) => {
          const on = i === active;
          return (
            <button
              key={col.id}
              type="button"
              role="tab"
              aria-selected={on}
              data-col-index={i}
              onClick={() => goTo(i)}
              className={`w-fit shrink-0 h-[37px] flex gap-[6px] p-[10px] items-center text-left ${on ? "border-b-[2px] border-primary -mb-[1px]" : ""}`}
            >
              <div className={`size-[8px] shrink-0 rounded-[50%] ${columnDot(col, i)}`} />
              <div className={`text-[13px] whitespace-nowrap ${on ? "text-ink font-bold" : "text-ink-2 font-medium"}`}>{tt.column(col.name)}</div>
              {col.locked && <LockIcon className="size-[12px] shrink-0 text-ink-3" />}
              <div className={`w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start rounded-full ${on ? "bg-primary-tint" : "bg-line-2"}`}>
                <div className={`text-[11px] font-semibold whitespace-nowrap ${on ? "text-primary" : "text-ink-2"}`}>{col.cards.length}</div>
              </div>
            </button>
          );
        })}
      </div>
      {/* Swipe Hint */}
      <div className="w-full h-fit shrink-0 flex justify-between items-center gap-[8px] pt-[16px] px-[16px]">
        <button type="button" disabled={!prev} onClick={() => goTo(active - 1)} className="w-[96px] min-w-0 h-fit flex gap-[4px] items-center disabled:invisible text-left">
          <ChevronLeftIcon className="size-[14px] shrink-0 text-ink-3" />
          <div className="text-[11px] text-ink-3 font-normal truncate">{prev && tt.column(prev.name)}</div>
        </button>
        <div className="w-fit shrink-0 h-fit flex gap-[5px] items-center" aria-hidden>
          {columns.map((c, i) => (
            <div key={c.id} className={`h-[6px] shrink-0 rounded-full transition-all ${i === active ? "w-[16px] bg-primary" : "w-[6px] bg-line"}`} />
          ))}
        </div>
        <button type="button" disabled={!next} onClick={() => goTo(active + 1)} className="w-[96px] min-w-0 h-fit flex gap-[4px] justify-end items-center disabled:invisible text-right">
          <div className="text-[11px] text-ink-3 font-normal truncate">{next && tt.column(next.name)}</div>
          <ChevronRightIcon className="size-[14px] shrink-0 text-ink-3" />
        </button>
      </div>
      {/* Column Body: geser per kolom */}
      <div ref={track} onScroll={onScroll} className="w-full flex-1 flex items-start overflow-x-auto overflow-y-hidden no-scrollbar snap-x snap-mandatory overscroll-x-contain">
        {columns.map((col) => (
          <section key={col.id} role="tabpanel" aria-label={tt.column(col.name)} className="w-full shrink-0 snap-start snap-always flex flex-col gap-[12px] p-[16px] items-start">
            {col.cards.map((card) => (
              <BoardCard key={card.id} card={card} canMove={canUpdate} onMove={() => setMoving(card)} />
            ))}
            {col.cards.length === 0 && <div className="w-full py-[28px] text-center text-[12px] text-ink-3">{t("emptyColumn")}</div>}
            {col.systemKey === "uat" && <div className="w-full text-center text-[11px] text-ink-3">{t("uatHint")}</div>}
            {col.systemKey === "done" && <div className="w-full text-center text-[11px] text-ink-3">{t("doneHint")}</div>}
            {canCreate && !col.locked && <AddCard columnId={col.id} />}
          </section>
        ))}
      </div>
      <BoardMoveSheet
        card={moving && { id: moving.id, title: moving.title, ticketNumber: moving.ticketNumber, columnId: moving.columnId, terminated: moving.terminated }}
        columns={moveColumns}
        open={!!moving}
        onClose={closeSheet}
        onMoved={(col) => {
          const i = columns.findIndex((c) => c.id === col.id);
          if (i >= 0 && !sheetCardId) goTo(i);
          if (sheetCardId) router.replace(`/t-m03?col=${col.id}`, { scroll: false });
        }}
      />
    </>
  );
}

function BoardCard({ card, canMove, onMove }: { card: Card; canMove: boolean; onMove: () => void }) {
  const t = useTranslations("teamMobile.board");
  const tt = useTeamText();
  const f = useFmt();
  const due = dueInfo(card.dueDate);
  const labels = card.labels.filter(Boolean);
  return (
    <div className="relative w-full h-fit shrink-0">
      <Link href={`/t-m05?card=${card.id}`} className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
        <div className={`w-full h-fit shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] -ml-[2px] ${PRIORITY_BORDER[card.priority] ?? "border-line-strong"} ${card.terminated ? "opacity-70" : ""}`}>
          <div className={`w-full h-fit shrink-0 flex gap-[6px] items-center min-w-0 ${canMove ? "pr-[30px]" : ""}`}>
            {labels.slice(0, 2).map((l) => (
              <CardLabelChip key={l} label={l} />
            ))}
            <div className="flex-1 h-[1px] flex items-start" />
            <SlaChip sla={card.sla} />
          </div>
          <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">{card.title}</div>
          {(card.ticketNumber || card.mandays) && (
            <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
              {card.ticketNumber && <TicketIcon className="size-[12px] shrink-0 text-ink-3" />}
              {card.ticketNumber && <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">{card.ticketNumber}</div>}
              {card.mandays && <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">{card.ticketNumber ? "· " : ""}{f.mandays(card.mandays)}</div>}
            </div>
          )}
          {card.checklist && card.checklist.total > 0 && (
            <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">
                  {card.checklist.done}/{card.checklist.total}
                </div>
              </div>
              <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                <div className="h-[4px] bg-info rounded-full" style={{ width: `${Math.round((card.checklist.done / card.checklist.total) * 100)}%` }} />
              </div>
            </div>
          )}
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="w-fit shrink-0 h-fit flex -space-x-[6px] items-start">
              {card.assignees.slice(0, 3).map((a) => (
                <div key={a.id} title={a.name} className={`size-[24px] shrink-0 flex justify-center items-center rounded-full outline-2 outline-surface ${avatarTone(a.name)}`}>
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">{initialsOf(a.name)}</div>
                </div>
              ))}
              {card.assignees.length === 0 && <div className="text-[11px] text-ink-3">{t("noAssignee")}</div>}
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            {due && (
              <div className={`w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px] ${due.overdue ? "bg-primary-tint" : due.today ? "bg-warning-tint" : ""}`}>
                <CalendarIcon className={`size-[12px] shrink-0 ${due.overdue ? "text-primary" : due.today ? "text-warning-dark" : "text-ink-3"}`} />
                <div className={`text-[11px] font-semibold whitespace-nowrap ${due.overdue ? "text-primary" : due.today ? "text-warning-dark" : "text-ink-2"}`}>{tt.shortDay(due.date)}</div>
              </div>
            )}
          </div>
        </div>
      </Link>
      {canMove && !card.terminated && (
        <button
          type="button"
          onClick={onMove}
          aria-label={t("moveCard", { title: card.title })}
          className="absolute right-[8px] top-[8px] flex size-[28px] items-center justify-center rounded-full bg-surface text-ink-2 outline outline-offset-[-0.5px] outline-line hover:bg-canvas hover:text-ink"
        >
          <ArrowRightLeftIcon className="size-[14px]" />
        </button>
      )}
    </div>
  );
}

function AddCard({ columnId }: { columnId: number }) {
  const t = useTranslations("teamMobile.board");
  const [title, setTitle] = useState("");
  const { call, pending } = useAction(createCardAction, { success: t("cardAdded"), onSuccess: () => setTitle("") });
  const submit = () => title.trim().length >= 3 && !pending && call({ title: title.trim(), columnId });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="w-full"
    >
      <label className="w-full h-[44px] shrink-0 flex gap-[6px] px-[12px] justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
        {pending ? <LoaderCircleIcon className="size-[14px] shrink-0 animate-spin text-ink-2" /> : <PlusIcon className="size-[14px] shrink-0 text-ink-2" />}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("addCard")}
          aria-label={t("addCardLabel")}
          enterKeyHint="done"
          className="text-[13px] font-medium min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-2"
        />
        {title.trim().length >= 3 && (
          <Button type="submit" size="sm" disabled={pending} className="rounded-[8px] px-[10px] py-[4px] text-[12px]">
            {t("save")}
          </Button>
        )}
      </label>
    </form>
  );
}
