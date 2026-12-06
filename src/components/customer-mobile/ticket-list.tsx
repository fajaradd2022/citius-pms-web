"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { LoaderCircleIcon, RefreshCwIcon, SearchIcon, XIcon } from "lucide-react";

/**
 * Kolom cari tiket mobile (PRD §12.6d): ≥ 3 karakter, multi-nomor dipisah `;`. Nilai disimpan di URL `?q=`
 * (bisa dibagikan / tombol kembali), halaman direset ke awal setiap kali kata kunci berubah.
 */
export function TicketSearch({ initial }: { initial: string }) {
  const t = useTranslations("customerMobile.search");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [value, setValue] = useState(initial);
  const [pending, start] = useTransition();
  const last = useRef(initial);

  useEffect(() => {
    const q = value.trim();
    const ready = q === "" || q.includes(";") || q.length >= 3;
    if (!ready || q === last.current) return;
    const timer = setTimeout(() => {
      last.current = q;
      const next = new URLSearchParams(params.toString());
      if (q) next.set("q", q);
      else next.delete("q");
      next.delete("page");
      next.delete("size");
      start(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
    }, 450);
    return () => clearTimeout(timer);
  }, [value, params, pathname, router]);

  const tooShort = value.trim().length > 0 && value.trim().length < 3 && !value.includes(";");
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
      <label className={`w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface rounded-[10px] outline-offset-[-1px] focus-within:outline-[2px] focus-within:outline-primary ${value ? "outline-[2px] outline-primary" : "outline outline-line outline-offset-[-0.5px]"}`}>
        {pending ? <LoaderCircleIcon className="size-[16px] shrink-0 animate-spin text-ink-3" /> : <SearchIcon className="size-[16px] shrink-0 text-ink-3" />}
        <input
          type="search"
          enterKeyHint="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={t("placeholder")}
          aria-label={t("label")}
          className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button type="button" aria-label={t("clear")} onClick={() => setValue("")} className="shrink-0">
            <XIcon className="size-[16px] text-ink-3" />
          </button>
        )}
      </label>
      {tooShort && <div className="text-[11px] text-ink-3">{t("minChars")}</div>}
    </div>
  );
}

/** Tarik ke bawah (saat di puncak halaman) atau ketuk petunjuk untuk memuat ulang data. */
export function PullToRefresh() {
  const t = useTranslations("customerMobile.refresh");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [pull, setPull] = useState(0);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-scroll-root]");
    if (!root) return;
    let y0: number | null = null;
    let dist = 0;
    const down = (e: TouchEvent) => {
      y0 = root.scrollTop <= 0 ? e.touches[0].clientY : null;
      dist = 0;
    };
    const move = (e: TouchEvent) => {
      if (y0 == null) return;
      dist = Math.max(0, e.touches[0].clientY - y0);
      setPull(Math.min(dist, 90));
    };
    const up = () => {
      if (y0 != null && dist > 70) start(() => router.refresh());
      y0 = null;
      setPull(0);
    };
    root.addEventListener("touchstart", down, { passive: true });
    root.addEventListener("touchmove", move, { passive: true });
    root.addEventListener("touchend", up);
    return () => {
      root.removeEventListener("touchstart", down);
      root.removeEventListener("touchmove", move);
      root.removeEventListener("touchend", up);
    };
  }, [router]);

  return (
    <button type="button" onClick={() => start(() => router.refresh())} className="w-full h-fit shrink-0 flex gap-[6px] justify-center items-center">
      <RefreshCwIcon className={`size-[12px] shrink-0 text-ink-3 ${pending ? "animate-spin" : ""}`} style={pull ? { transform: `rotate(${pull * 4}deg)` } : undefined} />
      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{pending ? t("reloading") : pull > 70 ? t("release") : t("pull")}</div>
    </button>
  );
}
