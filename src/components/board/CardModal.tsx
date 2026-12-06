"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, CheckIcon, EllipsisIcon, ExternalLinkIcon, FileIcon, LoaderCircleIcon, LockIcon, PaperclipIcon, PlusIcon, SendIcon, Trash2Icon, TicketIcon, XIcon } from "lucide-react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover } from "@/components/ui/controls";
import { toast } from "@/components/ui/toast";
import { uploadFile } from "@/components/tickets/ReplyBox";
import { useTranslations } from "next-intl";
import { Avatar, LabelPill, SlaPill, useColumnName } from "@/components/team/ui";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import {
  addChecklistAction,
  cardCommentAction,
  deleteCardAction,
  deleteChecklistAction,
  moveCardAction,
  setAssigneesAction,
  toggleChecklistAction,
  updateCardAction,
} from "@/app/actions/work";
import { attachCardFilesAction } from "@/app/actions/team";
import type { getCardDetail } from "@/server/services/board";
import type { cardExtras } from "@/server/services/team-extra";

/**
 * T-D05 · Detail kartu (modal di atas board) - PRD §9.3: judul/deskripsi (tidak mengubah tiket), checklist,
 * assignee, due date, prioritas, Catatan UAT, komentar internal, lampiran, "Pindah ke…".
 */
export type CardDetail = Awaited<ReturnType<typeof getCardDetail>>;
export type CardExtras = Awaited<ReturnType<typeof cardExtras>>;
type Member = { id: string; name: string; level: string | null };
type Column = { id: number; name: string; systemKey: string | null };
const PRIORITIES = ["CRITICAL", "HIGH", "NORMAL"] as const;

const SIDE_LABEL = "text-[12px] text-ink-2 font-semibold whitespace-nowrap";

export function CardModal({
  card,
  extras,
  columns,
  members,
  canUpdate,
  canDelete,
  closeHref,
}: {
  card: CardDetail;
  extras: CardExtras;
  columns: Column[];
  members: Member[];
  canUpdate: boolean;
  canDelete: boolean;
  closeHref: string;
}) {
  const t = useTranslations("board.modal");
  const router = useRouter();
  const close = useCallback(() => router.push(closeHref, { scroll: false }), [router, closeHref]);
  return (
    <Dialog open onClose={close} label={t("dialog", { title: card.title })}>
      <CardPanel key={card.id} card={card} extras={extras} columns={columns} members={members} canUpdate={canUpdate} canDelete={canDelete} onClose={close} />
    </Dialog>
  );
}

function CardPanel({ card, extras, columns, members, canUpdate, canDelete, onClose }: { card: CardDetail; extras: CardExtras; columns: Column[]; members: Member[]; canUpdate: boolean; canDelete: boolean; onClose: () => void }) {
  const t = useTranslations("board.modal");
  const L = useLabels();
  const f = useFmt();
  const columnName = useColumnName();
  const editable = canUpdate && !card.terminated;
  const sys = card.column?.systemKey ?? null;
  const needsUatNote = !!card.ticketId && sys !== "uat" && sys !== "done";
  const [title, setTitle] = useState(card.title);
  const [editTitle, setEditTitle] = useState(false);
  const [desc, setDesc] = useState(card.description);
  const [editDesc, setEditDesc] = useState(false);
  const [uatNote, setUatNote] = useState(card.uatNote ?? "");
  const [newItem, setNewItem] = useState("");
  const [addingItem, setAddingItem] = useState(false);
  const [comment, setComment] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploading, setUploading] = useState(false);
  const uatRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const update = useAction(updateCardAction, { success: t("updated") });
  const move = useAction(moveCardAction, { success: t("moved") });
  const assign = useAction(setAssigneesAction, { success: t("assigneesUpdated") });
  const addItem = useAction(addChecklistAction, { onSuccess: () => setNewItem("") });
  const toggleItem = useAction(toggleChecklistAction);
  const delItem = useAction(deleteChecklistAction);
  const sendComment = useAction(cardCommentAction, { success: t("commentSaved"), onSuccess: () => setComment("") });
  const del = useAction(deleteCardAction, { success: t("deleted"), onSuccess: onClose, refresh: true });
  const attach = useAction(attachCardFilesAction, { success: t("attached") });

  // Centang checklist optimistis - server menyusul lewat refresh.
  const [ticked, setTicked] = useState<Record<number, boolean>>({});
  const isDone = (it: { id: number; isDone: boolean }) => ticked[it.id] ?? it.isDone;
  const toggle = async (it: { id: number; isDone: boolean }) => {
    const next = !isDone(it);
    setTicked((x) => ({ ...x, [it.id]: next }));
    const res = await toggleItem.call(it.id, next);
    if (!res.ok) setTicked((x) => ({ ...x, [it.id]: !next }));
  };
  const done = card.checklist.filter(isDone).length;
  const total = card.checklist.length;
  const uatCol = columns.find((c) => c.systemKey === "uat");
  const assigned = new Set(card.assignees.map((a) => a.id));

  const moveTo = async (toColumnId: number) => {
    if (toColumnId === card.columnId) return;
    const target = columns.find((c) => c.id === toColumnId);
    if (target?.systemKey === "uat" && card.ticketId) {
      if (uatNote.trim().length < 10) {
        toast(t("uatRequired"), { tone: "error" });
        uatRef.current?.focus();
        return;
      }
      await move.call({ cardId: card.id, toColumnId, uatNote: uatNote.trim() });
      return;
    }
    await move.call({ cardId: card.id, toColumnId });
  };

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const ids: number[] = [];
      for (const f of Array.from(files)) ids.push((await uploadFile(f, "card")).id);
      await attach.call(card.id, ids);
    } catch (e) {
      toast((e as Error).message, { tone: "error" });
    } finally {
      setUploading(false);
    }
  };

  const ticketLine = [card.ticket?.number, extras.mouNumber, card.mandays ? f.mandays(card.mandays) : null].filter(Boolean).join(" · ");

  return (
    <div className="w-full max-w-[920px] h-fit shrink-0 shadow-[0px_24px_60px_#11182740] flex flex-col items-start bg-surface rounded-[16px] overflow-hidden" data-card-modal={card.id}>
      <div className="w-full h-fit shrink-0 flex gap-[12px] py-[20px] px-[24px] items-start border-b border-line -mb-[0.5px]">
        <div className="flex-1 min-w-0 h-fit flex flex-col gap-[8px] items-start">
          <div className="w-fit h-fit shrink-0 flex gap-[6px] items-start flex-wrap">
            {card.labels.map((l) => (
              <LabelPill key={l} label={l} />
            ))}
            <Badge tone="blue" size="sm" dot>
              {columnName(card.column?.name)}
            </Badge>
          </div>
          {editTitle ? (
            <form
              className="flex w-full gap-[8px]"
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await update.call(card.id, { title: title.trim() });
                if (res.ok) setEditTitle(false);
              }}
            >
              <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} aria-label={t("cardTitle")} className="h-[40px] flex-1 rounded-[10px] px-[12px] text-[18px] font-bold text-ink outline outline-offset-[-0.5px] outline-primary" />
              <Button type="submit" size="sm" disabled={update.pending || title.trim().length < 3} className="px-[14px]">
                {t("save")}
              </Button>
            </form>
          ) : (
            <h2 className={`text-[22px] text-ink font-bold ${editable ? "cursor-text hover:text-primary-hover" : ""}`} onClick={() => editable && setEditTitle(true)} title={editable ? t("clickToEdit") : undefined}>
              {card.title}
            </h2>
          )}
          {card.ticket && (
            <Link href={`/t-d03?no=${encodeURIComponent(card.ticket.number)}`} className="w-fit h-fit shrink-0 flex gap-[6px] items-center hover:underline">
              <TicketIcon className="size-[14px] shrink-0 text-primary" />
              <span className="text-[13px] text-primary font-semibold whitespace-nowrap">{ticketLine}</span>
              <span className="text-[12px] text-ink-2">· {card.ticket.status}</span>
            </Link>
          )}
        </div>
        <Popover
          align="right"
          triggerLabel={t("moreMenu")}
          triggerClassName="size-[36px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[8px] hover:bg-canvas"
          trigger={<EllipsisIcon className="size-[18px] shrink-0 text-ink-2" />}
          panelClassName="w-[200px]"
        >
          {(closeMenu) => (
            <div className="flex flex-col">
              {card.ticket && (
                <Link href={`/t-d03?no=${encodeURIComponent(card.ticket.number)}`} className="flex items-center gap-[8px] rounded-[8px] px-[10px] py-[8px] text-[13px] text-ink hover:bg-canvas">
                  <ExternalLinkIcon className="size-[14px]" /> {t("openTicket")}
                </Link>
              )}
              {canDelete && !card.ticketId ? (
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    setConfirmDelete(true);
                  }}
                  className="flex items-center gap-[8px] rounded-[8px] px-[10px] py-[8px] text-left text-[13px] text-primary hover:bg-primary-tint"
                >
                  <Trash2Icon className="size-[14px]" /> {t("deleteCard")}
                </button>
              ) : (
                !card.ticket && <span className="px-[10px] py-[8px] text-[12px] text-ink-3">{t("noOtherAction")}</span>
              )}
            </div>
          )}
        </Popover>
        <button type="button" data-autofocus aria-label={t("close")} onClick={onClose} className="size-[36px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[8px] hover:bg-canvas">
          <XIcon className="size-[18px] shrink-0 text-ink-2" />
        </button>
      </div>
      <div className="w-full h-fit shrink-0 flex items-stretch max-md:flex-col">
        <div className="flex-1 min-w-0 h-fit flex flex-col gap-[22px] p-[24px] items-start">
          <section className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="flex w-full items-center gap-[8px]">
              <h3 className="text-[13px] text-ink font-bold whitespace-nowrap">{t("description")}</h3>
              <div className="flex-1" />
              {editable && !editDesc && (
                <button type="button" onClick={() => setEditDesc(true)} className="text-[12px] font-semibold text-primary hover:underline">
                  {t("edit")}
                </button>
              )}
            </div>
            {editDesc ? (
              <>
                <textarea autoFocus value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} aria-label={t("cardDescription")} className="w-full resize-y rounded-[10px] p-[12px] text-[14px] leading-[21px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary" />
                <div className="flex w-full justify-end gap-[8px]">
                  <Button variant="ghost" size="sm" onClick={() => (setDesc(card.description), setEditDesc(false))} className="rounded-[8px]">
                    {t("cancel")}
                  </Button>
                  <Button
                    size="sm"
                    disabled={update.pending}
                    onClick={async () => {
                      const res = await update.call(card.id, { description: desc });
                      if (res.ok) setEditDesc(false);
                    }}
                    className="rounded-[8px] disabled:opacity-60"
                  >
                    {t("save")}
                  </Button>
                </div>
              </>
            ) : (
              <p className="whitespace-pre-wrap text-[14px] leading-[21px] w-full text-ink-2 font-normal">
                {card.description || <span className="text-ink-3">{t("noDescription")}</span>}
                {card.ticketId ? <span className="text-ink-3"> {t("fromTicket")}</span> : null}
              </p>
            )}
          </section>

          <section className="w-full h-fit shrink-0 flex flex-col gap-[10px] items-start">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <h3 className="text-[13px] text-ink font-bold whitespace-nowrap">{t("checklist")}</h3>
              <span className="text-[12px] text-ink-2 font-normal whitespace-nowrap">
                {done}/{total}
              </span>
              <div className="flex-1 h-[1px] flex items-start" />
              {editable && (
                <button type="button" onClick={() => setAddingItem(true)} className="text-[12px] text-primary font-semibold whitespace-nowrap hover:underline">
                  {t("addItem")}
                </button>
              )}
            </div>
            <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
              <div style={{ width: `${total ? (done / total) * 100 : 0}%` }} className={`shrink-0 h-[6px] rounded-full ${total && done === total ? "bg-success" : "bg-info"}`} />
            </div>
            {card.checklist.map((it) => (
              <div key={it.id} className="group w-full h-fit shrink-0 flex gap-[10px] items-center">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone(it)}
                  aria-label={it.text}
                  disabled={!editable}
                  onClick={() => toggle(it)}
                  className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] outline-[1.5px] outline-offset-[-0.75px] ${isDone(it) ? "bg-primary outline-primary" : "bg-surface outline-line-strong"}`}
                >
                  {isDone(it) && <CheckIcon className="size-[12px] text-white" strokeWidth={3} />}
                </button>
                <span className={`flex-1 text-[14px] ${isDone(it) ? "text-ink-3 line-through" : "text-ink"}`}>{it.text}</span>
                {editable && (
                  <button type="button" aria-label={t("removeItem", { item: it.text })} onClick={() => delItem.call(it.id)} className="rounded-[6px] p-[3px] text-ink-3 opacity-0 hover:bg-canvas hover:text-primary group-hover:opacity-100 focus:opacity-100">
                    <XIcon className="size-[14px]" />
                  </button>
                )}
              </div>
            ))}
            {addingItem && (
              <form
                className="flex w-full gap-[8px]"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newItem.trim()) addItem.call(card.id, newItem.trim());
                }}
              >
                <input autoFocus value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder={t("newItemPlaceholder")} aria-label={t("newItem")} className="h-[36px] flex-1 rounded-[8px] px-[10px] text-[13px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary" />
                <Button type="submit" size="sm" disabled={!newItem.trim() || addItem.pending} className="rounded-[8px] text-[12px]">
                  {t("add")}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setAddingItem(false)} className="rounded-[8px] px-[10px] text-[12px]">
                  {t("doneAdding")}
                </Button>
              </form>
            )}
          </section>

          {card.ticketId && (
            <section className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                <h3 className="text-[13px] text-ink font-bold whitespace-nowrap">{t("uatNote")}</h3>
                <Badge tone="yellow" size="sm">
                  {t("uatRequiredBadge", { column: columnName(uatCol?.name ?? "Siap UAT") })}
                </Badge>
              </div>
              <label className="w-full h-fit shrink-0 flex gap-[8px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                <textarea
                  ref={uatRef}
                  value={uatNote}
                  readOnly={!needsUatNote || !editable}
                  onChange={(e) => setUatNote(e.target.value)}
                  placeholder={t("uatPlaceholder")}
                  rows={3}
                  aria-label={t("uatNote")}
                  className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3"
                />
              </label>
            </section>
          )}

          <section className="w-full h-fit shrink-0 flex flex-col gap-[14px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <LockIcon className="size-[13px] shrink-0 text-ink-3" />
              <h3 className="text-[13px] text-ink font-bold whitespace-nowrap">{t("comments")}</h3>
            </div>
            {card.comments.length === 0 && <div className="text-[13px] text-ink-3">{t("noComments")}</div>}
            {card.comments.map((c) => (
              <div key={c.id} className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                <Avatar name={c.author} size={34} className="ring-0" />
                <div className="flex-1 min-w-0 h-fit flex flex-col gap-[6px] items-start">
                  <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                    <span className="text-[13px] text-ink font-bold whitespace-nowrap">{c.author}</span>
                    {members.find((m) => m.name === c.author)?.level && (
                      <Badge tone="purple" size="sm">
                        {members.find((m) => m.name === c.author)?.level}
                      </Badge>
                    )}
                    <span className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{f.dateTime(c.createdAt).slice(0, 5) + f.dateTime(c.createdAt).slice(10)}</span>
                  </div>
                  <div className="w-full h-fit shrink-0 flex flex-col py-[12px] px-[14px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                    <p className="whitespace-pre-wrap text-[14px] leading-[21px] w-full text-ink font-normal">{c.body}</p>
                  </div>
                </div>
              </div>
            ))}
            <form
              className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px]"
              onSubmit={(e) => {
                e.preventDefault();
                if (comment.trim()) sendComment.call(card.id, comment.trim());
              }}
            >
              <input data-reply type="text" value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t("commentPlaceholder")} aria-label={t("commentPlaceholder")} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
              <button type="submit" aria-label={t("sendComment")} disabled={!comment.trim() || sendComment.pending} className="rounded-[6px] p-[4px] text-ink-3 hover:text-primary disabled:opacity-40">
                {sendComment.pending ? <LoaderCircleIcon className="size-[16px] animate-spin" /> : <SendIcon className="size-[16px] shrink-0" />}
              </button>
            </form>
          </section>
        </div>

        <aside className="w-[300.5px] shrink-0 h-auto flex flex-col gap-[16px] p-[24px] items-start bg-canvas border-l border-line -ml-[0.5px] max-md:w-full max-md:border-l-0 max-md:border-t">
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <label htmlFor="card-column" className={SIDE_LABEL}>
              {t("column")}
            </label>
            <select
              id="card-column"
              value={card.columnId}
              disabled={!editable || move.pending}
              onChange={(e) => moveTo(Number(e.target.value))}
              className="w-full h-[42px] shrink-0 px-[12px] bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-[14px] font-semibold text-ink disabled:opacity-70"
            >
              {columns.map((c) => (
                <option key={c.id} value={c.id}>
                  {columnName(c.name)}
                </option>
              ))}
            </select>
            {card.terminated && <span className="text-[11px] text-primary">{t("terminatedLocked")}</span>}
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
            <span className={SIDE_LABEL}>{t("assignee")}</span>
            {card.assignees.length === 0 && <span className="text-[13px] text-ink-3">{t("noAssignee")}</span>}
            {card.assignees.map((a) => (
              <div key={a.id} className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                <Avatar name={a.name} size={24} className="ring-0" />
                <span className="text-[13px] text-ink font-medium whitespace-nowrap">{a.name}</span>
              </div>
            ))}
            {editable && (
              <Popover triggerClassName="text-[12px] text-primary font-semibold whitespace-nowrap hover:underline" trigger={t("addAssignee")} triggerLabel={t("setAssignees")} panelClassName="w-[240px] max-h-[300px] overflow-y-auto">
                <div className="flex flex-col">
                  {members.map((m) => {
                    const on = assigned.has(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={on}
                        disabled={assign.pending}
                        onClick={() => {
                          const next = new Set(assigned);
                          if (on) next.delete(m.id);
                          else next.add(m.id);
                          assign.call(card.id, [...next]);
                        }}
                        className="flex items-center gap-[8px] rounded-[8px] px-[10px] py-[7px] text-left text-[13px] text-ink hover:bg-canvas"
                      >
                        <span className={`flex size-[16px] shrink-0 items-center justify-center rounded-[4px] ${on ? "bg-primary" : "outline-[1.5px] outline-offset-[-0.75px] outline-line-strong"}`}>{on && <CheckIcon className="size-[11px] text-white" strokeWidth={3} />}</span>
                        <span className="flex-1 truncate">
                          {m.level ? `${m.level} · ` : ""}
                          {m.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Popover>
            )}
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <label htmlFor="card-due" className="text-[13px] text-ink-2 font-normal whitespace-nowrap">
              {t("dueDate")}
            </label>
            <div className="flex-1 h-[1px] flex items-start" />
            <input
              id="card-due"
              type="date"
              defaultValue={card.dueDate ?? ""}
              disabled={!editable}
              onChange={(e) => update.call(card.id, { dueDate: e.target.value || null })}
              className="w-[140px] rounded-[8px] bg-transparent px-[6px] py-[3px] text-right text-[13px] font-semibold text-ink outline-none hover:bg-surface focus:bg-surface focus:outline-primary disabled:opacity-100"
            />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <label htmlFor="card-priority" className="text-[13px] text-ink-2 font-normal whitespace-nowrap">
              {t("priority")}
            </label>
            <div className="flex-1 h-[1px] flex items-start" />
            <select
              id="card-priority"
              value={card.priority}
              disabled={!editable}
              onChange={(e) => update.call(card.id, { priority: e.target.value as (typeof PRIORITIES)[number] })}
              className="rounded-[8px] bg-transparent px-[6px] py-[3px] text-right text-[13px] font-semibold text-ink outline-none hover:bg-surface disabled:opacity-100"
            >
              {PRIORITIES.map((k) => (
                <option key={k} value={k}>
                  {L.priority(k)}
                </option>
              ))}
            </select>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <span className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("estimate")}</span>
            <div className="flex-1 h-[1px] flex items-start" />
            <span className="text-[13px] text-ink font-semibold whitespace-nowrap">{card.mandays ? `${f.mandays(card.mandays)}${extras.mouNumber ? " (MoU)" : ""}` : "—"}</span>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <span className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("sla")}</span>
            <div className="flex-1 h-[1px] flex items-start" />
            {extras.sla ? <SlaPill sla={extras.sla} withLabel /> : <span className="text-[13px] text-ink-3">—</span>}
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
            <div className="flex w-full items-center">
              <span className={SIDE_LABEL}>{t("attachments")}</span>
              <div className="flex-1" />
              {editable && (
                <>
                  <input ref={fileRef} type="file" multiple hidden onChange={(e) => upload(e.target.files).then(() => (e.target.value = ""))} />
                  <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="flex items-center gap-[4px] text-[12px] font-semibold text-primary hover:underline disabled:opacity-60">
                    {uploading ? <LoaderCircleIcon className="size-[12px] animate-spin" /> : <PaperclipIcon className="size-[12px]" />} {t("addAttachment")}
                  </button>
                </>
              )}
            </div>
            {extras.attachments.length === 0 && <span className="text-[12px] text-ink-3">{t("noAttachments")}</span>}
            {extras.attachments.map((f) => (
              <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="w-full h-fit shrink-0 flex gap-[8px] py-[8px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] hover:outline-primary">
                <FileIcon className="size-[14px] shrink-0 text-ink-2" />
                <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-ink">{f.fileName}</span>
              </a>
            ))}
          </div>
          <div className="w-full h-[8px] shrink-0 flex items-start" />
          {editable && needsUatNote && uatCol && (
            <Button icon={ArrowRightIcon} loading={move.pending} onClick={() => moveTo(uatCol.id)} className="w-full h-[44px] disabled:opacity-60">
              {t("moveTo", { column: columnName(uatCol.name) })}
            </Button>
          )}
          {!card.ticketId && editable && (
            <span className="text-[11px] text-ink-3">
              <PlusIcon className="mr-[4px] inline size-[11px]" />
              {t("internalCard")}
            </span>
          )}
        </aside>
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        spec={{ icon: Trash2Icon, tone: "danger", title: t("deleteTitle"), description: t("deleteDesc", { title: card.title }), confirm: t("deleteConfirm") }}
        onConfirm={() => del.call(card.id)}
      />
    </div>
  );
}
