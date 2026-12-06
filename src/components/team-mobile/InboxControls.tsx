"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckIcon, FunnelIcon, SearchIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog } from "@/components/ui/dialog";

/**
 * Pencarian Inbox Tiket mobile (PRD §12.6): min. 3 karakter, multi-nomor dipisah `;` (paste dari Excel juga bisa).
 * Nilai disimpan di URL (`?q=`) agar bisa dibagikan & tombol Kembali bekerja.
 */
export function InboxSearch({ initial, placeholder }: { initial: string; placeholder?: string }) {
  const t = useTranslations("teamMobile.search");
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [text, setText] = useState(initial);
  const last = useRef(initial);

  useEffect(() => {
    const t = setTimeout(() => {
      const raw = text.trim();
      const multi = /[;\n\t,]/.test(raw);
      const next = raw.length >= 3 || multi ? raw : "";
      if (next === last.current) return;
      last.current = next;
      const params = new URLSearchParams(sp.toString());
      if (next) params.set("q", next);
      else params.delete("q");
      params.delete("page");
      params.delete("size");
      router.replace(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
    }, 400);
    return () => clearTimeout(t);
  }, [text, sp, pathname, router]);

  const short = text.trim().length > 0 && text.trim().length < 3 && !/[;\n\t,]/.test(text);
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
      <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
        <SearchIcon className="size-[16px] shrink-0 text-ink-3" />
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder ?? t("placeholder")}
          aria-label={t("label")}
          className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
        />
        {text && (
          <button type="button" aria-label={t("clear")} onClick={() => setText("")} className="shrink-0 rounded-full p-[2px] text-ink-3 hover:text-ink">
            <XIcon className="size-[16px]" />
          </button>
        )}
      </label>
      {short && <div className="text-[11px] text-ink-3">{t("min")}</div>}
    </div>
  );
}

/** Urutan daftar; label & petunjuk di katalog `teamMobile.sort.<id>`. */
const SORTS: { key: string; id: string }[] = [
  { key: "", id: "default" },
  { key: "priority", id: "priority" },
  { key: "updatedAt", id: "updatedAt" },
  { key: "reportedAt", id: "reportedAt" },
];

/** Tombol corong → bottom sheet urutan daftar (`?sort=`). */
export function InboxSortButton({ sort }: { sort: string | undefined }) {
  const t = useTranslations("teamMobile.sort");
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);
  const active = !!sort;
  const pick = (key: string) => {
    const params = new URLSearchParams(sp.toString());
    if (key) {
      params.set("sort", key);
      params.set("dir", key === "priority" ? "asc" : "desc");
    } else {
      params.delete("sort");
      params.delete("dir");
    }
    setOpen(false);
    router.replace(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
  };
  return (
    <>
      <button
        type="button"
        aria-label={t("title")}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`size-[40px] shrink-0 outline outline-offset-[-0.5px] rounded-full relative text-left ${active ? "bg-primary-tint outline-primary" : "bg-surface outline-line"}`}
      >
        <FunnelIcon className={`size-[18px] absolute left-[11px] top-[11px] z-0 ${active ? "text-primary" : "text-ink"}`} />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} variant="sheet" label={t("label")}>
        <div className="w-full h-fit flex flex-col gap-[12px] pt-[10px] px-[20px] pb-[32px] items-start bg-surface rounded-[20px_20px_0px_0px]">
          <div className="w-full flex justify-center">
            <div className="w-[40px] h-[4px] bg-line rounded-full" />
          </div>
          <div className="text-[18px] text-ink font-bold">{t("title")}</div>
          {SORTS.map((s) => {
            const on = (sort ?? "") === s.key;
            return (
              <button
                key={s.key || "default"}
                type="button"
                onClick={() => pick(s.key)}
                className={`w-full flex gap-[12px] py-[12px] px-[14px] items-center outline outline-offset-[-0.5px] rounded-[12px] text-left ${on ? "bg-primary-tint outline-primary" : "bg-surface outline-line"}`}
              >
                <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                  <div className="text-[14px] text-ink font-semibold">{t(`${s.id}.label`)}</div>
                  <div className="text-[11px] text-ink-2">{t(`${s.id}.hint`)}</div>
                </div>
                {on && <CheckIcon className="size-[18px] shrink-0 text-primary" />}
              </button>
            );
          })}
        </div>
      </Dialog>
    </>
  );
}
