"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckIcon, ChevronDownIcon, PlusIcon, XIcon } from "lucide-react";
import { updateSettingAction } from "@/app/actions/admin";
import { useAction } from "@/components/app/use-action";
import { Button } from "@/components/ui/button";
import { Card as UiCard } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import type { Settings, SettingsKey } from "@/lib/settings-schema";

/**
 * Potongan form Pengaturan (T-D11–T-D11i) - kelas Tailwind sama dengan mockup.
 * Semua nilai disimpan lewat `updateSettingAction(key, value)`; server memvalidasi (zod) & mencatat Audit Log.
 */

/** Toast standar "Pengaturan disimpan" dalam bahasa aktif. */
export function useSavedToast() {
  const t = useTranslations("admin.ui");
  return { success: t("savedToast"), description: t("savedToastDesc") };
}

/** State form satu grup pengaturan + simpan/batalkan. */
export function useSettingForm<K extends SettingsKey>(key: K, initial: Settings[K]) {
  const [value, setValue] = useState<Settings[K]>(initial);
  const [base, setBase] = useState<Settings[K]>(initial);
  const saved = useSavedToast();
  const { call, pending } = useAction(updateSettingAction, saved);
  const dirty = JSON.stringify(value) !== JSON.stringify(base);
  const patch = (p: Partial<Settings[K]>) => setValue((v) => ({ ...v, ...p }));
  const save = async (override?: Settings[K]) => {
    const next = override ?? value;
    const res = await call(key, next);
    if (res.ok) {
      setBase(next);
      setValue(next);
    }
    return res;
  };
  return { value, base, setValue, patch, dirty, pending, save, reset: () => setValue(base) };
}

export function Card({ title, subtitle, right, children, className = "" }: { title: React.ReactNode; subtitle?: React.ReactNode; right?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <UiCard as="div" className={cn("h-fit shrink-0 gap-0 px-[24px] py-[16px]", className)}>
      <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[15px] text-ink font-bold">{title}</div>
          {subtitle && <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">{subtitle}</div>}
        </div>
        {right}
      </div>
      {children}
    </UiCard>
  );
}

/** Baris pengaturan: label + keterangan di kiri, kontrol di kanan. Baris terakhir tanpa garis. */
export function Row({ label, hint, children, last = false }: { label: React.ReactNode; hint?: React.ReactNode; children?: React.ReactNode; last?: boolean }) {
  return (
    <div className={`w-full max-w-[720px] min-h-[68.5px] shrink-0 flex flex-wrap gap-[16px] py-[14px] items-center ${last ? "" : "border-b border-line-2 -mb-[0.5px]"}`}>
      <div className="flex-1 min-w-[200px] h-fit flex flex-col gap-[2px] items-start">
        <div className="text-[14px] text-ink font-semibold">{label}</div>
        {hint && <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">{hint}</div>}
      </div>
      {/* Kontrol satu grup: bila sempit, turun bersama ke baris berikutnya (rata kanan). */}
      {children && <div className="ml-auto flex max-w-full flex-wrap justify-end gap-[12px] items-center">{children}</div>}
    </div>
  );
}

const BOX = "shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text";

/** Input angka dengan satuan di kanan (mis. "5  md"). Nilai kosong → NaN ditahan di form, tidak dikirim. */
export function NumberBox({
  value,
  onChange,
  unit,
  width = 120,
  step = 1,
  min = 0,
  label,
  disabled,
  invalid,
}: {
  value: number;
  onChange: (n: number) => void;
  unit?: string;
  width?: number;
  step?: number;
  min?: number;
  label: string;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const [text, setText] = useState(Number.isFinite(value) ? String(value) : "");
  const [prev, setPrev] = useState(value);
  if (value !== prev) {
    setPrev(value);
    if (Number(text) !== value) setText(Number.isFinite(value) ? String(value) : "");
  }
  return (
    <label style={{ width }} className={`${BOX} ${disabled ? "bg-line-2 cursor-not-allowed" : ""} ${invalid ? "outline-primary outline-[1.5px]" : ""}`}>
      <input
        type="number"
        inputMode="decimal"
        aria-label={label}
        min={min}
        step={step}
        disabled={disabled}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value === "" ? Number.NaN : Number(e.target.value));
        }}
        className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none disabled:text-ink-3"
      />
      {unit && <span className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{unit}</span>}
    </label>
  );
}

export function TextBox({
  value,
  onChange,
  width = 220,
  label,
  placeholder,
  type = "text",
  icon,
  mono,
  disabled,
}: {
  value: string;
  onChange: (s: string) => void;
  width?: number | string;
  label: string;
  placeholder?: string;
  type?: string;
  icon?: React.ReactNode;
  mono?: boolean;
  disabled?: boolean;
}) {
  return (
    <label style={{ width }} className={`${BOX} max-w-full ${disabled ? "bg-line-2 cursor-not-allowed" : ""}`}>
      {icon}
      <input
        type={type}
        aria-label={label}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 ${mono ? "font-['JetBrains_Mono',system-ui,sans-serif] text-[13px]" : ""}`}
      />
    </label>
  );
}

/** Dropdown native berpenampilan kotak mockup (teks + chevron). */
export function SelectBox<T extends string>({ value, onChange, options, width = 150, label, disabled }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; width?: number; label: string; disabled?: boolean }) {
  return (
    <div style={{ width }} className={`relative shrink-0 h-[40px] flex items-center rounded-[8px] outline outline-line outline-offset-[-0.5px] focus-within:outline-primary focus-within:outline-[1.5px] max-w-full ${disabled ? "bg-line-2" : "bg-surface"}`}>
      <select
        aria-label={label}
        value={value}
        disabled={disabled || options.length < 2}
        onChange={(e) => onChange(e.target.value as T)}
        className="h-full w-full appearance-none bg-transparent pl-[12px] pr-[30px] text-[13px] text-ink outline-none disabled:opacity-100 disabled:cursor-default"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-[12px] size-[14px] shrink-0 text-ink-3" />
    </div>
  );
}

/** Kotak hanya-baca (aturan tetap sistem, tidak disimpan di Pengaturan). */
export function StaticBox({ children, width = 150, icon }: { children: React.ReactNode; width?: number; icon?: React.ReactNode }) {
  const t = useTranslations("admin.ui");
  return (
    <div style={{ width }} className="shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[8px] max-w-full" title={t("systemRule")}>
      {icon}
      <div className="text-[13px] text-ink font-normal whitespace-nowrap truncate">{children}</div>
    </div>
  );
}

/** Saklar terkontrol (tampilan sama dengan `Switch` di ui/controls). */
export function Toggle({ checked, onChange, label, disabled, size = "md" }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; size?: "sm" | "md" }) {
  const dims = size === "sm" ? { track: "h-[20px] w-[34px] p-[2px]", knob: "size-[16px]", shift: "translate-x-[14px]" } : { track: "h-[24px] w-[40px] p-[3px]", knob: "size-[18px]", shift: "translate-x-[16px]" };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`flex shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${dims.track} ${checked ? "bg-primary" : "bg-line-strong"}`}
    >
      <span className={`rounded-full bg-surface shadow-[0_1px_3px_#11182740] transition-transform duration-200 ${dims.knob} ${checked ? dims.shift : ""}`} />
    </button>
  );
}

/** Kotak centang terkontrol. */
export function Check({ checked, onChange, label, disabled, size = 18 }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; size?: number }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      style={{ width: size, height: size, borderRadius: 5 }}
      className={`flex shrink-0 items-center justify-center outline-[1.5px] outline-offset-[-0.75px] transition-colors duration-150 disabled:cursor-not-allowed ${
        checked ? (disabled ? "bg-ink-3 outline-ink-3" : "bg-primary outline-primary") : disabled ? "bg-line-2 outline-line-strong" : "bg-surface outline-line-strong"
      }`}
    >
      <CheckIcon className={`size-[70%] text-white transition-transform duration-150 ${checked ? "scale-100" : "scale-0"}`} strokeWidth={3} />
    </button>
  );
}

/** Editor chip kata kunci (hapus dengan ×, tambah dengan Enter). */
export function ChipEditor({ items, onChange, disabled, label, chipClass = "bg-canvas outline outline-line outline-offset-[-0.5px] text-ink" }: { items: string[]; onChange: (next: string[]) => void; disabled?: boolean; label: string; chipClass?: string }) {
  const t = useTranslations("admin.ui");
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const commit = () => {
    const parts = text
      .split(/[,;]/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const next = [...items];
    for (const p of parts) if (!next.includes(p)) next.push(p);
    if (next.length !== items.length) onChange(next);
    setText("");
  };
  return (
    <div className="w-full h-fit shrink-0 flex flex-wrap gap-[6px] items-center max-w-full min-w-0">
      {items.map((k) => (
        <span key={k} className={`w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center rounded-full ${chipClass}`}>
          <span className="text-[12px] font-normal whitespace-nowrap">{k}</span>
          {!disabled && (
            <button type="button" aria-label={t("removeKeyword", { keyword: k })} onClick={() => onChange(items.filter((x) => x !== k))} className="rounded-full text-ink-3 hover:text-primary">
              <XIcon className="size-[12px] shrink-0" />
            </button>
          )}
        </span>
      ))}
      {!disabled &&
        (adding ? (
          <input
            autoFocus
            aria-label={t("addItem", { label })}
            value={text}
            placeholder={t("typeEnter")}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commit();
              } else if (e.key === "Escape") {
                setText("");
                setAdding(false);
              }
            }}
            onBlur={() => {
              commit();
              setAdding(false);
            }}
            className="h-[28px] w-[150px] rounded-full bg-surface px-[10px] text-[12px] text-ink outline outline-primary outline-offset-[-0.5px]"
          />
        ) : (
          <button type="button" onClick={() => setAdding(true)} className="w-fit shrink-0 h-fit flex gap-[4px] py-[5px] px-[10px] items-center outline outline-primary outline-offset-[-0.5px] rounded-full hover:bg-primary-tint">
            <PlusIcon className="size-[12px] shrink-0 text-primary" />
            <span className="text-[12px] text-primary font-semibold whitespace-nowrap">{t("add")}</span>
          </button>
        ))}
    </div>
  );
}

/** Tombol bawah form: Batalkan perubahan + Simpan pengaturan. */
export function SaveBar({ dirty, pending, onReset, onSave, canSave = true, disabled }: { dirty: boolean; pending: boolean; onReset: () => void; onSave: () => void; canSave?: boolean; disabled?: boolean }) {
  const t = useTranslations("admin.ui");
  if (!canSave) return null;
  return (
    <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-center">
      {dirty && <span className="mr-auto text-[12px] text-warning-dark font-medium">{t("unsaved")}</span>}
      <Button variant="ghost" disabled={!dirty || pending} onClick={onReset} className="hover:bg-surface hover:text-ink-2 disabled:opacity-50">
        {t("discard")}
      </Button>
      <Button icon={CheckIcon} disabled={!dirty || pending || disabled} onClick={onSave} className="disabled:opacity-50">
        {pending ? t("saving") : t("save")}
      </Button>
    </div>
  );
}

export const okNum = (n: number, min = 0, strictPositive = true) => Number.isFinite(n) && (strictPositive ? n > min : n >= min);
