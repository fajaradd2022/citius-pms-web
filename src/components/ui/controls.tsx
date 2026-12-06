"use client";

import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from "react";
import { CheckIcon } from "lucide-react";

/** Saklar on/off (notifikasi, pengaturan). */
export function Switch({ defaultChecked = false, label, size = "md" }: { defaultChecked?: boolean; label?: string; size?: "sm" | "md" }) {
  const [on, setOn] = useState(defaultChecked);
  const dims =
    size === "sm"
      ? { track: "h-[20px] w-[34px] p-[2px]", knob: "size-[16px]", shift: "translate-x-[14px]" }
      : { track: "h-[24px] w-[40px] p-[3px]", knob: "size-[18px]", shift: "translate-x-[16px]" };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setOn((v) => !v);
      }}
      className={`flex shrink-0 items-center rounded-full transition-colors duration-200 ${dims.track} ${on ? "bg-primary" : "bg-line-strong"}`}
    >
      <span className={`rounded-full bg-surface shadow-[0_1px_3px_#11182740] transition-transform duration-200 ${dims.knob} ${on ? dims.shift : ""}`} />
    </button>
  );
}

/** Kotak centang. Tampilan tidak berubah dari mockup; kini bisa diklik. */
export function Checkbox({
  defaultChecked = false,
  label,
  size = 18,
  radius = 5,
}: {
  defaultChecked?: boolean;
  label?: string;
  size?: number;
  radius?: number;
}) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setOn((v) => !v);
      }}
      style={{ width: size, height: size, borderRadius: radius }}
      className={`flex shrink-0 items-center justify-center outline-[1.5px] outline-offset-[-0.75px] transition-colors duration-150 ${
        on ? "bg-primary outline-primary" : "bg-surface outline-line-strong"
      }`}
    >
      <CheckIcon className={`size-[70%] text-white transition-transform duration-150 ${on ? "scale-100" : "scale-0"}`} strokeWidth={3} />
    </button>
  );
}

/**
 * Grup pilihan tunggal (chip filter, tab segmen). Pilihan = anak `<button data-choice>`; tombol terpilih
 * mendapat `aria-pressed="true"`, dan gaya aktifnya ditulis dengan varian `aria-pressed:` / `group-aria-pressed:`.
 * Anak lain (spacer, tombol aksi) diteruskan apa adanya.
 */
export function ChoiceGroup({
  className,
  defaultIndex = 0,
  label,
  children,
}: {
  className?: string;
  defaultIndex?: number;
  label?: string;
  children: React.ReactNode;
}) {
  const [selected, setSelected] = useState(defaultIndex);
  let i = -1;
  return (
    <div role="group" aria-label={label} className={className}>
      {Children.map(children, (child) => {
        if (!isValidElement<{ onClick?: () => void; "aria-pressed"?: boolean; "data-choice"?: boolean }>(child) || !child.props["data-choice"]) return child;
        const index = ++i;
        return cloneElement(child, { "aria-pressed": index === selected, onClick: () => setSelected(index) });
      })}
    </div>
  );
}

/** Popover/dropdown sederhana: klik pemicu untuk buka, klik di luar atau Esc untuk tutup. */
export function Popover({
  trigger,
  triggerClassName,
  triggerLabel,
  align = "left",
  panelClassName,
  onOpen,
  children,
}: {
  trigger: React.ReactNode;
  triggerClassName?: string;
  triggerLabel?: string;
  align?: "left" | "right";
  panelClassName?: string;
  /** Dipanggil saat panel dibuka (mis. memuat data notifikasi). */
  onOpen?: () => void;
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const close = () => setOpen(false);
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={triggerLabel}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen((v) => !v);
        }}
        className={triggerClassName}
      >
        {trigger}
      </button>
      {open && (
        <div
          role="menu"
          className={`absolute top-[calc(100%+6px)] z-40 origin-top animate-pop-in rounded-[12px] bg-surface p-[6px] shadow-[0_16px_40px_#11182729] outline outline-offset-[-0.5px] outline-line ${
            align === "right" ? "right-0" : "left-0"
          } ${panelClassName ?? ""}`}
        >
          {typeof children === "function" ? children(close) : children}
        </div>
      )}
    </div>
  );
}
