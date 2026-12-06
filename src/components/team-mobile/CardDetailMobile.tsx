"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ClipboardCheckIcon,
  Columns3Icon,
  EllipsisIcon,
  LoaderCircleIcon,
  LockIcon,
  PlusIcon,
  SendIcon,
  TicketIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";
import { addChecklistAction, cardCommentAction, deleteChecklistAction, setAssigneesAction, toggleChecklistAction, updateCardAction } from "@/app/actions/work";
import { useAction } from "@/components/app/use-action";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { BoardMoveSheet, type MoveColumn } from "@/components/team-mobile/BoardMoveSheet";
import { initialsOf } from "@/components/team-mobile/TasksLinks";
import { useTeamText } from "@/components/team-mobile/useTeamText";
import { CardLabelChip, PriorityChip, avatarTone, columnDot, teamTicketHref, todayIso } from "@/components/team-mobile/TicketBits";
import { useFmt } from "@/i18n/format";
import type { getCardDetail } from "@/server/services/board";

/**
 * T-M05 · Detail Kartu (PRD §9.3): kolom (Pindah ke…), PIC, tenggat, tiket terkait, checklist, komentar internal.
 * Komentar kartu tidak pernah terlihat customer. Tanpa izin Ubah board semua isian tampil baca-saja.
 */
export type CardDetail = Awaited<ReturnType<typeof getCardDetail>>;
type Member = { id: string; name: string; level: string | null; jobTitle: string };

export function CardDetailMobile({ card, columns, members, canUpdate, openMove = false }: { card: CardDetail; columns: MoveColumn[]; members: Member[]; canUpdate: boolean; openMove?: boolean }) {
  const t = useTranslations("teamMobile.card");
  const tc = useTranslations("common");
  const f = useFmt();
  const tt = useTeamText();
  const [moveOpen, setMoveOpen] = useState(openMove);
  const [assignOpen, setAssignOpen] = useState(false);
  const colIndex = columns.findIndex((c) => c.id === card.columnId);
  const col = columns[colIndex] ?? card.column;
  const done = card.checklist.filter((i) => i.isDone).length;
  const pct = card.checklist.length ? Math.round((done / card.checklist.length) * 100) : 0;
  const today = todayIso();
  const due = card.dueDate;
  const dueBadge = !due ? null : due < today ? { t: t("overdue"), tone: "red" as const, c: "text-danger-dark" } : due === today ? { t: t("today"), tone: "yellow" as const, c: undefined } : null;
  const editable = canUpdate && !card.terminated;
  const saveDue = useAction(updateCardAction, { success: t("dueSaved") });

  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton fallback="/t-m03" aria-label={tc("back")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
        </div>
        {editable && (
          <button type="button" onClick={() => setMoveOpen(true)} aria-label={t("moveTo")} className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
            <EllipsisIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
          </button>
        )}
      </div>
      {/* Scroll */}
      <div className="w-full flex-1 flex flex-col gap-[14px] pt-[8px] px-[16px] pb-[16px] items-start">
        {/* Labels */}
        <div className="w-full h-fit shrink-0 flex flex-wrap gap-[6px] items-start">
          {card.labels.filter(Boolean).map((l) => (
            <CardLabelChip key={l} label={l} />
          ))}
          <PriorityChip priority={card.priority} />
        </div>
        <div className="text-[20px] leading-[30px] w-full text-ink font-bold break-words">{card.title}</div>
        {card.terminated && <div className="w-full rounded-[10px] bg-line-2 px-[12px] py-[8px] text-[12px] text-ink-2">{t("terminated")}</div>}
        {/* Props */}
        <div className="w-full h-fit shrink-0 flex flex-col items-start">
          <div className="w-full min-h-[43.5px] shrink-0 flex gap-[10px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <Columns3Icon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[13px] w-[100px] shrink-0 text-ink-2 font-normal">{t("column")}</div>
            <div className="flex-1 h-fit flex gap-[6px] items-center min-w-0">
              <button
                type="button"
                disabled={!editable}
                onClick={() => setMoveOpen(true)}
                aria-label={editable ? t("columnLabel", { column: col ? tt.column(col.name) : "" }) : undefined}
                className="w-fit min-w-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-info-tint rounded-[8px] text-left"
              >
                <div className={`size-[8px] shrink-0 rounded-[50%] ${col ? columnDot(col, Math.max(colIndex, 0)) : "bg-ink-3"}`} />
                <div className="text-[12px] text-navy font-semibold truncate">{col && tt.column(col.name)}</div>
                {editable && <ChevronDownIcon className="size-[12px] shrink-0 text-navy" />}
              </button>
            </div>
          </div>
          <div className="w-full min-h-[44.5px] shrink-0 flex gap-[10px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <UsersIcon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[13px] w-[100px] shrink-0 text-ink-2 font-normal">{t("assignees")}</div>
            <button type="button" disabled={!editable} onClick={() => setAssignOpen(true)} className="flex-1 h-fit flex gap-[6px] items-center min-w-0 text-left">
              {card.assignees.slice(0, 3).map((a) => (
                <div key={a.id} className={`size-[24px] shrink-0 flex justify-center items-center rounded-full ${avatarTone(a.name)}`}>
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">{initialsOf(a.name)}</div>
                </div>
              ))}
              <div className={`text-[13px] font-semibold truncate ${card.assignees.length ? "text-ink" : "text-ink-3"}`}>{card.assignees.length ? card.assignees.map((a) => a.name.split(/\s+/)[0]).join(", ") : editable ? t("pickAssignee") : "—"}</div>
              {editable && <ChevronDownIcon className="size-[12px] shrink-0 text-ink-3" />}
            </button>
          </div>
          <div className="w-full min-h-[37.5px] shrink-0 flex gap-[10px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[13px] w-[100px] shrink-0 text-ink-2 font-normal">{t("due")}</div>
            <div className="relative flex-1 h-fit flex gap-[6px] items-center min-w-0">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{due ? f.longDate(due) : editable ? t("setDue") : "—"}</div>
              {dueBadge && (
                <Badge tone={dueBadge.tone} size="sm" className={dueBadge.c}>
                  {dueBadge.t}
                </Badge>
              )}
              {saveDue.pending && <LoaderCircleIcon className="size-[14px] animate-spin text-ink-3" />}
              {editable && (
                <input
                  type="date"
                  aria-label={t("changeDue")}
                  value={due ?? ""}
                  onChange={(e) => saveDue.call(card.id, { dueDate: e.target.value || null })}
                  className="absolute inset-0 w-full cursor-pointer opacity-0"
                />
              )}
            </div>
          </div>
          <div className="w-full min-h-[36.5px] shrink-0 flex gap-[10px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <TicketIcon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[13px] w-[100px] shrink-0 text-ink-2 font-normal">{t("ticket")}</div>
            <div className="flex-1 h-fit flex gap-[6px] items-center min-w-0">
              {card.ticket ? (
                <Link href={teamTicketHref(card.ticket.number, card.ticket.status)} className="text-[13px] text-primary font-semibold truncate">
                  {card.ticket.number}
                  {card.mandays ? ` · MoU ${f.mandays(card.mandays)}` : ""}
                </Link>
              ) : (
                <div className="text-[13px] text-ink-2 font-semibold">
                  {t("internalCard")}
                  {card.mandays ? ` · ${f.mandays(card.mandays)}` : ""}
                </div>
              )}
            </div>
          </div>
        </div>
        {card.description && (
          <Card as="div" className="h-fit shrink-0 gap-[6px] p-[14px]">
            <div className="text-[12px] text-ink-2 font-semibold">{t("description")}</div>
            <p className="text-[13px] leading-[20px] w-full text-ink whitespace-pre-wrap break-words">{card.description}</p>
          </Card>
        )}
        {card.uatNote && (
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-info-tint/60 outline outline-[#BFDBFE] outline-offset-[-0.5px] rounded-[12px]">
            <div className="flex items-center gap-[6px] text-[12px] text-info-dark font-bold">
              <ClipboardCheckIcon className="size-[13px]" /> {t("uatNote")}
            </div>
            <p className="text-[13px] leading-[20px] w-full text-ink whitespace-pre-wrap break-words">{card.uatNote}</p>
          </div>
        )}
        {/* Checklist */}
        <Checklist card={card} editable={editable} done={done} pct={pct} />
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">{t("comments")}</div>
        {card.comments.length === 0 && <div className="text-[12px] text-ink-3">{t("noComments")}</div>}
        {card.comments.map((m) => (
          <div key={m.id} className="w-full h-fit shrink-0 flex gap-[12px] items-start">
            <div className={`size-[34px] shrink-0 flex justify-center items-center rounded-full ${avatarTone(m.author)}`}>
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">{initialsOf(m.author)}</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                <div className="text-[13px] text-ink font-bold whitespace-nowrap">{m.author}</div>
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{f.date(m.createdAt) === f.date(new Date()) ? f.time(m.createdAt) : `${f.date(m.createdAt).slice(0, 5)} ${f.time(m.createdAt)}`}</div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-[#FFFBEB] outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[4px_12px_12px_12px]">
                <div className="text-[14px] leading-[21px] w-full text-ink font-normal whitespace-pre-wrap break-words">{m.body}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Reply Bar */}
      <CommentBar cardId={card.id} />
      <BoardMoveSheet
        card={{ id: card.id, title: card.title, ticketNumber: card.ticket?.number ?? null, columnId: card.columnId, terminated: card.terminated }}
        columns={columns}
        open={moveOpen}
        onClose={() => setMoveOpen(false)}
      />
      {editable && <AssigneeSheet open={assignOpen} onClose={() => setAssignOpen(false)} cardId={card.id} members={members} selected={card.assignees.map((a) => a.id)} />}
    </div>
  );
}

function Checklist({ card, editable, done, pct }: { card: CardDetail; editable: boolean; done: number; pct: number }) {
  const t = useTranslations("teamMobile.card");
  const [text, setText] = useState("");
  const toggle = useAction(toggleChecklistAction);
  const remove = useAction(deleteChecklistAction, { success: t("itemDeleted") });
  const add = useAction(addChecklistAction, { onSuccess: () => setText("") });
  if (!editable && card.checklist.length === 0) return null;
  return (
    <Card as="div" className="h-fit shrink-0 gap-[10px] p-[14px]">
      <div className="w-full h-fit shrink-0 flex justify-between items-start">
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">{t("checklist")}</div>
        <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">
          {done}/{card.checklist.length}
        </div>
      </div>
      <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
        <div className="h-[6px] flex items-start bg-info rounded-full transition-[width]" style={{ width: `${pct}%` }} />
      </div>
      {card.checklist.map((item) => (
        <div key={item.id} className="w-full h-fit shrink-0 flex gap-[10px] items-center">
          <button
            type="button"
            role="checkbox"
            aria-checked={item.isDone}
            aria-label={item.text}
            disabled={!editable}
            onClick={() => toggle.call(item.id, !item.isDone)}
            className={`flex size-[20px] shrink-0 items-center justify-center rounded-[6px] transition-colors ${item.isDone ? "bg-primary" : "outline-[1.5px] outline-offset-[-0.75px] outline-line-strong"}`}
          >
            {item.isDone && <CheckIcon className="size-[13px] text-white" strokeWidth={3} />}
          </button>
          <div className={`text-[13px] flex-1 min-w-0 break-words ${item.isDone ? "text-ink-3 line-through" : "text-ink"}`}>{item.text}</div>
          {editable && (
            <button type="button" aria-label={t("deleteItem", { item: item.text })} onClick={() => remove.call(item.id)} className="shrink-0 rounded-full p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
              <XIcon className="size-[14px]" />
            </button>
          )}
        </div>
      ))}
      {editable && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim() && !add.pending) add.call(card.id, text.trim());
          }}
          className="w-full flex gap-[8px] items-center"
        >
          <label className="flex-1 min-w-0 h-[38px] flex gap-[6px] px-[10px] items-center rounded-[8px] outline outline-line outline-offset-[-0.5px] focus-within:outline-primary cursor-text">
            {add.pending ? <LoaderCircleIcon className="size-[14px] shrink-0 animate-spin text-ink-3" /> : <PlusIcon className="size-[14px] shrink-0 text-ink-3" />}
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t("addItem")} aria-label={t("newItem")} className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-3" />
          </label>
          {text.trim() && (
            <Button type="submit" size="sm" disabled={add.pending} className="rounded-[8px] py-[8px] text-[12px]">
              {t("add")}
            </Button>
          )}
        </form>
      )}
    </Card>
  );
}

function CommentBar({ cardId }: { cardId: number }) {
  const t = useTranslations("teamMobile.card");
  const [text, setText] = useState("");
  const { call, pending } = useAction(cardCommentAction, { success: t("commentSent"), onSuccess: () => setText("") });
  const send = () => text.trim() && !pending && call(cardId, text.trim());
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className="mt-auto sticky bottom-0 z-20 w-full h-fit shrink-0 flex gap-[8px] pt-[10px] px-[12px] pb-[24px] items-center bg-surface border-t border-line -mt-[0.5px]"
    >
      <label className="flex-1 h-[44px] flex gap-[8px] px-[14px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full min-w-0 focus-within:outline-primary cursor-text">
        <LockIcon className="size-[14px] shrink-0 text-ink-3" />
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t("commentPlaceholder")} aria-label={t("comments")} className="text-[13px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
      </label>
      <button type="submit" disabled={!text.trim() || pending} aria-label={t("send")} className="size-[44px] shrink-0 flex justify-center items-center bg-primary rounded-full disabled:opacity-45">
        {pending ? <LoaderCircleIcon className="size-[18px] shrink-0 animate-spin text-white" /> : <SendIcon className="size-[18px] shrink-0 text-white" />}
      </button>
    </form>
  );
}

function AssigneeSheet({ open, onClose, cardId, members, selected }: { open: boolean; onClose: () => void; cardId: number; members: Member[]; selected: string[] }) {
  const t = useTranslations("teamMobile.card");
  return (
    <Dialog open={open} onClose={onClose} variant="sheet" label={t("assigneeSheet")}>
      {open && <AssigneePanel onClose={onClose} cardId={cardId} members={members} selected={selected} />}
    </Dialog>
  );
}

function AssigneePanel({ onClose, cardId, members, selected }: { onClose: () => void; cardId: number; members: Member[]; selected: string[] }) {
  const t = useTranslations("teamMobile.card");
  const [ids, setIds] = useState<string[]>(selected);
  const { call, pending } = useAction(setAssigneesAction, { success: t("assigneesSaved"), onSuccess: onClose });
  const flip = (id: string) => setIds((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]));
  return (
    <div className="w-full max-h-[80vh] flex flex-col gap-[12px] pt-[10px] px-[20px] pb-[28px] bg-surface rounded-[20px_20px_0px_0px]">
      <div className="w-full flex justify-center">
        <div className="w-[40px] h-[4px] bg-line rounded-full" />
      </div>
      <div className="flex flex-col gap-[2px]">
        <div className="text-[18px] text-ink font-bold">{t("assigneesTitle")}</div>
        <div className="text-[12px] text-ink-2">{t("assigneesHint")}</div>
      </div>
      <div className="flex min-h-0 flex-col gap-[8px] overflow-y-auto">
        {members.map((m) => {
          const on = ids.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => flip(m.id)}
              className={`w-full flex gap-[12px] py-[10px] px-[12px] items-center rounded-[12px] outline outline-offset-[-0.5px] text-left ${on ? "bg-primary-tint outline-primary" : "bg-surface outline-line"}`}
            >
              <div className={`size-[30px] shrink-0 flex justify-center items-center rounded-full ${avatarTone(m.name)}`}>
                <div className="text-[11px] text-white font-semibold">{initialsOf(m.name)}</div>
              </div>
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="text-[14px] text-ink font-semibold truncate">{m.name}</div>
                <div className="text-[11px] text-ink-2 truncate">{[m.level, m.jobTitle].filter(Boolean).join(" · ")}</div>
              </div>
              <span className={`flex size-[20px] shrink-0 items-center justify-center rounded-[6px] ${on ? "bg-primary" : "outline-[1.5px] outline-offset-[-0.75px] outline-line-strong"}`}>{on && <CheckIcon className="size-[13px] text-white" strokeWidth={3} />}</span>
            </button>
          );
        })}
      </div>
      <div className="flex gap-[10px]">
        <Button variant="secondary" onClick={onClose} className="flex-1 h-[44px]">
          {t("cancel")}
        </Button>
        <Button loading={pending} onClick={() => call(cardId, ids)} className="flex-1 h-[44px]">
          {t("save")}
        </Button>
      </div>
    </div>
  );
}
