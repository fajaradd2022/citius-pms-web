"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CalendarDaysIcon, ChevronDownIcon } from "lucide-react";
import { useFmt } from "@/i18n/format";

/** Pilihan bulan laporan - disimpan di URL `?month=YYYY-MM` (Refresh tidak mengubah pilihan). */
export function MonthSelect({ value, months, className = "" }: { value: string; months: string[]; className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const t = useTranslations("customer");
  const f = useFmt();
  return (
    <label className={`w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary cursor-pointer ${className}`}>
      <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
      <select
        aria-label={t("monthSelect")}
        value={value}
        onChange={(e) => {
          const q = new URLSearchParams(params);
          q.set("month", e.target.value);
          router.replace(`${pathname}?${q}`, { scroll: false });
        }}
        className="min-w-0 flex-1 appearance-none bg-transparent text-[14px] text-ink outline-none cursor-pointer"
      >
        {months.map((m) => (
          <option key={m} value={m}>
            {f.monthName(m)}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3 pointer-events-none" />
    </label>
  );
}
