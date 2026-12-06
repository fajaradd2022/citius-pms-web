"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * Input form standar: label + kontrol + bantuan/galat dengan gaya fokus seragam.
 * Validasi bisnis tetap di server (zod di service); `error` menampilkan pesan dari Server Action.
 */
export const CONTROL_CLASS =
  "w-full rounded-[10px] bg-surface px-[12px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line placeholder:text-ink-3 focus:outline-[1.5px] focus:outline-primary aria-invalid:outline-primary disabled:bg-canvas disabled:text-ink-2";

type FieldProps = { label: React.ReactNode; hint?: React.ReactNode; error?: string | null; required?: boolean; className?: string };

function FieldShell({ id, label, hint, error, required, className, children }: FieldProps & { id: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex w-full flex-col gap-[6px]", className)}>
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">
        {label}
        {required && <span className="text-primary"> *</span>}
      </label>
      {children}
      {error ? (
        <span id={`${id}-msg`} role="alert" className="text-[12px] text-primary">
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-msg`} className="text-[12px] leading-[18px] text-ink-2">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function TextField({ label, hint, error, required, className, ...input }: FieldProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <input id={id} required={required} aria-invalid={!!error || undefined} aria-describedby={error || hint ? `${id}-msg` : undefined} {...input} className={`${CONTROL_CLASS} h-[44px]`} />
    </FieldShell>
  );
}

export function TextAreaField({ label, hint, error, required, className, rows = 3, ...input }: FieldProps & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea id={id} rows={rows} required={required} aria-invalid={!!error || undefined} aria-describedby={error || hint ? `${id}-msg` : undefined} {...input} className={`${CONTROL_CLASS} resize-none py-[10px] leading-[21px]`} />
    </FieldShell>
  );
}

export function SelectField({ label, hint, error, required, className, options, ...select }: FieldProps & { options: { value: string; label: string }[] } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <select id={id} required={required} aria-invalid={!!error || undefined} {...select} className={`${CONTROL_CLASS} h-[44px]`}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
