"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FunnelIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useAuditModule } from "./sa-labels";
import { BTN_PRIMARY, FieldLabel, SelectBox, SheetPanel, TextBox } from "./ui";

const ACTIONS = ["create", "update", "delete", "approve", "login"] as const;

/** Tombol funnel di header SA-M16: filter modul / aksi / rentang tanggal → query URL (PRD §11.8). */
export function AuditFilter({ modules }: { modules: string[] }) {
  const t = useTranslations("SAM16.filter");
  const tt = useTranslations("table");
  const moduleName = useAuditModule();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);
  const [module, setModule] = useState(sp.get("module") ?? "");
  const [action, setAction] = useState(sp.get("action") ?? "");
  const [from, setFrom] = useState(sp.get("from") ?? "");
  const [to, setTo] = useState(sp.get("to") ?? "");
  const [, start] = useTransition();
  const active = ["module", "action", "from", "to"].filter((k) => sp.get(k)).length;

  const apply = (values: Record<string, string>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(values)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page");
    setOpen(false);
    start(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
  };

  return (
    <>
      <button
        type="button"
        aria-label={active ? t("labelActive", { count: active }) : t("label")}
        onClick={() => {
          setModule(sp.get("module") ?? "");
          setAction(sp.get("action") ?? "");
          setFrom(sp.get("from") ?? "");
          setTo(sp.get("to") ?? "");
          setOpen(true);
        }}
        className={`relative size-[40px] shrink-0 flex justify-center items-center outline outline-offset-[-0.5px] rounded-full ${active ? "bg-primary-tint outline-primary" : "bg-surface outline-line"}`}
      >
        <FunnelIcon className={`size-[18px] ${active ? "text-primary" : "text-ink"}`} />
        {active > 0 && <span className="absolute -right-[2px] -top-[2px] min-w-[16px] rounded-full bg-primary px-[4px] text-center text-[10px] font-bold leading-[16px] text-white">{active}</span>}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} variant="sheet" label={t("title")}>
        <SheetPanel
          title={t("title")}
          footer={
            <>
              <button type="button" className={buttonClass("secondary", "sm", "flex w-fit h-fit text-left disabled:opacity-50 px-[16px]")} onClick={() => apply({ module: "", action: "", from: "", to: "" })}>
                {tt("reset")}
              </button>
              <button type="button" className={BTN_PRIMARY} disabled={!!from && !!to && from > to} onClick={() => apply({ module, action, from, to })}>
                {t("apply")}
              </button>
            </>
          }
        >
          <div className="flex flex-col gap-[6px]">
            <FieldLabel>{t("module")}</FieldLabel>
            <SelectBox label={t("module")} value={module} onChange={setModule} options={[{ value: "", label: t("allModules") }, ...modules.map((m) => ({ value: m, label: moduleName(m) }))]} className="w-full" />
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel>{t("action")}</FieldLabel>
            <SelectBox label={t("action")} value={action} onChange={setAction} options={[{ value: "", label: t("allActions") }, ...ACTIONS.map((a) => ({ value: a, label: t(`actions.${a}`) }))]} className="w-full" />
          </div>
          <div className="flex gap-[10px]">
            <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
              <FieldLabel>{t("from")}</FieldLabel>
              <TextBox label={t("fromLabel")} type="date" value={from} onChange={setFrom} className="w-full" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
              <FieldLabel>{t("to")}</FieldLabel>
              <TextBox label={t("toLabel")} type="date" value={to} onChange={setTo} className="w-full" />
            </div>
          </div>
          {!!from && !!to && from > to && <div className="text-[12px] text-primary">{t("rangeInvalid")}</div>}
        </SheetPanel>
      </Dialog>
    </>
  );
}
