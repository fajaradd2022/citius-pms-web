"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CircleCheckIcon, CircleXIcon, LoaderCircleIcon } from "lucide-react";
import { replyAction, uatAcceptAction, uatRejectAction } from "@/app/actions/tickets";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

/**
 * Form hasil UAT (C-M09, PRD §9.4): Sesuai → Menunggu Rilis; Belum Sesuai (catatan wajib ≥ 10 karakter) → kembali
 * ke developer. Catatan saat "Sesuai" (opsional) dikirim sebagai balasan di diskusi tiket.
 */
export function UatForm({ ticketId, number }: { ticketId: number; number: string }) {
  const t = useTranslations("customerMobile.uat");
  const ta = useTranslations("tickets.action");
  const tc = useTranslations("common");
  const router = useRouter();
  const [choice, setChoice] = useState<"ok" | "no" | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const trimmed = note.trim();
  const noteOk = choice !== "no" || trimmed.length >= 10;
  const ready = !!choice && noteOk && !busy;

  const submit = async () => {
    if (!ready) return;
    setBusy(true);
    try {
      if (choice === "ok") {
        if (trimmed) {
          const r = await replyAction(ticketId, trimmed);
          if (!r.ok) return void toast(r.error, { tone: "error" });
        }
        const res = await uatAcceptAction(ticketId);
        if (!res.ok) return void toast(res.error, { tone: "error" });
        toast(ta("uatOkToast"), { description: t("okToastDesc", { number }), tone: "success" });
      } else {
        const res = await uatRejectAction(ticketId, trimmed);
        if (!res.ok) return void toast(res.error, { tone: "error" });
        toast(ta("uatNoToast"), { description: ta("uatNoToastDesc"), tone: "success" });
      }
      router.push("/c-m15");
      router.refresh();
    } catch {
      toast(tc("networkError"), { tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] px-[16px] pb-[24px] items-start">
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">{t("result")}</div>
        {/* Choice */}
        <div role="radiogroup" aria-label={t("result")} className="w-full h-fit shrink-0 flex gap-[10px] items-start">
          <button
            type="button"
            role="radio"
            aria-checked={choice === "ok"}
            onClick={() => setChoice("ok")}
            className={`flex-1 h-fit flex flex-col gap-[6px] p-[14px] items-center rounded-[12px] min-w-0 ${choice === "ok" ? "bg-success-tint outline-[2px] outline-success outline-offset-[-1px]" : "bg-surface outline outline-line outline-offset-[-0.5px]"}`}
          >
            <CircleCheckIcon className={`size-[24px] shrink-0 ${choice === "ok" ? "text-success-dark" : "text-ink-2"}`} />
            <div className={`text-[14px] font-bold whitespace-nowrap ${choice === "ok" ? "text-success-dark" : "text-ink"}`}>{t("ok")}</div>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={choice === "no"}
            onClick={() => setChoice("no")}
            className={`flex-1 h-fit flex flex-col gap-[6px] p-[14px] items-center rounded-[12px] min-w-0 ${choice === "no" ? "bg-primary-tint outline-[2px] outline-primary outline-offset-[-1px]" : "bg-surface outline outline-line outline-offset-[-0.5px]"}`}
          >
            <CircleXIcon className={`size-[24px] shrink-0 ${choice === "no" ? "text-danger-dark" : "text-ink-2"}`} />
            <div className={`text-[14px] font-bold whitespace-nowrap ${choice === "no" ? "text-danger-dark" : "text-ink"}`}>{t("notOk")}</div>
          </button>
        </div>
        {/* Field Catatan */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <label htmlFor="uat-note" className="w-fit h-fit shrink-0 flex gap-[4px] items-start text-[13px] text-ink font-semibold">
            {choice === "no" ? (
              <>
                {t("notOkLabel")} <span className="text-primary">*</span>
              </>
            ) : (
              t("noteOptional")
            )}
          </label>
          <div className="w-full h-[88px] shrink-0 flex gap-[8px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <textarea
              id="uat-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              aria-invalid={choice === "no" && note.length > 0 && !noteOk}
              placeholder={choice === "no" ? t("notOkPlaceholder") : t("okPlaceholder")}
              className="text-[14px] leading-[21px] min-w-0 w-full h-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3"
            />
          </div>
          {choice === "no" && note.length > 0 && !noteOk && <span className="text-[12px] text-primary">{tc("required", { min: 10 })}</span>}
        </div>
      </div>
      {/* Action Bar */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-fit shrink-0 flex pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line">
        <Button size="lg" disabled={!ready} onClick={submit} className="flex-1 min-w-0">
          {busy && <LoaderCircleIcon className="size-[16px] animate-spin text-white" />}
          {t("submit")}
        </Button>
      </div>
    </>
  );
}
