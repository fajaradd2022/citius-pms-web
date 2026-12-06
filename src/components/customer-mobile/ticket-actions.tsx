"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { BanIcon, CopyIcon, EllipsisIcon, EyeIcon, FilePenLineIcon, MessageSquareIcon, Share2Icon, type LucideIcon } from "lucide-react";
import { cancelTicketAction } from "@/app/actions/tickets";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { ticketSlug } from "@/lib/labels";

export type TicketSheetInfo = {
  id: number;
  number: string;
  title: string;
  /** Tampilkan "Lihat detail" (dari daftar). */
  detailHref?: string;
  /** Fokus ke kotak balas di halaman detail. */
  canReply?: boolean;
  canCancel?: boolean;
  mouHref?: string | null;
};

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Sheet aksi tiket (tombol ⋯): lihat detail, balas, salin nomor, bagikan link WA `/t/C-2612-0014`, batalkan
 * (hanya bila diizinkan backend - status Diterima & pelapor, PRD §7.6).
 */
export function TicketActionsButton({ info, className, iconClassName = "size-[18px] absolute left-[11px] top-[11px] z-0 text-ink", label }: { info: TicketSheetInfo; className?: string; iconClassName?: string; label?: string }) {
  const t = useTranslations("customerMobile.ticketActions");
  const ta = useTranslations("tickets.action");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const cancel = useAction(cancelTicketAction, { success: ta("cancelledToast") });

  const link = () => `${window.location.origin}/t/${ticketSlug(info.number)}`;
  const items: { icon: LucideIcon; label: string; run: () => void; danger?: boolean }[] = [];
  if (info.detailHref) items.push({ icon: EyeIcon, label: t("viewDetail"), run: () => router.push(info.detailHref!) });
  if (info.canReply)
    items.push({
      icon: MessageSquareIcon,
      label: t("reply"),
      run: () => {
        const el = document.querySelector<HTMLTextAreaElement>("[data-reply]");
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => el?.focus(), 300);
      },
    });
  if (info.mouHref) items.push({ icon: FilePenLineIcon, label: t("viewMou"), run: () => router.push(info.mouHref!) });
  items.push({
    icon: CopyIcon,
    label: t("copyNumber"),
    run: async () => {
      const ok = await copy(info.number);
      toast(ok ? t("numberCopied") : t("copyFailed"), { description: info.number, tone: ok ? "info" : "error", duration: 2000 });
    },
  });
  items.push({
    icon: Share2Icon,
    label: t("share"),
    run: async () => {
      const url = link();
      if (navigator.share) {
        try {
          await navigator.share({ title: `${info.number} – ${info.title}`, url });
          return;
        } catch (e) {
          if ((e as Error)?.name === "AbortError") return;
        }
      }
      const ok = await copy(url);
      toast(ok ? t("linkCopied") : t("linkCopyFailed"), { description: url.replace(/^https?:\/\//, ""), tone: ok ? "info" : "error", duration: 2500 });
    },
  });
  if (info.canCancel) items.push({ icon: BanIcon, label: t("cancel"), run: () => setCancelOpen(true), danger: true });

  return (
    <>
      <button
        type="button"
        aria-label={label ?? t("more")}
        aria-haspopup="dialog"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        className={className}
      >
        <EllipsisIcon className={iconClassName} />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} variant="sheet" label={t("sheetLabel")}>
        <div className="w-full rounded-t-[24px] bg-surface px-[12px] pb-[28px] pt-[10px] shadow-[0_-12px_40px_#11182733]">
          <div className="mx-auto mb-[10px] h-[5px] w-[40px] rounded-full bg-line-strong" />
          <div className="px-[8px] pb-[10px]">
            <div className="text-[12px] font-semibold text-ink-2">{info.number}</div>
            <div className="text-[15px] font-bold text-ink">{info.title}</div>
          </div>
          <ul className="flex flex-col">
            {items.map(({ icon: Icon, label: text, run, danger }) => (
              <li key={text}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    run();
                  }}
                  className={`flex w-full items-center gap-[14px] rounded-[12px] px-[10px] py-[13px] text-left text-[15px] font-medium hover:bg-canvas ${danger ? "text-primary" : "text-ink"}`}
                >
                  <Icon className="size-[19px]" />
                  {text}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Dialog>
      {info.canCancel && (
        <ConfirmDialog
          open={cancelOpen}
          onClose={() => setCancelOpen(false)}
          spec={{ icon: BanIcon, tone: "danger", title: ta("cancelTitle", { number: info.number }), description: ta("cancelDesc"), reason: { label: ta("cancelLabel"), placeholder: ta("cancelPlaceholder") }, confirm: ta("cancelConfirm"), confirmIcon: BanIcon }}
          onConfirm={(r) => cancel.call(info.id, r)}
        />
      )}
    </>
  );
}
