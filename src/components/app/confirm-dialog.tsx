"use client";

import { useId, useState } from "react";
import { CheckIcon, LoaderCircleIcon, XIcon, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import type { ActionResult } from "@/lib/action-result";

/**
 * Dialog konfirmasi dinamis (PRD P-01 & §12.8) - tampilan sama dengan registry mockup, tetapi isi & aksi
 * dari data sungguhan. Alasan wajib min. 10 karakter; checklist wajib (mis. Publish Rilis) sebelum tombol aktif.
 */
export type Tone = "success" | "danger" | "warning" | "info";
const TONE: Record<Tone, { icon: string; button: string }> = {
  success: { icon: "bg-success-tint text-success-dark", button: "bg-success hover:bg-success-dark" },
  danger: { icon: "bg-primary-tint text-primary-hover", button: "bg-primary hover:bg-primary-hover" },
  warning: { icon: "bg-[#FFEDD5] text-[#9A3412]", button: "bg-primary hover:bg-primary-hover" },
  info: { icon: "bg-info-tint text-info-dark", button: "bg-primary hover:bg-primary-hover" },
};

export type ConfirmSpec = {
  icon: LucideIcon;
  tone: Tone;
  title: string;
  description: React.ReactNode;
  body?: React.ReactNode;
  confirm: string;
  confirmIcon?: LucideIcon;
  reason?: { label: string; placeholder: string; presets?: string[]; min?: number; initial?: string };
  ack?: string;
};

export function InfoRow({ label, value, tone = "text-ink" }: { label: string; value: React.ReactNode; tone?: string }) {
  return (
    <div className="flex items-center justify-between gap-[12px] text-[13px]">
      <span className="text-ink-2">{label}</span>
      <span className={`font-bold ${tone}`}>{value}</span>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  spec,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  spec: ConfirmSpec;
  /** Kembalikan hasil action; dialog tertutup hanya bila sukses. */
  onConfirm: (text: string) => Promise<ActionResult<unknown>>;
}) {
  return (
    <Dialog open={open} onClose={onClose} label={spec.title}>
      {open && <Panel spec={spec} onClose={onClose} onConfirm={onConfirm} />}
    </Dialog>
  );
}

function Panel({ spec, onClose, onConfirm }: { spec: ConfirmSpec; onClose: () => void; onConfirm: (text: string) => Promise<ActionResult<unknown>> }) {
  const [text, setText] = useState(spec.reason?.initial ?? "");
  const [ack, setAck] = useState(false);
  const [busy, setBusy] = useState(false);
  const id = useId();
  const t = useTranslations("dialog");
  const tone = TONE[spec.tone];
  const min = spec.reason?.min ?? 10;
  const reasonOk = !spec.reason || text.trim().length >= min;
  const ready = reasonOk && (!spec.ack || ack) && !busy;
  const Icon = spec.icon;
  const ConfirmIcon = spec.confirmIcon;

  return (
    <div className="flex w-full max-w-[440px] flex-col gap-[18px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]">
      <div className="flex items-start gap-[14px]">
        <div className={`flex size-[44px] shrink-0 items-center justify-center rounded-full ${tone.icon}`}>
          <Icon className="size-[22px]" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
          <h2 className="text-[17px] font-bold leading-[23px] text-ink">{spec.title}</h2>
          <div className="text-[14px] leading-[21px] text-ink-2">{spec.description}</div>
        </div>
        <DialogClose aria-label={t("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
          <XIcon className="size-[18px]" />
        </DialogClose>
      </div>
      {spec.body}
      {spec.reason && (
        <div className="flex flex-col gap-[8px]">
          <label htmlFor={id} className="text-[13px] font-semibold text-ink">
            {spec.reason.label} <span className="text-primary">*</span>
          </label>
          {spec.reason.presets && (
            <div className="flex flex-wrap gap-[8px]">
              {spec.reason.presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={text === p}
                  onClick={() => setText(p)}
                  className="rounded-full px-[10px] py-[5px] text-[13px] font-medium text-ink outline outline-offset-[-0.5px] outline-line aria-pressed:bg-primary-tint aria-pressed:text-primary-hover aria-pressed:outline-primary"
                >
                  {p}
                </button>
              ))}
            </div>
          )}
          <textarea
            id={id}
            required
            aria-invalid={text.length > 0 && !reasonOk}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={spec.reason.placeholder}
            rows={3}
            className="w-full resize-none rounded-[10px] bg-surface p-[12px] text-[14px] leading-[21px] text-ink outline outline-offset-[-0.5px] outline-line placeholder:text-ink-3 focus:outline-primary"
          />
          {text.length > 0 && !reasonOk && <span className="text-[12px] text-primary">{t("required", { min })}</span>}
        </div>
      )}
      {spec.ack && (
        <button type="button" role="checkbox" aria-checked={ack} className="flex cursor-pointer items-center gap-[10px] text-left text-[13px] text-ink" onClick={() => setAck((v) => !v)}>
          <span className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] transition-colors ${ack ? "bg-primary" : "outline-[1.5px] outline-offset-[-0.75px] outline-line-strong"}`}>
            {ack && <CheckIcon className="size-[12px] text-white" strokeWidth={3} />}
          </span>
          {spec.ack}
        </button>
      )}
      <div className="flex justify-end gap-[10px]">
        <DialogClose className="rounded-[10px] bg-surface px-[16px] py-[10px] text-[14px] font-semibold text-ink outline outline-offset-[-0.5px] outline-line hover:bg-canvas">{t("cancel")}</DialogClose>
        <button
          type="button"
          disabled={!ready}
          onClick={async () => {
            setBusy(true);
            const res = await onConfirm(text.trim());
            setBusy(false);
            if (res.ok) onClose();
          }}
          className={`flex items-center gap-[8px] rounded-[10px] px-[16px] py-[10px] text-[14px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45 ${tone.button}`}
        >
          {busy ? <LoaderCircleIcon className="size-[16px] animate-spin" /> : ConfirmIcon && <ConfirmIcon className="size-[16px]" />}
          {spec.confirm}
        </button>
      </div>
    </div>
  );
}

/** Tombol + dialog dalam satu komponen - pola paling umum di layar. */
export function ConfirmButton({
  spec,
  onConfirm,
  className,
  children,
  disabled,
}: {
  spec: ConfirmSpec;
  onConfirm: (text: string) => Promise<ActionResult<unknown>>;
  className?: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" disabled={disabled} aria-haspopup="dialog" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      <ConfirmDialog open={open} onClose={() => setOpen(false)} spec={spec} onConfirm={onConfirm} />
    </>
  );
}
