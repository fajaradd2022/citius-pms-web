"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FunnelIcon } from "lucide-react";
import { Popover } from "@/components/ui/controls";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/labels";

const CLASSIFICATIONS = ["QUESTION", "DATA_MASTER", "BUG", "CR"] as const;

/** Tombol "Filter" Inbox: Modul & Klasifikasi (parameter URL `module`, `cls`). */
export function InboxFilter({ modules }: { modules: { id: number; name: string }[] }) {
  const t = useTranslations("team.filter");
  const L = useLabels();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const moduleId = params.get("module") ?? "";
  const cls = params.get("cls") ?? "";
  const active = (moduleId ? 1 : 0) + (cls ? 1 : 0);
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  const select = "h-[38px] w-full rounded-[8px] bg-surface px-[10px] text-[13px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary";
  return (
    <Popover
      align="right"
      triggerLabel={t("button")}
      triggerClassName={buttonClass("secondary", "md", cn("flex w-fit", active > 0 && "bg-primary-tint outline-primary hover:bg-primary-tint"))}
      trigger={
        <>
          <FunnelIcon className="size-[16px] shrink-0" />
          {t("button")}
          {active ? ` (${active})` : ""}
        </>
      }
      panelClassName="w-[260px]"
    >
      <div className="flex flex-col gap-[12px] p-[8px]">
        <label className="flex flex-col gap-[6px] text-[12px] font-semibold text-ink-2">
          {t("module")}
          <select value={moduleId} onChange={(e) => set("module", e.target.value)} className={select}>
            <option value="">{t("allModules")}</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-[6px] text-[12px] font-semibold text-ink-2">
          {t("classification")}
          <select value={cls} onChange={(e) => set("cls", e.target.value)} className={select}>
            <option value="">{t("allClassifications")}</option>
            {CLASSIFICATIONS.map((k) => (
              <option key={k} value={k}>
                {L.classification(k)}
              </option>
            ))}
          </select>
        </label>
        {active > 0 && (
          <button
            type="button"
            onClick={() => {
              const next = new URLSearchParams(params);
              next.delete("module");
              next.delete("cls");
              next.delete("page");
              router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
            }}
            className="self-start text-[12px] font-semibold text-primary hover:underline"
          >
            {t("clear")}
          </button>
        )}
      </div>
    </Popover>
  );
}
