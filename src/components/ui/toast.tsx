"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, XIcon } from "lucide-react";
import { useOverlayRoot } from "./overlay";

/**
 * Toast notifikasi (PRD P-02): muncul kanan-atas (desktop) / atas layar (mobile), hilang otomatis 4 detik.
 * Panggil `toast("Judul", { description, tone })` dari komponen client mana pun.
 */
export type ToastTone = "success" | "error" | "info";
type ToastItem = { id: number; title: string; description?: string; tone: ToastTone; leaving?: boolean };

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function remove(id: number) {
  items = items.map((t) => (t.id === id ? { ...t, leaving: true } : t));
  emit();
  setTimeout(() => {
    items = items.filter((t) => t.id !== id);
    emit();
  }, 200);
}

export function toast(title: string, opts: { description?: string; tone?: ToastTone; duration?: number } = {}) {
  const id = nextId++;
  items = [...items.slice(-2), { id, title, description: opts.description, tone: opts.tone ?? "success" }];
  emit();
  // Animasi keluar 200 ms sudah termasuk: toast benar-benar hilang dalam 4 detik (PRD §16).
  setTimeout(() => remove(id), (opts.duration ?? 4000) - 200);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const TONE = {
  success: { icon: CircleCheckIcon, className: "text-success" },
  error: { icon: CircleAlertIcon, className: "text-primary" },
  info: { icon: InfoIcon, className: "text-info" },
} as const;

export function Toaster() {
  const list = useSyncExternalStore(subscribe, () => items, () => items);
  const root = useOverlayRoot();
  if (!root) return null;
  return createPortal(
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-[12px] top-[12px] z-[60] flex flex-col items-end gap-[8px] sm:left-auto sm:right-[20px] sm:top-[20px] sm:w-[360px]"
    >
      {list.map((t) => {
        const { icon: Icon, className } = TONE[t.tone];
        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex w-full items-start gap-[10px] rounded-[12px] bg-surface p-[14px] shadow-[0_12px_32px_#1118272e] outline outline-offset-[-0.5px] outline-line ${
              t.leaving ? "animate-toast-out" : "animate-toast-in"
            }`}
          >
            <Icon className={`mt-[1px] size-[18px] shrink-0 ${className}`} />
            <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <div className="text-[14px] font-semibold text-ink">{t.title}</div>
              {t.description && <div className="text-[13px] leading-[18px] text-ink-2">{t.description}</div>}
            </div>
            <button type="button" aria-label="Tutup notifikasi" onClick={() => remove(t.id)} className="rounded-[6px] p-[2px] text-ink-3 hover:text-ink">
              <XIcon className="size-[14px]" />
            </button>
          </div>
        );
      })}
    </div>,
    root,
  );
}

/** Tombol yang menampilkan toast saat diklik (aksi tanpa dialog: Simpan, Kirim tes, Refresh, dll.). */
export function ToastButton({
  message,
  description,
  tone,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  message: string;
  description?: string;
  tone?: ToastTone;
  className?: string;
  children?: React.ReactNode;
  "aria-label"?: string;
}) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => {
      setBusy(false);
      toast(message, { description, tone });
    }, 450);
    return () => clearTimeout(t);
  }, [busy, message, description, tone]);
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-busy={busy}
      disabled={busy}
      onClick={() => setBusy(true)}
      className={`${className ?? ""} aria-busy:cursor-progress aria-busy:opacity-70`}
    >
      {children}
    </button>
  );
}
