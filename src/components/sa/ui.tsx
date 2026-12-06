"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckIcon, ChevronDownIcon, LoaderCircleIcon, SearchIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DialogClose } from "@/components/ui/dialog";

/**
 * Potongan UI bersama layar Super Admin mobile (SA-M*). Kelas Tailwind disalin dari mockup pen.dev
 * agar tampilan tetap sama; bedanya kini terkontrol (state + Server Action).
 */

export const INPUT_BOX =
  "h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] cursor-text";
export const INPUT = "text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 placeholder:font-normal";
export const BTN_SECONDARY = buttonClass("secondary", "sm", "flex w-fit h-fit text-left disabled:opacity-50");
export const BTN_PRIMARY = buttonClass("primary", "lg", "flex flex-1 min-w-0 disabled:opacity-50");

/** Saklar terkontrol (tampilan sama dengan `Switch` mockup). */
export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`flex shrink-0 items-center rounded-full transition-colors duration-200 h-[24px] w-[40px] p-[3px] disabled:opacity-50 ${checked ? "bg-primary" : "bg-line-strong"}`}
    >
      <span className={`rounded-full bg-surface shadow-[0_1px_3px_#11182740] transition-transform duration-200 size-[18px] ${checked ? "translate-x-[16px]" : ""}`} />
    </button>
  );
}

/** Kelompok berjudul (mis. "TAHAP TIKET") berisi kartu baris. */
export function Group({ title, children, aside }: { title?: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
      {(title || aside) && (
        <div className="w-full flex items-center gap-[8px]">
          {title && <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{title}</div>}
          <div className="flex-1" />
          {aside}
        </div>
      )}
      <Card as="div" padded={false} className="h-fit shrink-0 [&>*:not(:last-child)]:border-b [&>*:not(:last-child)]:border-line-2">
        {children}
      </Card>
    </div>
  );
}

/** Baris pengaturan: judul + keterangan, kontrol di kanan (`end`) atau di bawah (`children`). */
export function Row({ title, hint, end, children }: { title: React.ReactNode; hint?: React.ReactNode; end?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start">
      <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[14px] text-ink font-semibold">{title}</div>
          {hint && <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{hint}</div>}
        </div>
        {end}
      </div>
      {children && <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">{children}</div>}
    </div>
  );
}

/** Input angka dengan satuan di kanan (mis. "5 md"). */
export function NumberBox({
  value,
  onChange,
  suffix,
  label,
  min = 0,
  step = 1,
  className = "flex-1",
  disabled,
}: {
  value: number | "";
  onChange: (v: number | "") => void;
  suffix?: string;
  label: string;
  min?: number;
  step?: number;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <label className={`${INPUT_BOX} ${className} ${disabled ? "opacity-60" : ""}`}>
      <input
        type="number"
        inputMode="decimal"
        aria-label={label}
        min={min}
        step={step}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        className={INPUT}
      />
      {suffix && <span className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{suffix}</span>}
    </label>
  );
}

export function TextBox({
  value,
  onChange,
  label,
  placeholder,
  type = "text",
  icon,
  className = "flex-1",
  maxLength,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  placeholder?: string;
  type?: string;
  icon?: React.ReactNode;
  className?: string;
  maxLength?: number;
}) {
  return (
    <label className={`${INPUT_BOX} ${className}`}>
      {icon}
      <input type={type} aria-label={label} placeholder={placeholder} maxLength={maxLength} value={value} onChange={(e) => onChange(e.target.value)} className={INPUT} />
    </label>
  );
}

/** Select native bergaya kotak mockup (teks + chevron). */
export function SelectBox<T extends string>({
  value,
  onChange,
  options,
  label,
  className = "flex-1",
  small,
  disabled,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; disabled?: boolean }[];
  label: string;
  className?: string;
  small?: boolean;
  disabled?: boolean;
}) {
  return (
    <div
      className={`${className} relative ${small ? "h-[34px] rounded-[8px] px-[10px]" : "h-[44px] rounded-[10px] px-[12px]"} flex gap-[8px] items-center bg-surface outline outline-line outline-offset-[-0.5px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] ${disabled ? "opacity-60" : ""}`}
    >
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as T)}
        className={`absolute inset-0 w-full appearance-none bg-transparent pr-[30px] text-ink outline-none ${small ? "pl-[10px] text-[12px]" : "pl-[12px] text-[14px]"} cursor-pointer disabled:cursor-not-allowed`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      <div className="flex-1" />
      <ChevronDownIcon className={`${small ? "size-[13px]" : "size-[15px]"} shrink-0 text-ink-3 pointer-events-none`} />
    </div>
  );
}

/** Tombol simpan menempel di bawah layar (pola §12.3 "tombol Simpan menempel di bawah"). */
export function StickySave({ onClick, pending, disabled, label, icon = true }: { onClick: () => void; pending?: boolean; disabled?: boolean; label?: string; icon?: boolean }) {
  const t = useTranslations("sa");
  return (
    <div className="mt-auto sticky bottom-0 z-20 w-full h-fit shrink-0 flex pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px]">
      <button type="button" onClick={onClick} disabled={pending || disabled} className={BTN_PRIMARY}>
        {pending ? <LoaderCircleIcon className="size-[16px] shrink-0 animate-spin" /> : icon && <CheckIcon className="size-[16px] shrink-0 text-white" />}
        {label ?? t("saveSettings")}
      </button>
    </div>
  );
}

/** Lembar bawah (bottom sheet) standar untuk form kecil. */
export function SheetPanel({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  const tc = useTranslations("common");
  return (
    <div className="flex w-full flex-col gap-[14px] rounded-t-[20px] bg-surface px-[16px] pt-[10px] pb-[24px] shadow-[0px_-10px_30px_#1118271F]">
      <div className="mx-auto h-[4px] w-[40px] rounded-full bg-line" />
      <div className="flex items-start gap-[12px]">
        <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <h2 className="text-[17px] font-bold text-ink">{title}</h2>
          {subtitle && <div className="text-[12px] text-ink-2">{subtitle}</div>}
        </div>
        <DialogClose aria-label={tc("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
          <XIcon className="size-[18px]" />
        </DialogClose>
      </div>
      {children}
      {footer && <div className="flex gap-[10px]">{footer}</div>}
    </div>
  );
}

export function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{children}</div>
      {required && <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>}
    </div>
  );
}

/** Kotak cari yang menulis `?q=` ke URL (min. 3 karakter, PRD §12.6 d) - debounce 400 ms. */
export function UrlSearch({ placeholder, param = "q", min = 3 }: { placeholder: string; param?: string; min?: number }) {
  const t = useTranslations("sa");
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [value, setValue] = useState(sp.get(param) ?? "");
  const [pending, start] = useTransition();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const q = value.trim();
    if (q.length > 0 && q.length < min) return;
    const t = setTimeout(() => {
      const next = new URLSearchParams(sp.toString());
      if (q) next.set(param, q);
      else next.delete(param);
      next.delete("page");
      start(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const short = value.trim().length > 0 && value.trim().length < min;
  return (
    <div className="w-full flex flex-col gap-[4px]">
      <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
        {pending ? <LoaderCircleIcon className="size-[16px] shrink-0 animate-spin text-ink-3" /> : <SearchIcon className="size-[16px] shrink-0 text-ink-3" />}
        <input type="search" placeholder={placeholder} aria-label={placeholder} value={value} onChange={(e) => setValue(e.target.value)} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
      </label>
      {short && <div className="px-[4px] text-[12px] text-ink-3">{t("minChars", { min })}</div>}
    </div>
  );
}

/** Daftar angka dipisah koma ("3, 4") ⇄ number[]. */
export const parseNumberList = (s: string) =>
  s
    .split(/[,;\s]+/)
    .map((x) => Number(x))
    .filter((n) => Number.isInteger(n) && n > 0);
