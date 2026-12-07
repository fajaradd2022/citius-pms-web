"use client";

import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowUpRightIcon,
  BugIcon,
  ChevronDownIcon,
  CircleCheckIcon,
  CircleStopIcon,
  FilePenLineIcon,
  FlagIcon,
  InfoIcon,
  LoaderCircleIcon,
  LockIcon,
  MessageCircleIcon,
  PencilIcon,
  SendIcon,
  UserIcon,
  XIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import { answerAction, cancelCRAction, classifyAction, closeCRAction, decideAction, escalateAction, requestInfoAction, respondAction, updateTeamFieldsAction } from "@/app/actions/tickets";
import { ConfirmButton, ConfirmDialog } from "@/components/app/confirm-dialog";
import { useApp } from "@/components/app/app-context";
import { useAction } from "@/components/app/use-action";
import { CancelTicketButton } from "@/components/tickets/CancelTicketButton";
import { CloseCRButton } from "@/components/tickets/CustomerActionCard";
import { MandaysButton, ScopeDisputeEscalateButton, ScopeDisputeResolveButton, ScopeDraftButton, ScopeEditButton } from "@/components/tickets/ScopeDialogs";
import { activeScopeVersion, scopeContentOf } from "@/components/tickets/scope-utils";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import type { CLASSIFICATION_LABEL } from "@/lib/labels";
import { useLabels } from "@/i18n/labels";
import type { TicketDetail } from "@/server/services/ticket-query";

/**
 * Tindakan tim pada detail tiket mobile (T-M06 triage, T-M17 / T-M17b sheet "Tindakan L1"):
 * Respon Awal (+ prioritas), klasifikasi, PIC, Catatan Tindak Lanjut, Butuh Info, Eskalasi L2, Jawab & Tutup (termasuk Bug),
 * keputusan L2 (Bug → kartu / CR → Ruang Lingkup), Ruang Lingkup CR (Susun / Ajukan, Edit, Mandays & Jadwal, sengketa),
 * Batalkan (non-CR, §11.5a), Batalkan / Tutup CR, jeda SLA "gangguan sisi DSSP". Tombol tanpa izin disembunyikan –
 * flag dari `getTicketDetail().team.actions` / `.actions`; penegakan tetap di server.
 */
export type Member = { id: string; name: string; level: string | null; jobTitle: string };
type Priority = "CRITICAL" | "HIGH" | "NORMAL";
type Classification = keyof typeof CLASSIFICATION_LABEL;

const PRIORITIES: Priority[] = ["CRITICAL", "HIGH", "NORMAL"];
const CLASSES: Classification[] = ["BUG", "CR", "QUESTION", "DATA_MASTER"];

const BTN_PRIMARY = buttonClass("primary", "md", "flex-1 h-[46px] min-w-0");
const BTN_SECONDARY = buttonClass("secondary", "md", "flex-1 h-[46px] min-w-0");

/** Ada setidaknya satu tindakan tim yang boleh dilakukan pada tiket ini. */
export function hasTeamActions(t: TicketDetail): boolean {
  const a = t.team?.actions;
  if (!a || ["CLOSED", "CANCELLED", "TERMINATED"].includes(t.status)) return false;
  return (
    a.respond ||
    a.classify ||
    a.requestInfo ||
    a.escalate ||
    a.answer ||
    a.decide ||
    a.editFollowUp ||
    hasScopeActions(t) ||
    t.actions.cancel ||
    t.actions.cancelCR ||
    t.actions.closeCR
  );
}

/** Tindakan ruang lingkup CR untuk peran ini (PRD v1.7 §11.1–11.2). */
const hasScopeActions = (t: TicketDetail) => {
  const a = t.team?.actions;
  return !!a && (a.draftScope || a.editScope || a.setMandays || a.escalateDispute || a.resolveDispute);
};

const isClosed = (t: TicketDetail) => ["CLOSED", "CANCELLED", "TERMINATED"].includes(t.status);
const classLocked = (t: TicketDetail) => t.classificationStage === "final" && !t.team?.actions.editBaseline;

// ---------------------------------------------------------------------------
// Tombol aksi (dipakai form triage & sheet)
// ---------------------------------------------------------------------------

function RespondButton({ t, priority, note, className = BTN_PRIMARY }: { t: TicketDetail; priority: Priority; note?: string; className?: string }) {
  const tr = useTranslations("teamMobile.actions");
  const L = useLabels();
  const { call, pending } = useAction(respondAction, {
    success: (d) => (d.responseStatus === "LATE" ? tr("respondedLate") : tr("respondedOnTime")),
    description: tr("priorityDesc", { priority: L.priority(priority) }),
  });
  return (
    <button type="button" disabled={pending} onClick={() => call(t.id, priority, note?.trim() || undefined)} className={className}>
      {pending ? <LoaderCircleIcon className="size-[16px] shrink-0 animate-spin" /> : <ZapIcon className="size-[16px] shrink-0" />}
      {tr("respond")}
    </button>
  );
}

function EscalateButton({ t, className = BTN_PRIMARY, short = false }: { t: TicketDetail; className?: string; short?: boolean }) {
  const tr = useTranslations("teamMobile.actions");
  const { call } = useAction(escalateAction, { success: tr("escalated"), description: tr("escalatedDesc") });
  return (
    <ConfirmButton
      className={className}
      spec={{
        icon: ArrowUpRightIcon,
        tone: "info",
        title: tr("escalateShort"),
        description: tr("escalateDesc", { number: t.number }),
        reason: { label: tr("escalateNote"), placeholder: tr("escalatePlaceholder") },
        confirm: tr("escalateConfirm"),
        confirmIcon: ArrowUpRightIcon,
      }}
      onConfirm={(note) => call(t.id, note)}
    >
      <ArrowUpRightIcon className="size-[17px] shrink-0" />
      <div className="text-[14px] font-bold whitespace-nowrap">{short ? tr("escalateShort") : tr("escalate")}</div>
    </ConfirmButton>
  );
}

function NeedInfoButton({ t, className = BTN_SECONDARY, icon: Icon = InfoIcon }: { t: TicketDetail; className?: string; icon?: LucideIcon }) {
  const tr = useTranslations("teamMobile.actions");
  const { call } = useAction(requestInfoAction, { success: tr("infoSent"), description: tr("infoSentDesc") });
  return (
    <ConfirmButton
      className={className}
      spec={{
        icon: InfoIcon,
        tone: "warning",
        title: tr("needInfoTitle"),
        description: tr("needInfoDesc", { name: t.reporter.name }),
        reason: { label: tr("needInfoLabel"), placeholder: tr("needInfoPlaceholder") },
        confirm: tr("needInfoConfirm"),
        confirmIcon: SendIcon,
      }}
      onConfirm={(q) => call(t.id, q)}
    >
      <Icon className="size-[16px] shrink-0" />
      {tr("needInfo")}
    </ConfirmButton>
  );
}

function AnswerButton({ t, className = BTN_SECONDARY }: { t: TicketDetail; className?: string }) {
  const tr = useTranslations("teamMobile.actions");
  const { call } = useAction(answerAction, { success: tr("answerSent"), description: tr("answerSentDesc") });
  return (
    <ConfirmButton
      className={className}
      spec={{
        icon: CircleCheckIcon,
        tone: "success",
        title: tr("answer"),
        description: tr("answerDesc"),
        reason: { label: tr("answerLabel"), placeholder: tr("answerPlaceholder") },
        confirm: tr("answerConfirm"),
        confirmIcon: SendIcon,
      }}
      onConfirm={(text) => call(t.id, text)}
    >
      <CircleCheckIcon className="size-[16px] shrink-0 text-ink" />
      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{tr("answer")}</div>
    </ConfirmButton>
  );
}

function DecideButton({ t, kind, className }: { t: TicketDetail; kind: "BUG" | "CR"; className: string }) {
  const tr = useTranslations("teamMobile.actions");
  const ts = useTranslations("scope.team");
  const { call } = useAction(decideAction, {
    success: kind === "BUG" ? tr("decidedBug") : ts("decidedCr"),
  });
  const bug = kind === "BUG";
  return (
    <ConfirmButton
      className={className}
      spec={{
        icon: bug ? BugIcon : FilePenLineIcon,
        tone: bug ? "danger" : "info",
        title: bug ? tr("bugTitle") : ts("decideCrTitleShort"),
        description: bug ? tr("bugDesc", { number: t.number }) : ts("decideCrDescNumber", { number: t.number }),
        reason: { label: tr("baselineLabel"), placeholder: tr("baselinePlaceholder"), min: 0, initial: t.baselineRef ?? "" },
        confirm: bug ? tr("bugConfirm") : tr("crConfirm"),
      }}
      onConfirm={(ref) => call(t.id, kind, ref || undefined)}
    >
      {bug ? <BugIcon className="size-[16px] shrink-0" /> : <FilePenLineIcon className="size-[16px] shrink-0" />}
      {bug ? tr("bugButton") : tr("crConfirm")}
    </ConfirmButton>
  );
}

// ---------------------------------------------------------------------------
// Pilihan: prioritas, klasifikasi, PIC (simpan langsung bila tidak sedang Respon Awal)
// ---------------------------------------------------------------------------

function useFieldSavers(t: TicketDetail) {
  const tr = useTranslations("teamMobile.actions");
  const fields = useAction(updateTeamFieldsAction, { success: tr("saved") });
  const classify = useAction(classifyAction, { success: (d) => (d.stage === "final" ? tr("classifiedFinal") : tr("classifiedInitial")) });
  return {
    priority: (p: Priority) => fields.call(t.id, { priority: p }),
    assignee: (id: string) => fields.call(t.id, { assigneeId: id || null }),
    classify: (c: Classification) => classify.call(t.id, c),
    pending: fields.pending || classify.pending,
  };
}

/** Kartu "Triage" T-M06 + bilah aksi bawah. */
export function TriagePanel({ t, members }: { t: TicketDetail; members: Member[] }) {
  const a = t.team!.actions;
  const tr = useTranslations("teamMobile.actions");
  const L = useLabels();
  const [priority, setPriority] = useState<Priority>(t.team!.priority as Priority);
  const save = useFieldSavers(t);
  const chip =
    "w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group disabled:opacity-60";
  const canClassify = a.classify && !classLocked(t) && !isClosed(t);
  const canPriority = a.respond || a.editFollowUp;
  const pickPriority = (p: Priority) => {
    setPriority(p);
    if (!a.respond && p !== t.team!.priority) save.priority(p);
  };
  const anyAction = a.respond || a.escalate || a.decide || a.answer || a.requestInfo;

  return (
    <>
      <Card as="div" className="h-fit shrink-0 gap-[12px] p-[14px]">
        <div className="w-full flex items-center gap-[8px]">
          <div className="text-[14px] text-ink font-bold whitespace-nowrap flex-1">{tr("triage")}</div>
          {save.pending && <LoaderCircleIcon className="size-[14px] animate-spin text-ink-3" />}
        </div>
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">
            {tr("type")}
            {t.classification ? ` · ${L.classificationStage(t.classificationStage === "final" ? "final" : "initial")}` : ""}
          </div>
          <div className="w-full h-fit shrink-0 flex flex-wrap gap-[6px] items-start">
            {CLASSES.map((c) => (
              <button key={c} type="button" aria-pressed={t.classification === c} disabled={!canClassify || save.pending} onClick={() => t.classification !== c && save.classify(c)} className={chip}>
                <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">{L.classification(c)}</div>
              </button>
            ))}
          </div>
        </div>
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">
            {tr("priority")}
            {a.respond ? ` · ${tr("priorityOnRespond")}` : ""}
          </div>
          <div className="w-full h-fit shrink-0 flex flex-wrap gap-[6px] items-start">
            {PRIORITIES.map((p) => (
              <button key={p} type="button" aria-pressed={priority === p} disabled={!canPriority || save.pending} onClick={() => pickPriority(p)} className={chip}>
                <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">{L.priority(p)}</div>
              </button>
            ))}
          </div>
        </div>
        <AssigneeSelect t={t} members={members} disabled={!a.editFollowUp || save.pending} onPick={save.assignee} label={tr("pic")} />
      </Card>
      {/* Action Bar – keluar dari padding konten agar selebar layar */}
      <div className="mt-auto sticky bottom-0 z-20 -mx-[16px] -mb-[16px] w-[calc(100%+32px)] h-fit shrink-0 flex gap-[8px] pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line flex-wrap">
        {a.requestInfo && <NeedInfoButton t={t} />}
        {a.answer && <AnswerButton t={t} />}
        {a.respond ? (
          <RespondButton t={t} priority={priority} />
        ) : a.escalate ? (
          <EscalateButton t={t} short />
        ) : a.decide ? (
          <>
            <DecideButton t={t} kind="CR" className={BTN_SECONDARY} />
            <DecideButton t={t} kind="BUG" className={BTN_PRIMARY} />
          </>
        ) : null}
        {!anyAction && (
          <Button href={`/t-m17?no=${encodeURIComponent(t.number)}`} icon={MessageCircleIcon} className="flex-1 h-[46px] min-w-0">
            {tr("openDiscussion")}
          </Button>
        )}
      </div>
    </>
  );
}

function AssigneeSelect({ t, members, disabled, onPick, label }: { t: TicketDetail; members: Member[]; disabled: boolean; onPick: (id: string) => void; label: string }) {
  const tr = useTranslations("teamMobile.actions");
  const current = t.assignee?.id ?? "";
  const options = members.some((m) => m.id === current) || !t.assignee ? members : [...members, { id: t.assignee.id, name: t.assignee.name, level: null, jobTitle: "" }];
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
      <div className="text-[12px] text-ink font-semibold whitespace-nowrap">{label}</div>
      <label className="relative w-full h-[42px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary">
        <UserIcon className="size-[15px] shrink-0 text-ink-2" />
        <div className="text-[14px] flex-1 min-w-0 truncate text-ink font-normal">{t.assignee ? `${options.find((m) => m.id === current)?.level ?? ""}${options.find((m) => m.id === current)?.level ? " · " : ""}${t.assignee.name}` : tr("unassigned")}</div>
        {!disabled && <ChevronDownIcon className="size-[16px] shrink-0 text-ink-2" />}
        {!disabled && (
          <select aria-label={label} value={current} onChange={(e) => onPick(e.target.value)} className="absolute inset-0 w-full cursor-pointer opacity-0">
            <option value="">{tr("unassigned")}</option>
            {options.map((m) => (
              <option key={m.id} value={m.id}>
                {m.level ? `${m.level} · ` : ""}
                {m.name}
              </option>
            ))}
          </select>
        )}
      </label>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sheet "Tindakan L1" (T-M17 / T-M17b) + pemicu
// ---------------------------------------------------------------------------

const SheetCtx = createContext<(() => void) | null>(null);

export function TicketActionsProvider({
  t,
  members,
  initialOpen = false,
  closeHref,
  slaText,
  children,
}: {
  t: TicketDetail;
  members: Member[];
  initialOpen?: boolean;
  /** T-M17b: setelah sheet ditutup, ganti URL ke layar tanpa sheet. */
  closeHref?: string;
  slaText?: string | null;
  children: React.ReactNode;
}) {
  const tr = useTranslations("teamMobile.actions");
  const router = useRouter();
  const [open, setOpen] = useState(initialOpen);
  const enabled = hasTeamActions(t);
  const close = () => {
    setOpen(false);
    if (closeHref) router.replace(closeHref, { scroll: false });
  };
  return (
    <SheetCtx.Provider value={enabled ? () => setOpen(true) : null}>
      {children}
      {enabled && (
        <Dialog open={open} onClose={close} variant="sheet" label={tr("sheetLabel")}>
          {open && <ActionSheetPanel t={t} members={members} onClose={close} slaText={slaText} />}
        </Dialog>
      )}
    </SheetCtx.Provider>
  );
}

/** Tombol pembuka sheet tindakan; tersembunyi bila pengguna tidak punya tindakan apa pun. */
export function TicketActionsTrigger({ className, children, "aria-label": ariaLabel }: { className?: string; children: React.ReactNode; "aria-label"?: string }) {
  const open = useContext(SheetCtx);
  if (!open) return null;
  return (
    <button type="button" aria-haspopup="dialog" aria-label={ariaLabel} onClick={open} className={className}>
      {children}
    </button>
  );
}

/** Label tombol: "Tindakan L1" / "Tindakan L2" … sesuai level pengguna. */
export function ActionsLabel() {
  const app = useApp();
  const tr = useTranslations("teamMobile.actions");
  return <>{tr("title", { level: app?.user.level ?? tr("team") })}</>;
}

function ActionSheetPanel({ t, members, onClose, slaText }: { t: TicketDetail; members: Member[]; onClose: () => void; slaText?: string | null }) {
  const a = t.team!.actions;
  const app = useApp();
  const tr = useTranslations("teamMobile.actions");
  const tc = useTranslations("common");
  const L = useLabels();
  const [priority, setPriority] = useState<Priority>(t.team!.priority as Priority);
  const [note, setNote] = useState(t.followUpNote ?? "");
  const save = useFieldSavers(t);
  const noteSave = useAction(updateTeamFieldsAction, { success: tr("noteSaved"), description: tr("noteSavedDesc") });
  const pause = useAction(updateTeamFieldsAction, { success: (_d) => tr("slaUpdated") });
  const [paused, setPaused] = useState(!!t.team!.customerSideIssue);
  const canClassify = a.classify && !classLocked(t);
  const canPriority = a.respond || a.editFollowUp;
  const noteChanged = note.trim() !== (t.followUpNote ?? "").trim();
  const field = "relative w-full h-[42px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary";

  return (
    <div className="w-full h-fit shadow-[0px_-6px_24px_#1118272E] flex flex-col gap-[14px] pt-[10px] px-[16px] pb-[26px] items-start bg-surface rounded-[22px_22px_0px_0px]">
      {/* Handle Wrap */}
      <div className="w-full h-fit shrink-0 flex justify-center items-start">
        <div className="w-[40px] shrink-0 h-[4px] bg-line rounded-full" />
      </div>
      {/* Sheet Head */}
      <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[17px] text-ink font-bold whitespace-nowrap">{tr("title", { level: app?.user.level ?? tr("team") })}</div>
          <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">
            {t.number}
            {slaText ? ` · ${slaText}` : ` · ${t.status}`}
          </div>
        </div>
        <button type="button" aria-label={tc("close")} onClick={onClose} className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-full text-left">
          <XIcon className="size-[16px] shrink-0 text-ink" />
        </button>
      </div>
      {/* Field Row */}
      <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
        <div className="flex-1 min-w-[140px] h-fit flex flex-col gap-[6px] items-start">
          <div className="text-[12px] text-ink font-semibold whitespace-nowrap">{tr("priority")}</div>
          <label className={field}>
            <FlagIcon className="size-[15px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-normal">{L.priority(priority)}</div>
            {canPriority && <ChevronDownIcon className="size-[16px] shrink-0 text-ink-2" />}
            {canPriority && (
              <select
                aria-label={tr("priority")}
                value={priority}
                disabled={save.pending}
                onChange={(e) => {
                  const p = e.target.value as Priority;
                  setPriority(p);
                  if (!a.respond) save.priority(p);
                }}
                className="absolute inset-0 w-full cursor-pointer opacity-0"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {L.priority(p)}
                  </option>
                ))}
              </select>
            )}
          </label>
        </div>
        <div className="flex-1 min-w-[140px] h-fit flex flex-col gap-[6px] items-start">
          <div className="text-[12px] text-ink font-semibold whitespace-nowrap">{tr("classification", { stage: L.classificationStage(t.classificationStage === "final" ? "final" : "initial") })}</div>
          <label className={field}>
            <BugIcon className="size-[15px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-normal truncate">{t.classification ? L.classification(t.classification) : tr("choose")}</div>
            {canClassify && <ChevronDownIcon className="size-[16px] shrink-0 text-ink-2" />}
            {canClassify && (
              <select aria-label={tr("classificationLabel")} value={t.classification ?? ""} disabled={save.pending} onChange={(e) => e.target.value && save.classify(e.target.value as Classification)} className="absolute inset-0 w-full cursor-pointer opacity-0">
                {!t.classification && <option value="">{tr("choose")}</option>}
                {CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {L.classification(c)}
                  </option>
                ))}
              </select>
            )}
          </label>
        </div>
      </div>
      {/* Field Penanggung jawab */}
      <AssigneeSelect t={t} members={members} disabled={!a.editFollowUp || save.pending} onPick={save.assignee} label={tr("owner")} />
      {/* Field Catatan */}
      {a.editFollowUp && (
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink font-semibold whitespace-nowrap">{tr("followUp")}</div>
            <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[1px] px-[7px] items-center bg-info-tint rounded-full">
              <div className="text-[10px] text-info-dark font-semibold whitespace-nowrap">{tr("visibleToCustomer")}</div>
            </div>
            <div className="flex-1" />
            {!a.respond && noteChanged && (
              <button type="button" disabled={noteSave.pending} onClick={() => noteSave.call(t.id, { followUpNote: note.trim() })} className="text-[12px] font-semibold text-primary disabled:opacity-50">
                {noteSave.pending ? tr("saving") : tr("save")}
              </button>
            )}
          </div>
          <label className="w-full h-[70px] shrink-0 flex py-[10px] px-[12px] items-start outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={tr("followUpPlaceholder")}
              rows={3}
              aria-label={tr("followUp")}
              className="text-[14px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3"
            />
          </label>
        </div>
      )}
      {/* Aksi utama */}
      {a.respond && <RespondButton t={t} priority={priority} note={note} className={buttonClass("primary", "md", "w-full h-[46px] rounded-[12px]")} />}
      {!a.respond && a.escalate && <EscalateButton t={t} className={buttonClass("primary", "md", "w-full h-[46px] rounded-[12px]")} />}
      {a.decide && (
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
          <DecideButton t={t} kind="BUG" className={buttonClass("primary", "md", "flex-1 h-[46px] min-w-0 gap-[6px] rounded-[12px]")} />
          <DecideButton t={t} kind="CR" className={buttonClass("secondary", "md", "flex-1 h-[46px] min-w-0 gap-[6px] rounded-[12px]")} />
        </div>
      )}
      {/* Secondary Actions */}
      {(a.requestInfo || a.answer) && (
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
          {a.requestInfo && <NeedInfoButton t={t} icon={MessageCircleIcon} className={buttonClass("secondary", "md", "flex-1 h-[42px] min-w-0 gap-[6px] rounded-[12px]")} />}
          {a.answer && <AnswerButton t={t} className={buttonClass("secondary", "md", "flex-1 h-[42px] min-w-0 gap-[6px] rounded-[12px]")} />}
        </div>
      )}
      {/* Ruang lingkup CR + pembatalan */}
      <ScopeAndCancelActions t={t} />
      {/* Pause SLA Row */}
      {a.editFollowUp && (
        <button
          type="button"
          role="switch"
          aria-checked={paused}
          disabled={pause.pending}
          onClick={async () => {
            const next = !paused;
            setPaused(next);
            const res = await pause.call(t.id, { customerSideIssue: next });
            if (!res.ok) setPaused(!next);
          }}
          className="w-full h-fit shrink-0 flex gap-[10px] py-[10px] px-[12px] items-center bg-canvas rounded-[12px] text-left"
        >
          <span className={`relative h-[20px] w-[34px] shrink-0 rounded-full transition-colors ${paused ? "bg-primary" : "bg-line-strong"}`}>
            <span className={`absolute top-[2px] size-[16px] rounded-full bg-white shadow transition-[left] ${paused ? "left-[16px]" : "left-[2px]"}`} />
          </span>
          <div className="flex-1 h-fit flex flex-col gap-[1px] items-start min-w-0">
            <div className="text-[13px] text-ink font-semibold">{tr("customerIssue")}</div>
            <div className="text-[11px] text-ink-2 font-normal">{tr("customerIssueHint")}</div>
          </div>
          {pause.pending && <LoaderCircleIcon className="size-[14px] shrink-0 animate-spin text-ink-3" />}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ruang lingkup CR (PRD v1.7 §11.1–11.2) & pembatalan (§11.5, §11.5a) di sheet tindakan
// ---------------------------------------------------------------------------

function ScopeAndCancelActions({ t }: { t: TicketDetail }) {
  const a = t.team!.actions;
  const ts = useTranslations("scope.team");
  const tp = useTranslations("team.panel");
  const cancelCR = useAction(cancelCRAction, { success: tp("crCancelled") });
  const closeCR = useAction(closeCRAction, { success: tp("crClosed") });
  const version = activeScopeVersion(t.scope);
  const initial = scopeContentOf(version, t.baselineRef);
  const primary = buttonClass("primary", "md", "w-full h-[46px] rounded-[12px]");
  const secondary = buttonClass("secondary", "md", "flex-1 h-[42px] min-w-0 gap-[6px] rounded-[12px]");
  const danger = buttonClass("secondary", "md", "flex-1 h-[42px] min-w-0 gap-[6px] rounded-[12px] text-primary");
  const scope = hasScopeActions(t);
  const cancels = t.actions.cancel || t.actions.cancelCR || t.actions.closeCR;
  if (!scope && !cancels) return null;
  return (
    <>
      {scope && (
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-stretch">
          <div className="text-[12px] text-ink font-semibold">{ts("section")}</div>
          {a.draftScope && <ScopeDraftButton ticketId={t.id} status={t.status} initial={initial} className={primary} />}
          {a.setMandays && <MandaysButton ticketId={t.id} initial={{ mandays: t.scope?.mandays ?? null, scheduleStart: t.scope?.scheduleStart ?? null, scheduleEnd: t.scope?.scheduleEnd ?? null }} className={primary} />}
          {a.resolveDispute && <ScopeDisputeResolveButton ticketId={t.id} number={t.number} className={primary} />}
          {(a.editScope || a.escalateDispute) && (
            <div className="w-full flex gap-[10px] flex-wrap">
              {a.editScope && version && version.status !== "draft" && <ScopeEditButton ticketId={t.id} status={t.status} initial={initial} className={secondary} />}
              {a.escalateDispute && <ScopeDisputeEscalateButton ticketId={t.id} number={t.number} className={secondary} />}
            </div>
          )}
        </div>
      )}
      {cancels && (
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
          {t.actions.cancel && <CancelTicketButton ticketId={t.id} number={t.number} team className={danger} />}
          {t.actions.cancelCR && (
            <ConfirmButton
              className={danger}
              spec={{
                icon: CircleStopIcon,
                tone: "danger",
                title: tp("cancelCrTitle", { number: t.number }),
                description: tp("cancelCrDesc"),
                reason: { label: tp("reasonLabel"), placeholder: tp("cancelCrPlaceholder") },
                confirm: tp("cancelCr"),
              }}
              onConfirm={(r) => cancelCR.call(t.id, r)}
            >
              <CircleStopIcon className="size-[14px] shrink-0" />
              {tp("cancelCr")}
            </ConfirmButton>
          )}
          {t.actions.closeCR && <CloseCRButton ticketId={t.id} number={t.number} onConfirm={(r) => closeCR.call(t.id, r)} className={danger} />}
        </div>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Analisis Developer (internal) – Ubah oleh L3
// ---------------------------------------------------------------------------

export function DeveloperAnalysisCard({ t }: { t: TicketDetail }) {
  const tr = useTranslations("teamMobile.actions");
  const [open, setOpen] = useState(false);
  const { call } = useAction(updateTeamFieldsAction, { success: tr("analysisSaved") });
  const text = t.team?.developerAnalysis;
  const canEdit = !!t.team?.actions.editAnalysis;
  if (!text && !canEdit) return null;
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] py-[12px] px-[14px] items-start bg-warning-tint outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[14px]">
      <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
        <LockIcon className="size-[13px] shrink-0 text-warning-dark" />
        <div className="text-[12px] flex-1 text-warning-dark font-bold">{tr("analysisHeading")}</div>
        {canEdit && (
          <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-[4px] text-[12px] text-primary font-semibold whitespace-nowrap">
            <PencilIcon className="size-[11px]" />
            {text ? tr("edit") : tr("fill")}
          </button>
        )}
      </div>
      <div className="text-[12px] leading-[18px] w-full text-[#78350F] font-normal whitespace-pre-wrap break-words">{text || tr("analysisEmpty")}</div>
      {canEdit && (
        <ConfirmDialog
          open={open}
          onClose={() => setOpen(false)}
          spec={{
            icon: PencilIcon,
            tone: "info",
            title: tr("analysisTitle"),
            description: tr("analysisDesc"),
            reason: { label: tr("analysisLabel"), placeholder: tr("analysisPlaceholder"), min: 1, initial: text ?? "" },
            confirm: tr("save"),
          }}
          onConfirm={(v) => call(t.id, { developerAnalysis: v })}
        />
      )}
    </div>
  );
}
