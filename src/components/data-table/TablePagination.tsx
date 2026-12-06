"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

/**
 * Bagian bawah tabel standar (PRD §12.6e): ringkasan "Menampilkan x–y dari n data" di kiri,
 * paginasi « ‹ 1 2 3 … N › » di kanan. Bisa dikendalikan (`page` + `onPageChange`) atau mandiri.
 */
type TablePaginationProps = {
  summary: string;
  pageCount: number;
  page?: number;
  onPageChange?: (page: number) => void;
  /** Mode server: halaman disimpan di URL `?page=` (Refresh tidak mengubah halaman aktif). */
  urlState?: boolean;
};

function pageItems(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 5) return Array.from({ length: pageCount }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, 4, "gap", pageCount];
  if (page >= pageCount - 2) return [1, "gap", pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
  return [1, "gap", page - 1, page, page + 1, "gap", pageCount];
}

const CELL = "flex size-[30px] shrink-0 items-center justify-center rounded-[7px] text-[12px] font-semibold";
const IDLE = `${CELL} text-ink-2 outline outline-offset-[-0.5px] outline-line hover:bg-canvas disabled:opacity-40 disabled:hover:bg-transparent`;

export function TablePagination({ summary, pageCount, page: controlled, onPageChange, urlState }: TablePaginationProps) {
  const t = useTranslations("table");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [own, setOwn] = useState(1);
  const page = controlled ?? (urlState ? Number(params.get("page") ?? 1) : own);
  const go = (p: number) => {
    const next = Math.min(Math.max(1, p), pageCount);
    setOwn(next);
    onPageChange?.(next);
    if (urlState) {
      const q = new URLSearchParams(params);
      if (next === 1) q.delete("page");
      else q.set("page", String(next));
      router.replace(`${pathname}${q.size ? `?${q}` : ""}`, { scroll: false });
    }
  };
  const nav = (label: string, aria: string, target: number, disabled: boolean) => (
    <button type="button" aria-label={aria} disabled={disabled} onClick={() => go(target)} className={IDLE}>
      {label}
    </button>
  );
  return (
    <div data-pagination className="flex w-full shrink-0 items-center px-[16px] py-[12px] print:hidden">
      <div className="whitespace-nowrap text-[12px] text-ink-2">{summary}</div>
      <div className="flex-1" />
      <nav aria-label={t("pagination")} className="flex shrink-0 items-center gap-[4px]">
        {nav("«", t("firstPage"), 1, page === 1)}
        {nav("‹", t("prevPage"), page - 1, page === 1)}
        {pageItems(page, pageCount).map((p, i) =>
          p === "gap" ? (
            <span key={`gap-${i}`} className={`${CELL} text-ink-3`}>
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === page ? "page" : undefined}
              onClick={() => go(p)}
              className={p === page ? `${CELL} bg-primary text-white shadow-[0_2px_6px_#DC262640]` : IDLE}
            >
              {p}
            </button>
          ),
        )}
        {nav("›", t("nextPage"), page + 1, page === pageCount)}
        {nav("»", t("lastPage"), pageCount, page === pageCount)}
      </nav>
    </div>
  );
}
