"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Building2Icon, PlusIcon, WalletIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { topUpAction } from "@/app/actions/work";
import { useAction } from "@/components/app/use-action";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { Button, buttonClass } from "@/components/ui/button";

/** Tombol "Top-up (PO)" + dialog (PRD §11.4, izin Kredit → Buat). */
export function TopUpButton({ orgId, orgName }: { orgId: number; orgName: string }) {
  const t = useTranslations("docs.credit");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [mandays, setMandays] = useState("");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const md = Number(mandays.replace(",", "."));
  const valid = Number.isFinite(md) && md > 0 && md <= 9999 && reference.trim().length >= 3;
  const top = useAction(topUpAction, {
    success: t("success", { md: locale === "id" ? mandays.replace(".", ",") : mandays.replace(",", ".") }),
    description: t("successDesc"),
    onSuccess: () => {
      setOpen(false);
      setMandays("");
      setReference("");
      setNote("");
    },
  });
  const field = "w-full rounded-[10px] bg-surface px-[12px] py-[10px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line placeholder:text-ink-3 focus:outline-primary";
  return (
    <>
      <Button size="sm" icon={PlusIcon} onClick={() => setOpen(true)}>
        {t("topUp")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} label={t("dialogTitle")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) top.call({ orgId, mandays: md, reference: reference.trim(), note: note.trim() || undefined });
          }}
          className="flex w-full max-w-[460px] flex-col gap-[16px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]"
        >
          <div className="flex items-start gap-[14px]">
            <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-success-tint text-success-dark">
              <WalletIcon className="size-[22px]" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
              <h2 className="text-[17px] font-bold text-ink">{t("dialogTitle")}</h2>
              <p className="text-[13px] text-ink-2">{t("dialogDesc", { org: orgName })}</p>
            </div>
            <DialogClose aria-label={tc("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
              <XIcon className="size-[18px]" />
            </DialogClose>
          </div>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            <span>
              {t("mandays")} <span className="text-primary">*</span>
            </span>
            <input inputMode="decimal" value={mandays} onChange={(e) => setMandays(e.target.value)} placeholder={t("mandaysPh")} className={field} />
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            <span>
              {t("reference")} <span className="text-primary">*</span>
            </span>
            <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder={t("referencePh")} className={field} />
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("note")}
            <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("optional")} className={`${field} resize-none`} />
          </label>
          <div className="flex justify-end gap-[10px]">
            <DialogClose className={buttonClass("secondary", "md")}>{tc("cancel")}</DialogClose>
            <Button type="submit" icon={PlusIcon} disabled={!valid || top.pending}>
              {t("submit")}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

/** Pilih organisasi customer (bila lebih dari satu) - disimpan di URL `?org=`. */
export function OrgSelect({ orgs, value }: { orgs: { id: number; name: string }[]; value: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const t = useTranslations("docs.credit");
  return (
    <label className="w-full max-w-[300px] shrink-0 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary">
      <Building2Icon className="size-[16px] shrink-0 text-ink-3" />
      <select
        aria-label={t("org")}
        value={value}
        onChange={(e) => {
          const next = new URLSearchParams(params);
          next.set("org", e.target.value);
          next.delete("page");
          router.replace(`${pathname}?${next}`, { scroll: false });
        }}
        className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none"
      >
        {orgs.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  );
}
