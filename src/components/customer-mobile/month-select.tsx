"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CalendarIcon, ChevronDownIcon, LoaderCircleIcon } from "lucide-react";

/** Pilih bulan laporan (`?m=YYYY-MM`). Opsi & label dihitung di server agar tidak beda saat hydrate. */
export function MonthSelect({ value, options }: { value: string; options: { value: string; label: string }[] }) {
  const t = useTranslations("customerMobile");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  return (
    <label className="relative w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px]">
      {pending ? <LoaderCircleIcon className="size-[16px] shrink-0 animate-spin text-ink-3" /> : <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />}
      <select
        aria-label={t("reportMonth")}
        value={value}
        onChange={(e) => start(() => router.push(`${pathname}?m=${e.target.value}`, { scroll: false }))}
        className="min-w-0 flex-1 appearance-none bg-transparent text-[14px] text-ink outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none size-[16px] shrink-0 text-ink-3" />
    </label>
  );
}
