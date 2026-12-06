"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { SortHeader } from "@/components/data-table/SortHeader";
import { TablePagination } from "@/components/data-table/TablePagination";

/**
 * Tabel standar (PRD §12.6) untuk layar dokumen tim. Sel dirender di server (JSX dikirim sebagai props),
 * komponen ini menangani toolbar (cari/ukuran halaman di URL, Excel/PDF), sembunyikan kolom, urut, klik baris & paginasi.
 */
export type DocColumn = {
  key: string;
  label: string;
  /** Lebar px; tanpa lebar = mengisi sisa (flex-1). */
  width?: number;
  sort?: string;
  exportKey?: string;
  /** Tersembunyi default (bisa ditampilkan lewat tombol Kolom). */
  optional?: boolean;
  /** Kolom yang tidak bisa disembunyikan (mis. Aksi). */
  fixed?: boolean;
  /** Padding sel (default 12px). */
  pad?: number;
};

export type DocRow = {
  key: string | number;
  href?: string;
  highlight?: boolean;
  dim?: boolean;
  cells: Record<string, React.ReactNode>;
};

export function DocTable({
  columns,
  rows,
  minWidth,
  rowHeight = 60.5,
  headerHeight = 41,
  table,
  total,
  notFound = [],
  canExport,
  exportName,
  exportParams,
  summary,
  pageCount,
  emptyText,
  searchWidth,
  label,
  updatedAt,
}: {
  columns: DocColumn[];
  rows: DocRow[];
  minWidth: number;
  rowHeight?: number;
  headerHeight?: number;
  table: string;
  total: number;
  notFound?: string[];
  canExport: boolean;
  exportName: string;
  exportParams?: Record<string, string | undefined>;
  summary: string;
  pageCount: number;
  emptyText?: string;
  searchWidth?: number;
  label: string;
  /** "Diperbarui HH.MM" dari server (hindari beda jam saat hidrasi) - sudah diterjemahkan (`table.updatedAt`). */
  updatedAt?: string;
}) {
  const router = useRouter();
  const tc = useTranslations("common");
  const optional = columns.filter((c) => c.optional).map((c) => c.label);
  const [hidden, setHidden] = useState<Set<string>>(new Set(optional));
  const toggleable = columns.filter((c) => !c.fixed);
  const visible = columns.filter((c) => c.fixed || !hidden.has(c.label));
  const exportKeys = Object.fromEntries(toggleable.filter((c) => c.exportKey).map((c) => [c.label, c.exportKey!]));
  return (
    <>
      <TableToolbar
        updatedAt={updatedAt}
        exportName={exportName}
        searchWidth={searchWidth}
        columns={toggleable.map((c) => c.label)}
        defaultHidden={optional}
        onColumnsChange={(h) => setHidden(new Set(h))}
        server={{ table, total, notFound, canExport, columnKeys: Object.keys(exportKeys).length ? exportKeys : undefined, params: exportParams }}
      />
      <div data-table-scroll className="w-full overflow-x-auto">
        <div role="table" aria-label={label} className="w-full" style={{ minWidth }}>
          <div role="row" style={{ height: headerHeight }} className="-my-[0.5px] flex w-full shrink-0 items-start border-y border-line bg-canvas">
            {visible.map((c) => (
              <div
                key={c.key}
                role="columnheader"
                style={{ width: c.width, paddingInline: c.pad ?? 12 }}
                className={`flex h-full items-center gap-[4px] ${c.width ? "shrink-0" : "min-w-0 flex-1"}`}
              >
                {c.sort ? (
                  <SortHeader sortKey={c.sort} className="text-[11px] font-bold uppercase tracking-[0.4px] whitespace-nowrap text-ink-2">
                    {c.label}
                  </SortHeader>
                ) : (
                  <span className="truncate text-[11px] font-bold uppercase tracking-[0.4px] whitespace-nowrap text-ink-2">{c.label}</span>
                )}
              </div>
            ))}
          </div>
          {rows.length === 0 && <div className="px-[16px] py-[40px] text-center text-[13px] text-ink-2">{emptyText ?? tc("empty")}</div>}
          {rows.map((r, i) => (
            <div
              key={r.key}
              role="row"
              data-row-key={r.key}
              style={{ height: rowHeight }}
              onClick={(e) => {
                if (!r.href || (e.target as HTMLElement).closest("a,button,input,textarea,select,label,[role=button]")) return;
                router.push(r.href);
              }}
              className={`-mb-[0.5px] flex w-full shrink-0 items-start border-b border-line-2 ${r.href ? "cursor-pointer hover:bg-canvas" : ""} ${
                r.highlight ? "bg-warning-tint/50" : i % 2 ? "bg-[#FCFCFD]" : "bg-surface"
              } ${r.dim ? "opacity-50" : ""}`}
            >
              {visible.map((c) => (
                <div
                  key={c.key}
                  role="cell"
                  style={{ width: c.width, paddingInline: c.pad ?? 12 }}
                  className={`flex h-full flex-col items-start justify-center gap-[2px] ${c.width ? "shrink-0" : "min-w-0 flex-1"}`}
                >
                  {r.cells[c.key]}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <TablePagination urlState summary={summary} pageCount={pageCount} />
    </>
  );
}

