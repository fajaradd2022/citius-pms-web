"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowUpRightIcon,
  CalendarClockIcon,
  CheckIcon,
  FilePenLineIcon,
  GavelIcon,
  InfoIcon,
  LockIcon,
  PencilIcon,
  RotateCcwIcon,
  SaveIcon,
  SendIcon,
  TriangleAlertIcon,
  Undo2Icon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import {
  decideScopeAction,
  editScopeAction,
  escalateScopeDisputeAction,
  resolveScopeDisputeAction,
  saveScopeDraftAction,
  setMandaysAction,
  submitScopeAction,
} from "@/app/actions/work";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Button, buttonClass } from "@/components/ui/button";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { TextAreaField, TextField } from "@/components/ui/field";
import { fmtIso } from "@/lib/labels";
import { cn } from "@/lib/cn";
import type { ScopeContent } from "./scope-utils";

/**
 * Dialog & tombol Ruang Lingkup CR di dalam tiket (PRD v1.7 §11.1–11.2) – bukan dokumen terpisah lagi.
 * Dipakai kartu Ruang Lingkup di Diskusi dan panel tindakan tim (desktop & mobile).
 *
 * - Customer (PIC / Approver DSSP): Setujui (1 konfirmasi, tanpa alasan) · Minta Revisi · Batalkan Persetujuan (alasan ≥ 10).
 * - L2: Susun / Ajukan (draft + ajukan), Eskalasi Sengketa ke L4. L4: Putuskan Sengketa.
 * - L2/L3: Edit Ruang Lingkup → versi baru + catatan perubahan wajib. L3: Isi Mandays & Jadwal.
 * Aturan tetap ditegakkan di server; komponen hanya tampil bila flag aksi dari `getTicketDetail` bernilai true.
 */

export type MandaysValue = { mandays: number | null; scheduleStart: string | null; scheduleEnd: string | null };

/** Disetujui tapi belum Under Development → edit wajib disetujui ulang DSSP (keputusan 07-12-2026). */
const REAPPROVE = ["SCOPE_APPROVED", "WAITING_CREDIT"];
/** Sejak Under Development ruang lingkup terkunci untuk DSSP; edit tim langsung berlaku. */
const LOCKED = ["IN_DEVELOPMENT", "UAT", "READY_RELEASE"];

type Tone = "success" | "danger" | "warning" | "info";
const TONE_ICON: Record<Tone, string> = {
  success: "bg-success-tint text-success-dark",
  danger: "bg-primary-tint text-primary-hover",
  warning: "bg-[#FFEDD5] text-[#9A3412]",
  info: "bg-info-tint text-info-dark",
};

const MIN = 10;

/** Teks banyak baris → daftar item (baris kosong & penanda bullet/nomor dibuang). */
export function toLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((x) => x.replace(/^\s*(?:[•*-]|\d+[.)])\s+/, "").trim())
    .filter(Boolean);
}

/** Bingkai panel dialog – tampilan sama dengan ConfirmDialog (P-01). */
function Panel({
  icon: Icon,
  tone,
  title,
  description,
  wide = false,
  children,
  footer,
}: {
  icon: LucideIcon;
  tone: Tone;
  title: string;
  description?: React.ReactNode;
  wide?: boolean;
  children?: React.ReactNode;
  footer: React.ReactNode;
}) {
  const tc = useTranslations("dialog");
  return (
    <div className={cn("flex w-full flex-col gap-[18px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]", wide ? "max-w-[560px]" : "max-w-[440px]")}>
      <div className="flex items-start gap-[14px]">
        <div className={cn("flex size-[44px] shrink-0 items-center justify-center rounded-full", TONE_ICON[tone])}>
          <Icon className="size-[22px]" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
          <h2 className="text-[17px] font-bold leading-[23px] text-ink">{title}</h2>
          {description && <div className="text-[14px] leading-[21px] text-ink-2">{description}</div>}
        </div>
        <DialogClose aria-label={tc("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
          <XIcon className="size-[18px]" />
        </DialogClose>
      </div>
      {children}
      <div className="flex flex-wrap justify-end gap-[10px]">
        <DialogClose className={buttonClass("secondary", "md")}>{tc("cancel")}</DialogClose>
        {footer}
      </div>
    </div>
  );
}

function Notice({ tone, icon: Icon, children }: { tone: "warning" | "info"; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className={cn("flex w-full items-start gap-[8px] rounded-[10px] p-[12px]", tone === "warning" ? "bg-warning-tint text-warning-dark" : "bg-info-tint text-info-dark")}>
      <Icon className="mt-[1px] size-[16px] shrink-0" />
      <div className="flex-1 text-[12px] leading-[18px]">{children}</div>
    </div>
  );
}

/** Tombol pembuka dialog dengan state buka/tutup lokal. */
function Opener({ className, icon: Icon, label, children }: { className?: string; icon: LucideIcon; label: string; children: (close: () => void) => React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" className={className} onClick={() => setOpen(true)}>
        <Icon className="size-[14px] shrink-0" />
        {label}
      </button>
      <Dialog open={open} onClose={close} label={label}>
        {open && children(close)}
      </Dialog>
    </>
  );
}

// ---------------------------------------------------------------------------
// Customer: Setujui · Minta Revisi · Batalkan Persetujuan
// ---------------------------------------------------------------------------

export type ScopeDecisionFlags = { approve: boolean; revise: boolean; cancelApproval: boolean };

export function ScopeDecisionButtons({ ticketId, version, can, mobile = false }: { ticketId: number; version: number; can: ScopeDecisionFlags; mobile?: boolean }) {
  const t = useTranslations("scope.decide");
  const approve = useAction(decideScopeAction, { success: t("approvedToast"), description: t("approvedToastDesc") });
  const revise = useAction(decideScopeAction, { success: t("revisedToast"), description: t("revisedToastDesc") });
  const cancel = useAction(decideScopeAction, { success: t("cancelledToast"), description: t("cancelledToastDesc") });
  if (!can.approve && !can.revise && !can.cancelApproval) return null;
  const grow = mobile ? "flex-1 min-w-[140px]" : "";
  return (
    <div className="flex w-full flex-wrap items-center gap-[8px]">
      {can.approve && (
        <ConfirmButton
          className={buttonClass("success", "md", grow)}
          spec={{ icon: CheckIcon, tone: "success", title: t("approveTitle", { version }), description: t("approveDesc"), confirm: t("approveConfirm"), confirmIcon: CheckIcon }}
          onConfirm={() => approve.call(ticketId, "approve")}
        >
          <CheckIcon className="size-[16px] shrink-0" /> {t("approve")}
        </ConfirmButton>
      )}
      {can.revise && (
        <ConfirmButton
          className={buttonClass("secondary", "md", grow)}
          spec={{
            icon: RotateCcwIcon,
            tone: "warning",
            title: t("reviseTitle", { version }),
            description: t("reviseDesc"),
            reason: { label: t("reviseLabel"), placeholder: t("revisePlaceholder"), min: MIN },
            confirm: t("reviseConfirm"),
            confirmIcon: SendIcon,
          }}
          onConfirm={(reason) => revise.call(ticketId, "request_revision", reason)}
        >
          <RotateCcwIcon className="size-[14px] shrink-0" /> {t("revise")}
        </ConfirmButton>
      )}
      {can.cancelApproval && (
        <ConfirmButton
          className={buttonClass("secondary", "md", cn(grow, "text-primary"))}
          spec={{
            icon: Undo2Icon,
            tone: "danger",
            title: t("cancelTitle", { version }),
            description: t("cancelDesc"),
            reason: { label: t("cancelLabel"), placeholder: t("cancelPlaceholder"), min: MIN },
            confirm: t("cancelConfirm"),
            confirmIcon: Undo2Icon,
          }}
          onConfirm={(reason) => cancel.call(ticketId, "cancel_approval", reason)}
        >
          <Undo2Icon className="size-[14px] shrink-0" /> {t("cancel")}
        </ConfirmButton>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tim: Susun / Ajukan (draft) & Edit Ruang Lingkup (versi baru + catatan perubahan)
// ---------------------------------------------------------------------------

function ScopeForm({ ticketId, mode, status, initial, onDone }: { ticketId: number; mode: "draft" | "edit"; status: string; initial: ScopeContent; onDone: () => void }) {
  const t = useTranslations("scope.form");
  const [inText, setInText] = useState(initial.inScope.join("\n"));
  const [outText, setOutText] = useState(initial.outOfScope.join("\n"));
  const [baseline, setBaseline] = useState(initial.baselineRef ?? "");
  const [note, setNote] = useState(initial.note ?? "");
  const [editNote, setEditNote] = useState("");
  const draft = useAction(saveScopeDraftAction, { success: t("draftSaved"), description: t("draftSavedDesc"), onSuccess: onDone });
  const submit = useAction(submitScopeAction, { success: t("submitted"), description: t("submittedDesc"), onSuccess: onDone });
  const edit = useAction(editScopeAction, { success: t("edited"), description: (d) => (d.reapprove ? t("editedReapprove") : t("editedDesc")), onSuccess: onDone });

  const inScope = toLines(inText);
  const outOfScope = toLines(outText);
  const payload = { inScope, outOfScope, baselineRef: baseline.trim() || null, note: note.trim() || null };
  const busy = draft.pending || submit.pending || edit.pending;
  const contentOk = inScope.length > 0;
  const noteOk = editNote.trim().length >= MIN;
  const reapprove = mode === "edit" && REAPPROVE.includes(status);
  const locked = mode === "edit" && LOCKED.includes(status);

  return (
    <Panel
      wide
      icon={mode === "draft" ? FilePenLineIcon : PencilIcon}
      tone="info"
      title={mode === "draft" ? t("draftTitle") : t("editTitle")}
      description={mode === "draft" ? t("draftDesc") : t("editDesc")}
      footer={
        mode === "draft" ? (
          <>
            <Button variant="secondary" icon={SaveIcon} loading={draft.pending} disabled={!contentOk || busy} onClick={() => draft.call(ticketId, payload)}>
              {t("saveDraft")}
            </Button>
            <Button icon={SendIcon} loading={submit.pending} disabled={!contentOk || busy} onClick={() => submit.call(ticketId, payload)}>
              {t("submit")}
            </Button>
          </>
        ) : (
          <Button icon={SaveIcon} loading={edit.pending} disabled={!contentOk || !noteOk || busy} onClick={() => edit.call(ticketId, { ...payload, editNote: editNote.trim() })}>
            {t("saveEdit")}
          </Button>
        )
      }
    >
      <TextAreaField
        label={t("inScope")}
        required
        rows={5}
        value={inText}
        onChange={(e) => setInText(e.target.value)}
        placeholder={t("inScopePlaceholder")}
        hint={t("items", { count: inScope.length })}
        error={inText.trim() && !contentOk ? t("inScopeRequired") : null}
      />
      <TextAreaField label={t("outOfScope")} rows={3} value={outText} onChange={(e) => setOutText(e.target.value)} placeholder={t("outOfScopePlaceholder")} hint={t("items", { count: outOfScope.length })} />
      <TextField label={t("baseline")} value={baseline} maxLength={200} onChange={(e) => setBaseline(e.target.value)} placeholder={t("baselinePlaceholder")} />
      <TextAreaField label={t("note")} rows={2} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} placeholder={t("notePlaceholder")} />
      {mode === "edit" && (
        <TextAreaField
          label={t("editNote")}
          required
          rows={2}
          value={editNote}
          onChange={(e) => setEditNote(e.target.value)}
          placeholder={t("editNotePlaceholder")}
          error={editNote.length > 0 && !noteOk ? t("min", { min: MIN }) : null}
          hint={t("editNoteHint")}
        />
      )}
      {reapprove && (
        <Notice tone="warning" icon={TriangleAlertIcon}>
          {t("reapproveWarning")}
        </Notice>
      )}
      {locked && (
        <Notice tone="info" icon={LockIcon}>
          {t("lockedInfo")}
        </Notice>
      )}
      {mode === "draft" && (
        <Notice tone="info" icon={InfoIcon}>
          {t("draftInfo")}
        </Notice>
      )}
    </Panel>
  );
}

/** "Susun / Ajukan Ruang Lingkup" (L2, status SCOPE_DRAFTING) – simpan draft atau ajukan ke customer. */
export function ScopeDraftButton({ ticketId, status, initial, className = buttonClass("primary", "md", "w-full") }: { ticketId: number; status: string; initial: ScopeContent; className?: string }) {
  const t = useTranslations("scope.form");
  return (
    <Opener className={className} icon={FilePenLineIcon} label={t("draftButton")}>
      {(close) => <ScopeForm ticketId={ticketId} mode="draft" status={status} initial={initial} onDone={close} />}
    </Opener>
  );
}

/** "Edit Ruang Lingkup" (L2/L3, setelah diajukan) – versi baru dengan catatan perubahan wajib. */
export function ScopeEditButton({ ticketId, status, initial, className = buttonClass("secondary", "md", "w-full") }: { ticketId: number; status: string; initial: ScopeContent; className?: string }) {
  const t = useTranslations("scope.form");
  return (
    <Opener className={className} icon={PencilIcon} label={t("editButton")}>
      {(close) => <ScopeForm ticketId={ticketId} mode="edit" status={status} initial={initial} onDone={close} />}
    </Opener>
  );
}

// ---------------------------------------------------------------------------
// L3: Isi Mandays & Jadwal (tanpa persetujuan customer) → Under Development / Menunggu Kredit
// ---------------------------------------------------------------------------

function MandaysForm({ ticketId, initial, onDone }: { ticketId: number; initial: MandaysValue; onDone: () => void }) {
  const t = useTranslations("scope.mandays");
  const [mandays, setMandays] = useState(initial.mandays != null ? String(initial.mandays) : "");
  const [start, setStart] = useState(initial.scheduleStart ?? fmtIso(new Date()));
  const [end, setEnd] = useState(initial.scheduleEnd ?? "");
  const save = useAction(setMandaysAction, {
    success: (d) => (d.status === "started" ? t("started") : t("waitingCredit")),
    description: (d) => (d.status === "started" ? t("startedDesc") : t("waitingCreditDesc")),
    onSuccess: onDone,
  });
  const n = Number(mandays.replace(",", "."));
  const mandaysOk = mandays.trim() !== "" && Number.isFinite(n) && n > 0 && n <= 999 && Math.round(n * 10) === n * 10;
  const datesOk = /^\d{4}-\d{2}-\d{2}$/.test(start) && /^\d{4}-\d{2}-\d{2}$/.test(end) && end >= start;
  return (
    <Panel
      icon={CalendarClockIcon}
      tone="info"
      title={t("title")}
      description={t("desc")}
      footer={
        <Button icon={CheckIcon} loading={save.pending} disabled={!mandaysOk || !datesOk || save.pending} onClick={() => save.call(ticketId, { mandays: n, scheduleStart: start, scheduleEnd: end })}>
          {t("confirm")}
        </Button>
      }
    >
      <TextField
        label={t("mandays")}
        required
        type="number"
        inputMode="decimal"
        min={0.5}
        step={0.5}
        max={999}
        value={mandays}
        onChange={(e) => setMandays(e.target.value)}
        placeholder="2"
        hint={t("mandaysHint")}
        error={mandays.trim() && !mandaysOk ? t("mandaysInvalid") : null}
      />
      <div className="flex w-full flex-wrap gap-[12px] [&>*]:min-w-[160px] [&>*]:flex-1">
        <TextField label={t("start")} required type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        <TextField label={t("end")} required type="date" min={start || undefined} value={end} onChange={(e) => setEnd(e.target.value)} error={end && start && end < start ? t("endBeforeStart") : null} />
      </div>
      <Notice tone="warning" icon={LockIcon}>
        {t("lockWarning")}
      </Notice>
    </Panel>
  );
}

export function MandaysButton({ ticketId, initial, className = buttonClass("primary", "md", "w-full") }: { ticketId: number; initial: MandaysValue; className?: string }) {
  const t = useTranslations("scope.mandays");
  return (
    <Opener className={className} icon={CalendarClockIcon} label={t("button")}>
      {(close) => <MandaysForm ticketId={ticketId} initial={initial} onDone={close} />}
    </Opener>
  );
}

// ---------------------------------------------------------------------------
// Sengketa: L2 eskalasi ke L4 · L4 memutuskan (setujui / revisi / tutup)
// ---------------------------------------------------------------------------

export function ScopeDisputeEscalateButton({ ticketId, number, className = buttonClass("secondary", "md", "w-full") }: { ticketId: number; number: string; className?: string }) {
  const t = useTranslations("scope.dispute");
  const { call } = useAction(escalateScopeDisputeAction, { success: t("escalated"), description: t("escalatedDesc") });
  return (
    <ConfirmButton
      className={className}
      spec={{
        icon: ArrowUpRightIcon,
        tone: "warning",
        title: t("escalateTitle", { number }),
        description: t("escalateDesc"),
        reason: { label: t("escalateLabel"), placeholder: t("escalatePlaceholder"), min: MIN },
        confirm: t("escalateConfirm"),
        confirmIcon: ArrowUpRightIcon,
      }}
      onConfirm={(note) => call(ticketId, note)}
    >
      <ArrowUpRightIcon className="size-[14px] shrink-0" />
      {t("escalate")}
    </ConfirmButton>
  );
}

type Outcome = "approve" | "revise" | "close";
const OUTCOMES: Outcome[] = ["approve", "revise", "close"];

function ResolveForm({ ticketId, number, onDone }: { ticketId: number; number: string; onDone: () => void }) {
  const t = useTranslations("scope.dispute");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [note, setNote] = useState("");
  const { call, pending } = useAction(resolveScopeDisputeAction, { success: t("resolved"), onSuccess: onDone });
  const noteOk = note.trim().length >= MIN;
  return (
    <Panel
      icon={GavelIcon}
      tone={outcome === "close" ? "danger" : "info"}
      title={t("resolveTitle", { number })}
      description={t("resolveDesc")}
      footer={
        <Button icon={GavelIcon} loading={pending} disabled={!outcome || !noteOk || pending} onClick={() => outcome && call(ticketId, outcome, note.trim())}>
          {t("resolveConfirm")}
        </Button>
      }
    >
      <div role="radiogroup" aria-label={t("outcome")} className="flex w-full flex-col gap-[8px]">
        <span className="text-[13px] font-semibold text-ink">
          {t("outcome")} <span className="text-primary">*</span>
        </span>
        {OUTCOMES.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={outcome === o}
            onClick={() => setOutcome(o)}
            className="flex w-full flex-col items-start gap-[2px] rounded-[10px] px-[12px] py-[10px] text-left outline outline-offset-[-0.5px] outline-line aria-checked:bg-primary-tint aria-checked:outline-primary"
          >
            <span className="text-[14px] font-semibold text-ink">{t(`outcomes.${o}`)}</span>
            <span className="text-[12px] leading-[18px] text-ink-2">{t(`outcomesHint.${o}`)}</span>
          </button>
        ))}
      </div>
      <TextAreaField label={t("noteLabel")} required rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("notePlaceholder")} error={note.length > 0 && !noteOk ? t("min", { min: MIN }) : null} />
    </Panel>
  );
}

export function ScopeDisputeResolveButton({ ticketId, number, className = buttonClass("primary", "md", "w-full") }: { ticketId: number; number: string; className?: string }) {
  const t = useTranslations("scope.dispute");
  return (
    <Opener className={className} icon={GavelIcon} label={t("resolve")}>
      {(close) => <ResolveForm ticketId={ticketId} number={number} onDone={close} />}
    </Opener>
  );
}
