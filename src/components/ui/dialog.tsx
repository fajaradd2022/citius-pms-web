"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { getScrollRoot, useOverlayRoot } from "./overlay";
import { toast, type ToastTone } from "./toast";

type DialogCtx = { close: () => void } | null;
const DialogContext = createContext<DialogCtx>(null);

/**
 * Modal (tengah) atau bottom sheet (mobile, PRD P-05). Animasi masuk/keluar, Esc & klik latar untuk menutup,
 * scroll halaman dikunci, fokus pindah ke dialog lalu kembali ke pemicu saat ditutup.
 */
export function Dialog({
  open,
  onClose,
  variant = "center",
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  variant?: "center" | "sheet";
  label: string;
  children: React.ReactNode;
}) {
  const root = useOverlayRoot();
  const panel = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  const [leaving, setLeaving] = useState(false);

  if (open && !mounted) setMounted(true);
  if (!open && mounted && !leaving) setLeaving(true);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => {
      setLeaving(false);
      setMounted(false);
    }, 180);
    return () => clearTimeout(t);
  }, [leaving]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const scroller = getScrollRoot();
    const overflow = scroller.style.overflow;
    scroller.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    requestAnimationFrame(() => {
      const target = panel.current?.querySelector<HTMLElement>("input, textarea, [data-autofocus]") ?? panel.current;
      target?.focus();
    });
    return () => {
      scroller.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!mounted || !root) return null;
  const isSheet = variant === "sheet";
  return createPortal(
    <DialogContext.Provider value={{ close: onClose }}>
      <div className={`pointer-events-auto absolute inset-0 z-50 flex ${isSheet ? "items-end" : "items-center justify-center p-[16px]"}`}>
        <div
          aria-hidden
          onClick={onClose}
          className={`absolute inset-0 bg-ink/45 backdrop-blur-[2px] ${leaving ? "animate-fade-out" : "animate-fade-in"}`}
        />
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          tabIndex={-1}
          className={`relative max-h-full overflow-y-auto outline-none ${
            isSheet
              ? `w-full ${leaving ? "animate-sheet-out" : "animate-sheet-in"}`
              : `flex w-full justify-center ${leaving ? "animate-dialog-out" : "animate-dialog-in"}`
          }`}
        >
          {children}
        </div>
      </div>
    </DialogContext.Provider>,
    root,
  );
}

/** Tutup dialog terdekat; di luar dialog (halaman galeri P-01/P-05) berperilaku seperti tombol Kembali. */
export function DialogClose({ className, children, "aria-label": ariaLabel }: { className?: string; children?: React.ReactNode; "aria-label"?: string }) {
  const ctx = useContext(DialogContext);
  const router = useRouter();
  return (
    <button type="button" aria-label={ariaLabel} className={className} onClick={() => (ctx ? ctx.close() : router.back())}>
      {children}
    </button>
  );
}

/** Tombol konfirmasi: tutup dialog lalu tampilkan toast hasil aksi. */
export function DialogAction({
  toast: message,
  description,
  tone,
  className,
  children,
}: {
  toast: string;
  description?: string;
  tone?: ToastTone;
  className?: string;
  children?: React.ReactNode;
}) {
  const ctx = useContext(DialogContext);
  const onClick = useCallback(() => {
    ctx?.close();
    toast(message, { description, tone });
  }, [ctx, message, description, tone]);
  return (
    <button type="button" className={className} onClick={onClick}>
      {children}
    </button>
  );
}
