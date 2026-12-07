"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BanIcon,
  CheckCircle2Icon,
  CheckIcon,
  CircleStopIcon,
  ClipboardCheckIcon,
  ClockIcon,
  FilePenLineIcon,
  MessageSquareIcon,
  PencilIcon,
  RocketIcon,
  ThumbsDownIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import {
  cancelCRAction,
  closeCRAction,
  closePreviewAction,
  confirmResolvedAction,
  uatAcceptAction,
  uatRejectAction,
  updateTicketAction,
} from "@/app/actions/tickets";
import { ConfirmButton, ConfirmDialog, InfoRow, type ConfirmSpec } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { buttonClass } from "@/components/ui/button";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { URGENCY_LABEL } from "@/lib/labels";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import type { ActionResult } from "@/lib/action-result";
import type { TicketDetail } from "@/server/services/ticket-query";
import { CancelTicketButton } from "./CancelTicketButton";
import { activeScopeVersion, scrollToScope } from "./scope-utils";

/**
 * Kartu "Yang perlu Anda lakukan" + tombol sekunder sesuai aturan (PRD §7.6 no. 3, §11.5, §11.5a).
 * Semua aksi memanggil Server Action; angka kredit Tutup CR dihitung backend (`closePreview`).
 * CR: persetujuan ruang lingkup dilakukan di kartu Ruang Lingkup di Diskusi (anchor `#scope`) – tombol di sini
 * hanya menggulir ke kartu tersebut.
 */
type Tone = "warning" | "navy" | "info" | "success" | "neutral";
const TONES: Record<Tone, { card: string; icon: string; title: string; body: string }> = {
  warning: { card: "bg-warning-tint/60 outline-[#FDE68A]", icon: "bg-warning-dark", title: "text-warning-dark", body: "text-[#854D0E]" },
  navy: { card: "bg-[#EEF2FF] outline-[#C7D2FE]", icon: "bg-navy", title: "text-navy", body: "text-[#3730A3]" },
  info: { card: "bg-info-tint/60 outline-[#BFDBFE]", icon: "bg-info-dark", title: "text-info-dark", body: "text-[#1E40AF]" },
  success: { card: "bg-success-tint/60 outline-[#BBF7D0]", icon: "bg-success-dark", title: "text-success-dark", body: "text-[#166534]" },
  neutral: { card: "bg-surface outline-line", icon: "bg-ink-soft", title: "text-ink", body: "text-ink-2" },
};

const BTN_PRIMARY = buttonClass("primary", "md", "disabled:opacity-50");
const BTN_SUCCESS = buttonClass("success", "md", "disabled:opacity-50");
const BTN_SECONDARY = buttonClass("secondary", "sm", "py-[7px]");

export function CustomerActionCard({ detail: t, mobile = false }: { detail: TicketDetail; mobile?: boolean }) {
  const router = useRouter();
  const tr = useTranslations("tickets.action");
  const f = useFmt();
  const sys = useSystemText();
  const a = t.actions;
  const scope = t.scope;
  const activeScope = activeScopeVersion(scope);
  const target = scope?.scheduleEnd ? f.longDate(scope.scheduleEnd) : null;

  const uatOk = useAction(uatAcceptAction, { success: tr("uatOkToast"), description: tr("uatOkToastDesc") });
  const uatNo = useAction(uatRejectAction, { success: tr("uatNoToast"), description: tr("uatNoToastDesc") });
  const confirm = useAction(confirmResolvedAction, { success: tr("confirmedToast"), description: tr("confirmedDesc") });
  const cancelCR = useAction(cancelCRAction, { success: tr("cancelCRToast"), description: tr("cancelCRToastDesc") });
  const closeCR = useAction(closeCRAction, { success: tr("closedCRToast", { number: t.number }), description: (d) => tr("closedCRToastDesc", { mandays: d.consumed }) });

  const focusReply = () => {
    const el = document.querySelector<HTMLTextAreaElement>("[data-reply]");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => el?.focus(), 300);
  };

  // --- isi kartu per status -------------------------------------------------
  let tone: Tone = "neutral";
  let icon: LucideIcon = ClockIcon;
  let title = "";
  let body: React.ReactNode = "";
  let primary: React.ReactNode = null;

  if (a.confirm) {
    tone = "warning";
    icon = MessageSquareIcon;
    title = tr("confirmTitle");
    body = tr("confirmBody");
    primary = (
      <>
        <button type="button" disabled={confirm.pending} onClick={() => confirm.call(t.id)} className={BTN_SUCCESS}>
          <CheckIcon className="size-[16px]" /> {tr("confirmYes")}
        </button>
        <button type="button" onClick={focusReply} className={BTN_SECONDARY}>
          {tr("confirmNo")}
        </button>
      </>
    );
  } else if (t.status === "NEED_INFO") {
    tone = "warning";
    icon = MessageSquareIcon;
    title = tr("needInfoTitle");
    body = t.followUpNote ? sys(t.followUpNote) : tr("needInfoBody");
    primary = (
      <button type="button" onClick={focusReply} className={BTN_PRIMARY}>
        <MessageSquareIcon className="size-[16px]" /> {tr("answer")}
      </button>
    );
  } else if (t.status === "SCOPE_WAITING_APPROVAL") {
    // Persetujuan dilakukan di kartu Ruang Lingkup di Diskusi; tombol ini menggulir ke sana.
    tone = "warning";
    icon = FilePenLineIcon;
    title = a.approveScope ? tr("scopeTitle") : tr("scopeWaitingTitle");
    body = activeScope ? tr("scopeBody", { version: activeScope.version }) : tr("scopeBodyNoVersion");
    primary = activeScope && (
      <button type="button" onClick={scrollToScope} className={a.approveScope ? BTN_PRIMARY : BTN_SECONDARY}>
        <FilePenLineIcon className="size-[16px]" /> {a.approveScope ? tr("scopeApprove") : tr("scopeView")}
      </button>
    );
  } else if (t.status === "SCOPE_APPROVED" || (t.status === "WAITING_CREDIT" && scope)) {
    tone = "info";
    icon = t.status === "WAITING_CREDIT" ? ClockIcon : CheckCircle2Icon;
    title = t.status === "WAITING_CREDIT" ? tr("waitingCreditTitle") : tr("scopeApprovedTitle");
    const text = t.status === "WAITING_CREDIT" ? (t.followUpNote ? sys(t.followUpNote) : tr("reviewBody")) : tr("scopeApprovedBody");
    body = a.cancelScopeApproval || a.requestScopeRevision ? `${text} ${tr("scopeCanUndo")}` : text;
    primary = activeScope && (
      <button type="button" onClick={scrollToScope} className={BTN_SECONDARY}>
        <FilePenLineIcon className="size-[14px]" /> {tr("scopeView")}
      </button>
    );
  } else if (t.status === "UAT") {
    tone = "warning";
    icon = ClipboardCheckIcon;
    title = tr("uatTitle");
    body = tr("uatBody");
    primary = (
      <>
        <ConfirmButton
          className={BTN_SUCCESS}
          spec={{ icon: CheckCircle2Icon, tone: "success", title: tr("uatOkTitle"), description: tr("uatOkDesc", { number: t.number }), confirm: tr("uatOkConfirm"), confirmIcon: CheckIcon }}
          onConfirm={() => uatOk.call(t.id)}
        >
          <CheckIcon className="size-[16px]" /> {tr("uatOk")}
        </ConfirmButton>
        <ConfirmButton
          className={BTN_SECONDARY}
          spec={{
            icon: ThumbsDownIcon,
            tone: "warning",
            title: tr("uatNoTitle"),
            description: tr("uatNoDesc"),
            reason: { label: tr("uatNoLabel"), placeholder: tr("uatNoPlaceholder") },
            confirm: tr("uatNoConfirm"),
          }}
          onConfirm={(note) => uatNo.call(t.id, note)}
        >
          <ThumbsDownIcon className="size-[14px]" /> {tr("uatNo")}
        </ConfirmButton>
      </>
    );
  } else if (t.status === "IN_DEVELOPMENT") {
    tone = "navy";
    icon = ZapIcon;
    title = tr("devTitle");
    body = `${tr("devBody")}${target ? ` ${tr("devTarget", { date: target })}` : ""}`;
  } else if (t.status === "READY_RELEASE") {
    tone = "success";
    icon = RocketIcon;
    title = tr("releaseTitle");
    body = tr("releaseBody");
  } else if (t.status === "CLOSED") {
    tone = "success";
    icon = CheckCircle2Icon;
    title = tr("closedTitle");
    body = t.release ? tr("closedReleased", { version: t.release.version }) : (t.closeReason ? sys(t.closeReason) : tr("thanks"));
  } else if (t.status === "CANCELLED" || t.status === "TERMINATED") {
    tone = "neutral";
    icon = t.status === "CANCELLED" ? BanIcon : CircleStopIcon;
    title = t.status === "CANCELLED" ? tr("cancelledTitle") : tr("terminatedTitle");
    body = [t.closeReason ? sys(t.closeReason) : null, t.replacedBy ? tr("replacedBy", { number: t.replacedBy }) : null].filter(Boolean).join(" · ");
  } else if (t.status === "NEW") {
    tone = "info";
    icon = ClockIcon;
    title = tr("newTitle");
    body = tr("newBody");
  } else {
    tone = "info";
    icon = ClockIcon;
    title = t.status === "DISPUTE" ? tr("disputeTitle") : t.status === "WAITING_CREDIT" ? tr("waitingCreditTitle") : t.status === "SCOPE_DRAFTING" ? tr("scopeDraftingTitle") : tr("reviewTitle");
    body = t.followUpNote ? sys(t.followUpNote) : t.status === "SCOPE_DRAFTING" ? tr("scopeDraftingBody") : tr("reviewBody");
  }

  const T = TONES[tone];
  const Icon = icon;
  const secondary = (
    <>
      {a.edit && <EditTicketButton detail={t} />}
      {a.cancel && <CancelTicketButton ticketId={t.id} number={t.number} className={BTN_SECONDARY} />}
      {a.cancelCR && (
        <ConfirmButton
          className={BTN_SECONDARY}
          spec={{
            icon: BanIcon,
            tone: "warning",
            title: tr("cancelCRTitle", { number: t.number }),
            description: tr("cancelCRDesc"),
            reason: { label: tr("cancelLabel"), placeholder: tr("cancelCRPlaceholder") },
            confirm: tr("cancelCR"),
            confirmIcon: BanIcon,
          }}
          onConfirm={(r) => cancelCR.call(t.id, r)}
        >
          <BanIcon className="size-[14px]" /> {tr("cancelCR")}
        </ConfirmButton>
      )}
      {a.changeRequest && (
        <ConfirmButton
          className={BTN_SECONDARY}
          spec={{
            icon: PencilIcon,
            tone: "warning",
            title: tr("changeRequestTitle", { number: t.number }),
            description: tr("changeRequestDesc", { mandays: f.mandays(scope?.mandays) }),
            confirm: tr("continue"),
          }}
          onConfirm={async () => {
            router.push(`${mobile ? "/c-m03" : "/c-d02"}?ganti=${encodeURIComponent(t.number)}`);
            return { ok: true, data: null };
          }}
        >
          <PencilIcon className="size-[14px]" /> {tr("changeRequest")}
        </ConfirmButton>
      )}
      {a.closeCR && <CloseCRButton ticketId={t.id} number={t.number} onConfirm={(r) => closeCR.call(t.id, r)} />}
    </>
  );
  const hasSecondary = a.edit || a.cancel || a.cancelCR || a.changeRequest || a.closeCR;

  return (
    <section aria-label={tr("region")} className={`flex w-full max-w-full flex-col gap-[14px] rounded-[12px] p-[20px] outline outline-offset-[-0.5px] ${T.card}`}>
      <div className="flex w-full items-start gap-[12px]">
        <div className={`flex size-[40px] shrink-0 items-center justify-center rounded-[10px] ${T.icon}`}>
          <Icon className="size-[20px] text-white" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
          <div className={`text-[16px] font-bold ${T.title}`}>{title}</div>
          {body && <div className={`whitespace-pre-wrap text-[13px] leading-[20px] ${T.body}`}>{body}</div>}
        </div>
      </div>
      {(primary || hasSecondary) && (
        <div className={`flex w-full max-w-full flex-wrap items-center gap-[8px] ${mobile ? "[&>*]:flex-1" : ""}`}>
          {primary}
          {secondary}
          {(a.closeCR || a.changeRequest) && !mobile && (
            <>
              <div className="flex-1" />
              <div className="text-[12px] text-[#4338CA]">{tr("noCancelAfterDev")}</div>
            </>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * Pop-up Tutup CR (PRD §11.5): rincian Mandays (developer) · Dipotong · Dikembalikan dari backend (`closePreview`).
 * Dipakai kartu aksi customer & panel tindakan tim.
 */
export function CloseCRButton({ ticketId, number, onConfirm, className = BTN_SECONDARY }: { ticketId: number; number: string; onConfirm: (reason: string) => Promise<ActionResult<unknown>>; className?: string }) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<{ mandays: number; consumed: number; returned: number } | null>(null);
  const tr = useTranslations("tickets.action");
  const f = useFmt();
  const spec: ConfirmSpec = {
    icon: CircleStopIcon,
    tone: "danger",
    title: tr("closeCRTitle", { number }),
    description: tr("closeCRDesc"),
    body: (
      <div className="flex flex-col gap-[8px] rounded-[12px] bg-canvas p-[14px]">
        <InfoRow label={tr("mandaysDeveloper")} value={preview ? f.mandays(preview.mandays) : "…"} />
        <InfoRow label={tr("consumed")} value={preview ? f.mandays(preview.consumed) : "…"} tone="text-primary-hover" />
        <InfoRow label={tr("returned")} value={preview ? f.mandays(preview.returned) : "…"} />
      </div>
    ),
    reason: { label: tr("closeLabel"), placeholder: tr("cancelCRPlaceholder") },
    confirm: tr("closeCR"),
    confirmIcon: CircleStopIcon,
  };
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={async () => {
          setOpen(true);
          const res = await closePreviewAction(ticketId);
          if (res.ok) setPreview(res.data);
        }}
      >
        <CircleStopIcon className="size-[14px]" /> {tr("closeCR")}
      </button>
      <ConfirmDialog open={open} onClose={() => setOpen(false)} spec={spec} onConfirm={onConfirm} />
    </>
  );
}

/** Ubah tiket selama Diterima / Butuh Info (PRD §8.5 no. 4). */
function EditTicketButton({ detail: t }: { detail: TicketDetail }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(t.title);
  const [description, setDescription] = useState(t.description);
  const [expected, setExpected] = useState(t.expectedResult);
  const [urgency, setUrgency] = useState(t.urgency);
  const tr = useTranslations("tickets.action");
  const L = useLabels();
  const { call, pending } = useAction(updateTicketAction, { success: tr("updatedToast"), onSuccess: () => setOpen(false) });
  const field = "w-full rounded-[10px] bg-surface p-[10px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary";
  return (
    <>
      <button type="button" className={BTN_SECONDARY} onClick={() => setOpen(true)}>
        <PencilIcon className="size-[14px]" /> {tr("edit")}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} label={tr("editTitle", { number: t.number })}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            call(t.id, { title, description, expectedResult: expected, urgency });
          }}
          className="flex w-full max-w-[520px] flex-col gap-[14px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]"
        >
          <h2 className="text-[17px] font-bold text-ink">{tr("editTitle", { number: t.number })}</h2>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {tr("title")}
            <input value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} className={field} />
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {tr("description")}
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={`${field} resize-none`} />
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {tr("expected")}
            <textarea rows={2} value={expected} onChange={(e) => setExpected(e.target.value)} className={`${field} resize-none`} />
          </label>
          <div className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {tr("urgency")}
            <div className="flex gap-[8px]">
              {(Object.keys(URGENCY_LABEL) as (keyof typeof URGENCY_LABEL)[]).map((u) => (
                <button key={u} type="button" aria-pressed={urgency === u} onClick={() => setUrgency(u)} className="rounded-full px-[12px] py-[6px] text-[13px] font-medium outline outline-offset-[-0.5px] outline-line aria-pressed:bg-primary-tint aria-pressed:text-primary-hover aria-pressed:outline-primary">
                  {L.urgency(u)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-[10px]">
            <DialogClose className={buttonClass("secondary", "md")}>{tr("dialogCancel")}</DialogClose>
            <button type="submit" disabled={pending || title.trim().length < 3} className={BTN_PRIMARY}>
              {tr("save")}
            </button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
