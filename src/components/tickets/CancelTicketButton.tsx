"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { BanIcon, XIcon } from "lucide-react";
import { cancelTicketAction } from "@/app/actions/tickets";
import { useAction } from "@/components/app/use-action";
import { Button, buttonClass } from "@/components/ui/button";
import { Dialog, DialogClose } from "@/components/ui/dialog";

/**
 * Batalkan Tiket non-CR (PRD v1.7 §11.5a): alasan wajib (min. 10 karakter) + pilihan cepat
 * Sudah normal kembali / Duplikat / Salah lapor / Tidak diperlukan lagi. Boleh-tidaknya dari `detail.actions.cancel`
 * (Diterima; Pertanyaan/Data Master saat Ditinjau/Butuh Info; Bug sebelum Under Development) – ditegakkan server.
 * Label chip boleh lebih pendek dari teks alasan yang diisikan (mis. "Duplikat" → "Duplikat dengan tiket lain").
 */
const CHIPS = ["normal", "duplicate", "wrong", "notNeeded"] as const;
const MIN = 10;

/** Panel Batalkan Tiket (alasan wajib + chip alasan cepat, PRD §11.5a) - dipakai juga sheet aksi mobile. */
export function CancelPanel({ ticketId, number, team, onDone }: { ticketId: number; number: string; team: boolean; onDone: () => void }) {
  const t = useTranslations("tickets.action");
  const tc = useTranslations("dialog");
  const id = useId();
  const [text, setText] = useState("");
  const { call, pending } = useAction(cancelTicketAction, { success: t("cancelledToast"), description: team ? t("cancelledToastTeam") : undefined, onSuccess: onDone });
  const ok = text.trim().length >= MIN;
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-[18px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]">
      <div className="flex items-start gap-[14px]">
        <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary-hover">
          <BanIcon className="size-[22px]" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
          <h2 className="text-[17px] font-bold leading-[23px] text-ink">{t("cancelTitle", { number })}</h2>
          <div className="text-[14px] leading-[21px] text-ink-2">{team ? t("cancelDescTeam") : t("cancelDesc")}</div>
        </div>
        <DialogClose aria-label={tc("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
          <XIcon className="size-[18px]" />
        </DialogClose>
      </div>
      <div className="flex flex-col gap-[8px]">
        <label htmlFor={id} className="text-[13px] font-semibold text-ink">
          {t("cancelLabel")} <span className="text-primary">*</span>
        </label>
        <div className="flex flex-wrap gap-[8px]">
          {CHIPS.map((c) => {
            const value = t(`cancelChipText.${c}`);
            return (
              <button
                key={c}
                type="button"
                aria-pressed={text === value}
                onClick={() => setText(value)}
                className="rounded-full px-[10px] py-[5px] text-[13px] font-medium text-ink outline outline-offset-[-0.5px] outline-line aria-pressed:bg-primary-tint aria-pressed:text-primary-hover aria-pressed:outline-primary"
              >
                {t(`cancelChip.${c}`)}
              </button>
            );
          })}
        </div>
        <textarea
          id={id}
          required
          aria-invalid={text.length > 0 && !ok}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("cancelPlaceholder")}
          rows={3}
          className="w-full resize-none rounded-[10px] bg-surface p-[12px] text-[14px] leading-[21px] text-ink outline outline-offset-[-0.5px] outline-line placeholder:text-ink-3 focus:outline-primary"
        />
        {text.length > 0 && !ok && <span className="text-[12px] text-primary">{tc("required", { min: MIN })}</span>}
      </div>
      <div className="flex justify-end gap-[10px]">
        <DialogClose className={buttonClass("secondary", "md")}>{tc("cancel")}</DialogClose>
        <Button icon={BanIcon} loading={pending} disabled={!ok || pending} onClick={() => call(ticketId, text.trim())}>
          {t("cancelConfirm")}
        </Button>
      </div>
    </div>
  );
}

export function CancelTicketButton({
  ticketId,
  number,
  team = false,
  className = buttonClass("secondary", "sm", "py-[7px]"),
}: {
  ticketId: number;
  number: string;
  /** Dibatalkan tim → pelapor menerima WA berisi alasan. */
  team?: boolean;
  className?: string;
}) {
  const t = useTranslations("tickets.action");
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" className={className} onClick={() => setOpen(true)}>
        <BanIcon className="size-[14px] shrink-0" /> {t("cancel")}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} label={t("cancelTitle", { number })}>
        {open && <CancelPanel ticketId={ticketId} number={number} team={team} onDone={() => setOpen(false)} />}
      </Dialog>
    </>
  );
}
