"use client";

import { useEffect, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ClipboardCheckIcon, InfoIcon, LoaderCircleIcon, LockIcon, PlusIcon, XIcon } from "lucide-react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { Button, buttonClass } from "@/components/ui/button";
import { addColumnAction, createCardAction, moveCardAction } from "@/app/actions/work";
import { BoardCardView, type BoardCardData, type BoardColumn, type BoardData } from "./BoardCard";
import { BoardToolbar, useBoardParams } from "./BoardFilters";
import { BoardListView } from "./BoardListView";
import { useTranslations } from "next-intl";
import { useColumnName } from "@/components/team/ui";
import { useLabels } from "@/i18n/labels";

const PRIORITIES = ["CRITICAL", "HIGH", "NORMAL"] as const;
type Priority = (typeof PRIORITIES)[number];

/**
 * Board Kanban interaktif (PRD §9.2–§9.4): drag & drop antar kolom (@dnd-kit), wajib Catatan UAT saat masuk
 * "Siap UAT", kartu Dihentikan terkunci, auto-refresh 15 detik, kartu internal & kolom baru.
 * Validasi akhir tetap di server (`moveCard`): kartu tiket ke Done ditolak → kartu dikembalikan.
 */
type Layout = Record<number, number[]>;
type Member = { id: string; name: string; level: string | null };
type PendingUat = { cardId: number; toColumnId: number; toIndex: number };

const layoutOf = (cols: BoardColumn[]): Layout => Object.fromEntries(cols.map((c) => [c.id, c.cards.map((x) => x.id)]));
const cardKey = (id: number) => `card-${id}`;
const colKey = (id: number) => `col-${id}`;
const parseCard = (id: UniqueIdentifier) => Number(String(id).replace("card-", ""));

const COLUMN_TONE = (c: BoardColumn, i: number) =>
  c.systemKey === "uat" ? { bg: "bg-[#FFFBEB]", dot: "bg-warning" } : c.systemKey === "done" ? { bg: "bg-[#F0FDF4]", dot: "bg-success" } : c.systemKey === "todo" ? { bg: "bg-line-2", dot: "bg-ink-3" } : { bg: "bg-line-2", dot: i % 2 ? "bg-info" : "bg-purple" };

function SortableCard({ card, systemKey, disabled, onOpen }: { card: BoardCardData; systemKey: string | null; disabled: boolean; onOpen: (id: number) => void }) {
  const t = useTranslations("board.kanban");
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: cardKey(card.id), disabled });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...attributes}
      {...listeners}
      data-card-id={card.id}
      aria-label={card.ticketNumber ? t("cardAriaTicket", { title: card.title, number: card.ticketNumber }) : t("cardAria", { title: card.title })}
      aria-roledescription={disabled ? t("roleCard") : t("roleCardDraggable")}
      onClick={() => onOpen(card.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen(card.id);
        else listeners?.onKeyDown?.(e);
      }}
      className={`w-full shrink-0 rounded-[10px] text-left outline-none focus-visible:ring-2 focus-visible:ring-primary ${disabled ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"} ${isDragging ? "opacity-40" : ""}`}
    >
      <BoardCardView card={card} systemKey={systemKey} />
    </div>
  );
}

function ColumnView({
  col,
  index,
  ids,
  cards,
  canDrag,
  canCreate,
  onOpen,
  onAdd,
}: {
  col: BoardColumn;
  index: number;
  ids: number[];
  cards: Map<number, BoardCardData>;
  canDrag: boolean;
  canCreate: boolean;
  onOpen: (id: number) => void;
  onAdd: (columnId: number) => void;
}) {
  const t = useTranslations("board.kanban");
  const columnName = useColumnName();
  const name = columnName(col.name);
  const { setNodeRef, isOver } = useDroppable({ id: colKey(col.id) });
  const tone = COLUMN_TONE(col, index);
  const info = col.systemKey === "uat" ? t("infoUat") : col.systemKey === "done" ? t("infoDone") : undefined;
  return (
    <section aria-label={t("columnAria", { name })} data-column-id={col.id} className={`w-[300px] shrink-0 h-fit flex flex-col gap-[10px] p-[10px] items-start rounded-[12px] max-w-full ${tone.bg} ${isOver ? "ring-2 ring-primary/40" : ""}`}>
      <div className="w-full h-fit shrink-0 flex gap-[8px] p-[4px] items-center flex-wrap">
        <div className={`size-[8px] shrink-0 rounded-[50%] ${tone.dot}`} />
        <h2 className="text-[13px] text-ink font-bold whitespace-nowrap">{name}</h2>
        <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-surface rounded-full">
          <span className="text-[11px] text-ink-2 font-bold whitespace-nowrap">{ids.length}</span>
        </div>
        {col.locked && <LockIcon aria-label={t("locked")} className="size-[12px] shrink-0 text-ink-3" />}
        <div className="flex-1 h-[1px] flex items-start" />
        {info ? (
          <span title={info} className="flex">
            <InfoIcon className="size-[14px] shrink-0 text-ink-3" />
          </span>
        ) : (
          canCreate && (
            <button type="button" aria-label={t("addCardIn", { name })} onClick={() => onAdd(col.id)} className="rounded-[6px] p-[2px] hover:bg-surface">
              <PlusIcon className="size-[14px] shrink-0 text-ink-3" />
            </button>
          )
        )}
      </div>
      <SortableContext id={colKey(col.id)} items={ids.map(cardKey)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex w-full min-h-[60px] flex-col gap-[10px]">
          {ids.map((id) => {
            const card = cards.get(id);
            if (!card) return null;
            return <SortableCard key={id} card={card} systemKey={col.systemKey} disabled={!canDrag || card.terminated} onOpen={onOpen} />;
          })}
          {ids.length === 0 && <div className="flex h-[60px] items-center justify-center rounded-[10px] border border-dashed border-line-strong text-[12px] text-ink-3">{t("dropHere")}</div>}
        </div>
      </SortableContext>
      {col.systemKey === "uat" && (
        <div className="w-full h-fit shrink-0 flex gap-[8px] p-[10px] items-start bg-warning-tint rounded-[8px]">
          <InfoIcon className="size-[14px] shrink-0 text-warning-dark" />
          <div className="text-[11px] leading-[15px] flex-1 text-warning-dark font-normal">{t("uatHint")}</div>
        </div>
      )}
    </section>
  );
}

function AddColumn({ uatName }: { uatName: string }) {
  const t = useTranslations("board.kanban");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const { call, pending } = useAction(addColumnAction, { success: t("columnAdded", { column: uatName }), onSuccess: () => (setName(""), setOpen(false)) });
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="w-[240px] shrink-0 h-[48px] flex gap-[8px] items-center justify-center rounded-[12px] border border-dashed border-line-strong text-[13px] font-semibold text-ink-2 hover:bg-surface">
        <PlusIcon className="size-[14px]" /> {t("addColumn")}
      </button>
    );
  return (
    <form
      className="w-[240px] shrink-0 flex flex-col gap-[8px] rounded-[12px] bg-line-2 p-[10px]"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim().length >= 2) call(name.trim());
      }}
    >
      <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={t("columnName")} aria-label={t("newColumnName")} className="h-[36px] rounded-[8px] bg-surface px-[10px] text-[13px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary" />
      <div className="flex gap-[6px]">
        <Button type="submit" size="sm" disabled={pending || name.trim().length < 2} className="gap-[6px] rounded-[8px] text-[12px]">
          {pending && <LoaderCircleIcon className="size-[12px] animate-spin" />}
          {t("add")}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)} className="rounded-[8px] px-[10px] text-[12px] hover:bg-surface">
          {t("cancel")}
        </Button>
      </div>
    </form>
  );
}

function NewCardDialog({ columnId, columns, onClose }: { columnId: number | null; columns: BoardColumn[]; onClose: () => void }) {
  const t = useTranslations("board.newCard");
  const L = useLabels();
  const columnName = useColumnName();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("NORMAL");
  const [due, setDue] = useState("");
  const [col, setCol] = useState<number | "">(columnId ?? "");
  const { call, pending } = useAction(createCardAction, { success: t("created"), onSuccess: onClose });
  const field = "h-[40px] w-full rounded-[10px] bg-surface px-[12px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        call({ title: title.trim(), description: description.trim(), priority, dueDate: due || null, columnId: col || undefined });
      }}
      className="flex w-full max-w-[460px] flex-col gap-[14px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]"
    >
      <div className="flex items-start gap-[14px]">
        <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-info-tint text-info-dark">
          <ClipboardCheckIcon className="size-[22px]" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
          <h2 className="text-[17px] font-bold text-ink">{t("title")}</h2>
          <p className="text-[13px] leading-[19px] text-ink-2">{t("intro")}</p>
        </div>
        <DialogClose aria-label={t("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
          <XIcon className="size-[18px]" />
        </DialogClose>
      </div>
      <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
        {t("cardTitle")} <input required minLength={3} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("titlePlaceholder")} className={field} />
      </label>
      <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
        {t("description")}
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full resize-none rounded-[10px] bg-surface p-[12px] text-[14px] font-normal text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary" />
      </label>
      <div className="grid grid-cols-3 gap-[10px]">
        <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
          {t("column")}
          <select value={col} onChange={(e) => setCol(e.target.value ? Number(e.target.value) : "")} className={field}>
            {columns
              .filter((c) => c.systemKey !== "uat" && c.systemKey !== "done")
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {columnName(c.name)}
                </option>
              ))}
          </select>
        </label>
        <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
          {t("priority")}
          <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className={field}>
            {PRIORITIES.map((k) => (
              <option key={k} value={k}>
                {L.priority(k)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
          {t("dueDate")}
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={field} />
        </label>
      </div>
      <div className="flex justify-end gap-[10px]">
        <DialogClose className={buttonClass("secondary", "md")}>{t("cancel")}</DialogClose>
        <Button type="submit" disabled={title.trim().length < 3} loading={pending}>
          {t("create")}
        </Button>
      </div>
    </form>
  );
}

export function KanbanBoard({ board, members, modules, modalOpen = false }: { board: BoardData; members: Member[]; modules: { id: number; name: string }[]; modalOpen?: boolean }) {
  const t = useTranslations("board.kanban");
  const tn = useTranslations("board.newCard");
  const columnName = useColumnName();
  const { params, router, pathname } = useBoardParams();
  const [layout, setLayout] = useState<Layout>(() => layoutOf(board.columns));
  const [activeId, setActiveId] = useState<number | null>(null);
  const [pendingUat, setPendingUat] = useState<PendingUat | null>(null);
  const [newCardCol, setNewCardCol] = useState<number | null | false>(false);
  const origin = useRef<{ col: number; index: number } | null>(null);
  const uatDone = useRef(false);
  const busy = activeId != null || pendingUat != null;

  // Data server baru (refresh / aksi) → susun ulang, kecuali sedang drag / menunggu Catatan UAT.
  const [prevBoard, setPrevBoard] = useState(board);
  const [stale, setStale] = useState(false);
  if (board !== prevBoard) {
    setPrevBoard(board);
    if (!busy) setLayout(layoutOf(board.columns));
    else setStale(true);
  }
  if (!busy && stale) {
    setStale(false);
    setLayout(layoutOf(board.columns));
  }
  const lastDrop = useRef(0);

  const cards = new Map(board.columns.flatMap((c) => c.cards.map((x) => [x.id, x] as const)));
  const move = useAction(moveCardAction, { success: t("moved") });
  const revert = () => setLayout(layoutOf(board.columns));

  // Auto-refresh 15 detik (PRD §9.4) - dilewati saat drag / dialog terbuka / tab tersembunyi.
  const busyRef = useRef(false);
  busyRef.current = busy || newCardCol !== false || modalOpen;
  useEffect(() => {
    const t = setInterval(() => {
      if (!busyRef.current && document.visibilityState === "visible") router.refresh();
    }, 15_000);
    return () => clearInterval(t);
  }, [router]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates, keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] } }),
  );

  const containerOf = (id: UniqueIdentifier, l: Layout = layout): number | null => {
    const s = String(id);
    if (s.startsWith("col-")) return Number(s.slice(4));
    const cid = parseCard(id);
    for (const [col, ids] of Object.entries(l)) if (ids.includes(cid)) return Number(col);
    return null;
  };

  const openCard = (id: number) => {
    if (Date.now() - lastDrop.current < 250) return; // klik ikutan setelah drag
    const next = new URLSearchParams(params);
    next.set("card", String(id));
    router.push(`${pathname}?${next}`, { scroll: false });
  };

  const commit = async (input: { cardId: number; toColumnId: number; toIndex: number; uatNote?: string }) => {
    const res = await move.call(input);
    if (!res.ok) revert();
    return res;
  };

  const onDragStart = (e: DragStartEvent) => {
    const id = parseCard(e.active.id);
    const col = containerOf(e.active.id);
    setActiveId(id);
    origin.current = col == null ? null : { col, index: layout[col].indexOf(id) };
  };

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const from = containerOf(active.id);
    const to = containerOf(over.id);
    if (from == null || to == null || from === to) return;
    const id = parseCard(active.id);
    setLayout((prev) => {
      const toList = prev[to].filter((x) => x !== id);
      const overIsCard = String(over.id).startsWith("card-");
      let idx = toList.length;
      if (overIsCard) {
        const overIdx = toList.indexOf(parseCard(over.id));
        const translated = active.rect.current.translated;
        const below = translated && translated.top > over.rect.top + over.rect.height / 2;
        idx = overIdx >= 0 ? overIdx + (below ? 1 : 0) : toList.length;
      }
      toList.splice(idx, 0, id);
      return { ...prev, [from]: prev[from].filter((x) => x !== id), [to]: toList };
    });
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const id = parseCard(active.id);
    const start = origin.current;
    lastDrop.current = Date.now();
    setActiveId(null);
    origin.current = null;
    if (!over || !start) return revert();
    const col = containerOf(active.id);
    if (col == null) return revert();
    let list = layout[col];
    const overIsCard = String(over.id).startsWith("card-");
    if (overIsCard && containerOf(over.id) === col) {
      const oldIndex = list.indexOf(id);
      const newIndex = list.indexOf(parseCard(over.id));
      if (oldIndex !== newIndex && newIndex >= 0) {
        list = arrayMove(list, oldIndex, newIndex);
        setLayout((prev) => ({ ...prev, [col]: list }));
      }
    }
    const toIndex = list.indexOf(id);
    if (col === start.col && toIndex === start.index) return;
    const target = board.columns.find((c) => c.id === col);
    const card = cards.get(id);
    if (target?.systemKey === "uat" && col !== start.col && card?.ticketNumber) {
      uatDone.current = false;
      setPendingUat({ cardId: id, toColumnId: col, toIndex });
      return;
    }
    void commit({ cardId: id, toColumnId: col, toIndex });
  };

  const labels = [...new Set([...board.columns.flatMap((c) => c.cards.flatMap((x) => x.labels)), ...(params.get("label") ? [params.get("label")!] : [])])].sort();
  const active = activeId != null ? cards.get(activeId) : null;
  const activeCol = active ? board.columns.find((c) => c.id === active.columnId) : null;
  const pendingCard = pendingUat ? cards.get(pendingUat.cardId) : null;
  const canDrag = board.canUpdate;
  const list = params.get("view") === "list";
  const uatName = columnName(board.columns.find((c) => c.systemKey === "uat")?.name ?? "Siap UAT");

  return (
    <>
      <BoardToolbar members={members} modules={modules} labels={labels} canCreate={board.canCreate} onNewCard={() => setNewCardCol(null)} />
      {list ? (
        <BoardListView board={board} onOpen={openCard} />
      ) : (
        <DndContext id="kanban-board" sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => (setActiveId(null), revert())}>
          <div className="w-full h-fit shrink-0 flex gap-[14px] px-[24px] pb-[24px] items-start overflow-x-auto max-w-full min-w-0">
            {board.columns.map((col, i) => (
              <ColumnView key={col.id} col={col} index={i} ids={layout[col.id] ?? []} cards={cards} canDrag={canDrag} canCreate={board.canCreate} onOpen={openCard} onAdd={(c) => setNewCardCol(c)} />
            ))}
            {board.canCreate && <AddColumn uatName={uatName} />}
          </div>
          <DragOverlay dropAnimation={null}>{active ? <BoardCardView card={active} systemKey={activeCol?.systemKey ?? null} dragging /> : null}</DragOverlay>
        </DndContext>
      )}
      <ConfirmDialog
        open={pendingUat != null}
        onClose={() => {
          if (!uatDone.current) revert();
          setPendingUat(null);
        }}
        spec={{
          icon: ClipboardCheckIcon,
          tone: "warning",
          title: t("uatTitle", { column: uatName }),
          description: (
            <>
              {pendingCard?.ticketNumber && <b>{pendingCard.ticketNumber} · </b>}
              {pendingCard?.title}. {t("uatDesc")}
            </>
          ),
          reason: { label: t("uatLabel"), placeholder: t("uatPlaceholder") },
          confirm: t("uatConfirm"),
        }}
        onConfirm={async (note) => {
          if (!pendingUat) return { ok: false, error: "" };
          const res = await commit({ ...pendingUat, uatNote: note });
          if (res.ok) uatDone.current = true;
          return res;
        }}
      />
      <Dialog open={newCardCol !== false} onClose={() => setNewCardCol(false)} label={tn("dialog")}>
        {newCardCol !== false && <NewCardDialog columnId={newCardCol} columns={board.columns} onClose={() => setNewCardCol(false)} />}
      </Dialog>
    </>
  );
}
