"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckIcon, FilePlusIcon, LoaderCircleIcon, PlusIcon, XIcon } from "lucide-react";
import { createMouAction } from "@/app/actions/work";
import { useAction } from "@/components/app/use-action";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose } from "@/components/ui/dialog";

export type DraftableTicket = { id: number; number: string; title: string; module: string; orgId: number };

/**
 * Tombol + di header Daftar MoU → bottom sheet pilih tiket CR berstatus Penyusunan MoU (PRD §11.1).
 * Semua tiket dalam 1 MoU harus dari organisasi yang sama (divalidasi server).
 */
export function MouCreateSheet({ tickets }: { tickets: DraftableTicket[] }) {
  const t = useTranslations("teamMobile.mouCreate");
  const tc = useTranslations("common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const create = useAction(createMouAction, {
    success: (d) => t("created", { number: d.number }),
    description: t("createdDesc"),
    refresh: false,
    onSuccess: (d) => {
      setOpen(false);
      router.push(`/t-m15?no=${encodeURIComponent(d.number)}`);
    },
  });
  const org = picked.length ? tickets.find((t) => t.id === picked[0])?.orgId : null;
  const toggle = (id: number) => setPicked((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]));

  return (
    <>
      <button
        type="button"
        aria-label={t("title")}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative"
      >
        <PlusIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} variant="sheet" label={t("title")}>
        <div className="flex w-full flex-col gap-[12px] rounded-t-[20px] bg-surface px-[16px] pt-[10px] pb-[24px]">
          <div className="mx-auto h-[4px] w-[40px] rounded-full bg-line-strong" />
          <div className="flex items-center gap-[10px]">
            <div className="flex-1 min-w-0">
              <div className="text-[16px] font-bold text-ink">{t("title")}</div>
              <div className="text-[12px] text-ink-2">{t("subtitle")}</div>
            </div>
            <DialogClose aria-label={tc("close")} className="rounded-full p-[6px] text-ink-3 hover:bg-canvas">
              <XIcon className="size-[18px]" />
            </DialogClose>
          </div>
          {tickets.length === 0 ? (
            <div className="rounded-[12px] bg-canvas px-[14px] py-[16px] text-[13px] text-ink-2">{t("empty")}</div>
          ) : (
            <div className="flex max-h-[50vh] flex-col gap-[8px] overflow-y-auto">
              {tickets.map((t) => {
                const on = picked.includes(t.id);
                const blocked = org != null && t.orgId !== org;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    disabled={blocked}
                    onClick={() => toggle(t.id)}
                    className={`flex w-full items-center gap-[10px] rounded-[12px] p-[12px] text-left outline outline-offset-[-0.5px] disabled:opacity-45 ${on ? "bg-surface outline-primary" : "bg-canvas outline-line"}`}
                  >
                    <span className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] outline-[1.5px] outline-offset-[-0.75px] ${on ? "bg-primary outline-primary" : "bg-surface outline-line-strong"}`}>
                      {on && <CheckIcon className="size-[12px] text-white" strokeWidth={3} />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                      <span className={`text-[11px] font-bold ${on ? "text-primary" : "text-ink-2"}`}>{t.number}</span>
                      <span className="text-[13px] leading-[18px] font-medium text-ink">{t.title}</span>
                      <span className="text-[11px] text-ink-3">{t.module}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <Button size="lg" disabled={!picked.length || create.pending} onClick={() => create.call(picked)} className="w-full">
            {create.pending ? <LoaderCircleIcon className="size-[16px] animate-spin" /> : <FilePlusIcon className="size-[16px]" />}
            {picked.length ? t("submitN", { count: picked.length }) : t("title")}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
