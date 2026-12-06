"use client";

import { useState } from "react";
import { DownloadIcon, EllipsisIcon, FilePenLineIcon, GavelIcon, RotateCcwIcon, SendIcon, ShieldAlertIcon, XCircleIcon, XIcon, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { escalateDisputeAction, resolveDisputeAction, reviseMouAction, sendMouAction } from "@/app/actions/work";
import { ConfirmButton, InfoRow } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { buttonClass } from "@/components/ui/button";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { useFmt } from "@/i18n/format";

export type MouCan = { send: boolean; revise: boolean; escalate: boolean; resolveDispute: boolean };

const MENU_ITEM = "flex w-full items-center gap-[12px] rounded-[12px] px-[12px] py-[12px] text-left text-[14px] font-semibold text-ink hover:bg-canvas";

/** Menu ⋮ Detail MoU: PDF, Revisi / Eskalasi (L2, MoU ditolak), Keputusan sengketa (L4). */
export function MouMenu({ mouId, number, can }: { mouId: number; number: string; can: MouCan }) {
  const t = useTranslations("teamMobile.mou");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const revise = useAction(reviseMouAction, { success: t("revised"), description: t("revisedDesc"), onSuccess: close });
  const escalate = useAction(escalateDisputeAction, { success: t("escalated"), onSuccess: close });
  const resolve = useAction(resolveDisputeAction, { success: t("resolved"), onSuccess: close });
  const outcomes: { key: "resend" | "revise" | "close"; label: string; icon: LucideIcon; tone: "info" | "warning" | "danger" }[] = [
    { key: "resend", label: t("outcome.resend"), icon: SendIcon, tone: "info" },
    { key: "revise", label: t("outcome.revise"), icon: FilePenLineIcon, tone: "warning" },
    { key: "close", label: t("outcome.close"), icon: XCircleIcon, tone: "danger" },
  ];

  return (
    <>
      <button type="button" aria-label={t("menu")} aria-haspopup="dialog" onClick={() => setOpen(true)} className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
        <EllipsisIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
      </button>
      <Dialog open={open} onClose={close} variant="sheet" label={t("menuLabel")}>
        <div className="flex w-full flex-col gap-[4px] rounded-t-[20px] bg-surface px-[12px] pt-[10px] pb-[24px]">
          <div className="mx-auto mb-[6px] h-[4px] w-[40px] rounded-full bg-line-strong" />
          <div className="flex items-center px-[4px] pb-[6px]">
            <div className="flex-1 text-[16px] font-bold text-ink">{number}</div>
            <DialogClose aria-label={tc("close")} className="rounded-full p-[6px] text-ink-3 hover:bg-canvas">
              <XIcon className="size-[18px]" />
            </DialogClose>
          </div>
          <a href={`/api/mous/${encodeURIComponent(number)}/pdf`} target="_blank" rel="noreferrer" className={MENU_ITEM}>
            <DownloadIcon className="size-[18px] text-ink-2" /> {t("pdf")}
          </a>
          {can.revise && (
            <ConfirmButton
              className={MENU_ITEM}
              spec={{ icon: RotateCcwIcon, tone: "warning", title: t("reviseTitle"), description: t("reviseDesc"), confirm: t("reviseConfirm") }}
              onConfirm={() => revise.call(mouId)}
            >
              <RotateCcwIcon className="size-[18px] text-ink-2" /> {t("outcome.revise")}
            </ConfirmButton>
          )}
          {can.escalate && (
            <ConfirmButton
              className={MENU_ITEM}
              spec={{ icon: ShieldAlertIcon, tone: "danger", title: t("escalateTitle"), description: t("escalateDesc"), confirm: t("escalateConfirm") }}
              onConfirm={() => escalate.call(mouId)}
            >
              <ShieldAlertIcon className="size-[18px] text-ink-2" /> {t("escalate")}
            </ConfirmButton>
          )}
          {can.resolveDispute &&
            outcomes.map((o) => (
              <ConfirmButton
                key={o.key}
                className={MENU_ITEM}
                spec={{
                  icon: GavelIcon,
                  tone: o.tone,
                  title: t("decisionTitle", { outcome: o.label }),
                  description: t("decisionDesc"),
                  reason: { label: t("decisionNote"), placeholder: t("decisionPlaceholder") },
                  confirm: o.label,
                }}
                onConfirm={(note) => resolve.call(mouId, o.key, note)}
              >
                <o.icon className="size-[18px] text-ink-2" /> {o.label}
              </ConfirmButton>
            ))}
        </div>
      </Dialog>
    </>
  );
}

/** Footer "Kirim ke Customer" - aktif setelah semua ruang lingkup, mandays & jadwal lengkap (PRD §11.1). */
export function MouSendBar({ mouId, number, ready, total, signer, itemCount }: { mouId: number; number: string; ready: boolean; total: number; signer: string; itemCount: number }) {
  const t = useTranslations("teamMobile.mou");
  const f = useFmt();
  const send = useAction(sendMouAction, { success: t("sent", { number }), description: (d) => t("sentDesc", { signer: d.signerRole === "approver" ? "Approver" : "PIC" }) });
  return (
    <div className="mt-auto sticky bottom-0 z-20 w-full h-fit shrink-0 flex flex-col gap-[6px] pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line">
      <ConfirmButton
        disabled={!ready || send.pending}
        className={buttonClass("primary", "lg", "w-full")}
        spec={{
          icon: SendIcon,
          tone: "info",
          title: t("sendTitle", { number }),
          description: t("sendDesc"),
          body: (
            <div className="flex flex-col gap-[6px] rounded-[10px] bg-canvas p-[12px]">
              <InfoRow label={t("crCount")} value={itemCount} />
              <InfoRow label={t("total")} value={f.mandays(total)} />
              <InfoRow label={t("signer")} value={signer} />
            </div>
          ),
          confirm: t("sendConfirm"),
          confirmIcon: SendIcon,
        }}
        onConfirm={() => send.call(mouId)}
      >
        <SendIcon className="size-[16px] shrink-0" />
        {t("send")}
      </ConfirmButton>
      {!ready && <div className="text-[11px] text-ink-3 font-normal">{t("sendHint")}</div>}
    </div>
  );
}
