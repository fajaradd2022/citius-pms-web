"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  CheckIcon,
  ChevronDownIcon,
  Columns3Icon,
  FileSpreadsheetIcon,
  FileTextIcon,
  ListIcon,
  PrinterIcon,
  RefreshCwIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { Popover } from "@/components/ui/controls";
import { toast } from "@/components/ui/toast";
import { parseSearch, rowMatches, type ParsedSearch } from "./search";

/**
 * Toolbar standar SEMUA tabel data (PRD §12.6a). Urutan tetap:
 * Kolom · Excel · PDF · Print · Show rows · Refresh, lalu aksi khusus tabel, lalu kotak Cari.
 *
 * - `onSearch` diisi oleh tabel berbasis data (mis. C-D03) untuk memfilter datanya sendiri.
 * - Tanpa `onSearch`, baris tabel statis di kartu yang sama disaring langsung (atribut `hidden`).
 * TODO (API): Excel/PDF -> `GET /api/{resource}/export?format=…`, preferensi -> `user_table_prefs`.
 */
type TableToolbarProps = {
  updatedAt?: string;
  actions?: React.ReactNode;
  searchWidth?: number;
  /** Nama kolom untuk dropdown "Kolom". */
  columns?: string[];
  /** Nama file export, mis. "Tiket". */
  exportName?: string;
  onSearch?: (search: ParsedSearch) => void;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  /** Kolom yang disembunyikan berubah (label kolom). */
  onColumnsChange?: (hidden: Set<string>) => void;
  /** Kolom opsional yang tersembunyi default (PRD §7.7) - tombol Reset kembali ke sini. */
  defaultHidden?: string[];
  /**
   * Mode server: pencarian/ukuran halaman disimpan di URL (`q`, `size`, `page`) dan dijalankan di server;
   * Excel/PDF mengunduh `/api/export/<table>` berisi SELURUH hasil filter & kolom yang tampil (PRD §12.6).
   */
  server?: {
    table: string;
    total: number;
    notFound: string[];
    canExport: boolean;
    /** label kolom → key export */
    columnKeys?: Record<string, string>;
    /** Parameter tambahan export (mis. view). */
    params?: Record<string, string | undefined>;
  };
  /**
   * Mode klien (data sudah dimuat & disaring di browser): Excel/PDF tetap mengunduh `/api/export/<table>` dengan
   * kolom yang tampil dan kata kunci Cari saat ini (PRD §12.6 - semua tabel punya Excel/PDF).
   */
  exportTable?: { table: string; canExport?: boolean; columnKeys?: Record<string, string> };
};

const TONES = {
  kolom: "bg-[#CCFBF1] text-[#0F766E]",
  excel: "bg-success-tint text-[#15803D]",
  pdf: "bg-primary-tint text-primary-hover",
  print: "bg-line-2 text-ink-soft",
  rows: "bg-warning-tint text-[#A16207]",
  refresh: "bg-info-tint text-[#1D4ED8]",
};
const BTN = "flex shrink-0 items-center gap-[6px] rounded-[8px] px-[10px] py-[7px] text-[12px] font-semibold whitespace-nowrap";

const stamp = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return { file: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`, time: `${p(d.getHours())}:${p(d.getMinutes())}` };
};

/** Baris tabel statis di kartu yang sama dengan toolbar. */
function staticRows(toolbar: HTMLElement): HTMLElement[] {
  const card = toolbar.parentElement;
  if (!card) return [];
  const table = card.querySelector<HTMLElement>("[role=table]");
  if (table) return Array.from(table.querySelectorAll<HTMLElement>("[role=row]")).slice(1);
  const scroll = card.querySelector<HTMLElement>("[data-table-scroll]");
  if (scroll) return (Array.from(scroll.children) as HTMLElement[]).slice(1); // lewati header
  const kids = Array.from(card.children) as HTMLElement[];
  const start = kids.indexOf(toolbar) + 2; // lewati toolbar & header
  const end = kids.findIndex((k) => k.hasAttribute("data-pagination"));
  return kids.slice(start, end < 0 ? undefined : end);
}

export function TableToolbar({
  updatedAt,
  actions,
  searchWidth = 280,
  columns,
  exportName = "Data",
  onSearch,
  pageSize: controlledSize,
  onPageSizeChange,
  onColumnsChange,
  defaultHidden,
  server,
  exportTable,
}: TableToolbarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const tt = useTranslations("table");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState(server ? (params.get("q") ?? "") : "");
  const [result, setResult] = useState<{ search: ParsedSearch; found: number; missing: string[] } | null>(null);
  const [hidden, setHiddenState] = useState<Set<string>>(new Set(defaultHidden));
  const [ownSize, setOwnSize] = useState(server ? Number(params.get("size") ?? 10) : 10);
  const [refreshing, setRefreshing] = useState(false);
  const [updated, setUpdated] = useState(updatedAt);
  const pageSize = controlledSize ?? ownSize;
  const setHidden = (fn: (h: Set<string>) => Set<string>) =>
    setHiddenState((h) => {
      const next = fn(h);
      onColumnsChange?.(next);
      return next;
    });

  /** Ubah parameter URL tabel (mode server) - halaman kembali ke 1 kecuali diubah eksplisit. */
  const setParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v == null || v === "" ? next.delete(k) : next.set(k, v));
    if (!("page" in patch)) next.delete("page");
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const exportSource = server ?? exportTable;
  const canExport = server ? server.canExport : exportTable ? exportTable.canExport !== false : false;
  const exportHref = (format: "xlsx" | "pdf") => {
    if (!exportSource) return "#";
    const p = new URLSearchParams({ format });
    const q = server ? params.get("q") : parseSearch(query).active ? query.trim() : "";
    if (q) p.set("q", q);
    for (const k of ["view", "sort", "dir"]) {
      const v = params.get(k);
      // `?view=desktop|mobile` = pilihan tampilan perangkat, bukan filter tabel.
      if (v && !(k === "view" && (v === "desktop" || v === "mobile"))) p.set(k, v);
    }
    for (const [k, v] of Object.entries(server?.params ?? {})) if (v) p.set(k, v);
    if (exportSource.columnKeys) {
      const keys = Object.entries(exportSource.columnKeys).filter(([label]) => !hidden.has(label)).map(([, key]) => key);
      p.set("cols", keys.join(","));
    }
    return `/api/export/${exportSource.table}?${p}`;
  };

  // Pencarian: debounce 400 ms, min 3 karakter, mode multi dengan `;` (PRD §12.6d).
  useEffect(() => {
    const t = setTimeout(() => {
      const search = parseSearch(query);
      if (server) {
        const current = params.get("q") ?? "";
        const wanted = search.active ? query.trim() : "";
        if (wanted !== current) setParams({ q: wanted || null });
        setResult(search.active ? { search, found: server.total, missing: server.notFound } : null);
        return;
      }
      onSearch?.(search);
      if (!ref.current) return;
      if (onSearch) {
        setResult(search.active ? { search, found: -1, missing: [] } : null);
        return;
      }
      const rows = staticRows(ref.current);
      let found = 0;
      const hit = new Set<string>();
      for (const row of rows) {
        const text = row.textContent ?? "";
        const match = rowMatches(text, search);
        row.hidden = search.active && !match.ok;
        if (match.ok) found++;
        match.tokens.forEach((tk) => hit.add(tk));
      }
      setResult(search.active ? { search, found, missing: search.tokens.filter((tk) => !hit.has(tk)) } : null);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, onSearch, server?.total, server?.notFound.join(";")]);

  const removeToken = (token: string) => setQuery(parseSearch(query).tokens.filter((t) => t !== token).join("; "));

  return (
    <div ref={ref} className="flex w-full shrink-0 flex-col print:hidden">
      <div className="flex w-full flex-wrap items-center gap-[8px] px-[16px] py-[14px]">
        <Popover
          triggerClassName={`${BTN} ${TONES.kolom}`}
          panelClassName="w-[220px]"
          trigger={
            <>
              <Columns3Icon className="size-[14px] shrink-0" />
              {tt("columns")}
              <ChevronDownIcon className="size-[12px] shrink-0" />
            </>
          }
        >
          <div className="flex items-center justify-between px-[8px] py-[6px] text-[12px] font-semibold text-ink-2">
            {tt("showColumns")}
            <button type="button" onClick={() => setHidden(() => new Set(defaultHidden))} className="rounded-[6px] px-[6px] text-primary hover:bg-primary-tint">
              {tt("reset")}
            </button>
          </div>
          <div className="flex max-h-[280px] flex-col overflow-y-auto">
            {(columns ?? ["No. Tiket", "Tgl Lapor", "Modul", "Judul", "Status", "Aksi"]).map((c) => {
              const on = !hidden.has(c);
              return (
                <button
                  key={c}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={on}
                  onClick={() => setHidden((h) => (h.delete(c) ? new Set(h) : new Set(h).add(c)))}
                  className="flex items-center gap-[10px] rounded-[8px] px-[8px] py-[7px] text-left text-[13px] text-ink hover:bg-canvas"
                >
                  <span className={`flex size-[16px] items-center justify-center rounded-[4px] transition-colors ${on ? "bg-primary" : "outline-[1.5px] outline-offset-[-0.75px] outline-line-strong"}`}>
                    {on && <CheckIcon className="size-[11px] text-white" strokeWidth={3} />}
                  </span>
                  {c}
                </button>
              );
            })}
          </div>
        </Popover>
        {canExport && (
          <>
            <a
              href={exportHref("xlsx")}
              download
              className={`${BTN} ${TONES.excel}`}
              onClick={() => toast(tt("exportExcelStarted"), { description: server ? tt("exportExcelDesc", { name: exportName, count: server.total }) : `${exportName}_${stamp().file}.xlsx`, duration: 2500 })}
            >
              <FileSpreadsheetIcon className="size-[14px] shrink-0" />
              Excel
            </a>
            <a href={exportHref("pdf")} download className={`${BTN} ${TONES.pdf}`} onClick={() => toast(tt("exportPdfStarted"), { description: tt("exportPdfDesc", { name: exportName }), duration: 2500 })}>
              <FileTextIcon className="size-[14px] shrink-0" />
              PDF
            </a>
          </>
        )}
        <button type="button" className={`${BTN} ${TONES.print}`} onClick={() => window.print()}>
          <PrinterIcon className="size-[14px] shrink-0" />
          {tt("print")}
        </button>
        <Popover
          triggerClassName={`${BTN} ${TONES.rows}`}
          panelClassName="w-[140px]"
          trigger={
            <>
              <ListIcon className="size-[14px] shrink-0" />
              {tt("showRows", { count: pageSize })}
              <ChevronDownIcon className="size-[12px] shrink-0" />
            </>
          }
        >
          {(close) =>
            [10, 25, 50, 100].map((n) => (
              <button
                key={n}
                type="button"
                role="menuitemradio"
                aria-checked={n === pageSize}
                onClick={() => {
                  setOwnSize(n);
                  onPageSizeChange?.(n);
                  if (server) setParams({ size: n === 10 ? null : String(n) });
                  close();
                }}
                className="flex w-full items-center justify-between rounded-[8px] px-[10px] py-[7px] text-[13px] text-ink hover:bg-canvas aria-checked:font-semibold aria-checked:text-primary"
              >
                {tt("rows", { count: n })}
                {n === pageSize && <CheckIcon className="size-[14px]" />}
              </button>
            ))
          }
        </Popover>
        <button
          type="button"
          disabled={refreshing}
          className={`${BTN} ${TONES.refresh}`}
          onClick={() => {
            setRefreshing(true);
            // Refresh tidak menghapus search, sort, dan halaman aktif (PRD §16) - state ada di URL.
            if (server) router.refresh();
            setTimeout(() => {
              setRefreshing(false);
              setUpdated(tt("updatedAt", { time: stamp().time }));
              toast(tt("refreshed"), { description: tt("refreshedDesc"), tone: "info", duration: 2500 });
            }, server ? 400 : 700);
          }}
        >
          <RefreshCwIcon className={`size-[14px] shrink-0 ${refreshing ? "animate-spin" : ""}`} />
          {tt("refresh")}
        </button>
        {updated && <span className="whitespace-nowrap text-[11px] text-ink-3">{updated}</span>}
        <div className="flex-1" />
        {actions}
        <label
          style={{ width: searchWidth }}
          className="group ml-auto flex h-[36px] max-w-full shrink-0 items-center gap-[8px] rounded-[8px] bg-surface px-[10px] outline outline-offset-[-0.5px] outline-line focus-within:outline-primary"
        >
          <SearchIcon className="size-[15px] shrink-0 text-ink-3 group-focus-within:text-primary" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              if (/[\n,]/.test(text)) {
                e.preventDefault();
                setQuery(text.split(/[\n,;]+/).map((t) => t.trim()).filter(Boolean).join("; "));
              }
            }}
            placeholder={tt("searchPlaceholder")}
            aria-label={tt("searchLabel")}
            className="min-w-0 flex-1 bg-transparent text-[12px] text-ink outline-none placeholder:text-ink-3"
          />
          {query && (
            <button type="button" aria-label={tt("clearSearch")} onClick={() => setQuery("")} className="rounded-full p-[2px] text-ink-3 hover:text-ink">
              <XIcon className="size-[13px]" />
            </button>
          )}
        </label>
      </div>
      {query.trim().length > 0 && query.trim().length < 3 && !query.includes(";") && (
        <div className="animate-fade-in px-[16px] pb-[10px] text-[12px] text-ink-3">{tt("minChars")}</div>
      )}
      {result?.search.multi && (
        <div className="flex animate-fade-in flex-wrap items-center gap-[6px] border-t border-line-2 bg-canvas px-[16px] py-[8px] text-[12px] text-ink-2">
          <span>
            {tt("searchingMulti", { count: result.search.tokens.length })}
            {result.found >= 0 && ` · ${tt("found", { count: result.found })}`}
            {result.missing.length > 0 && ` · ${tt("notFound", { tokens: result.missing.join(", ") })}`}
          </span>
          {result.search.tokens.map((t) => (
            <span key={t} className={`flex items-center gap-[4px] rounded-full py-[2px] pl-[8px] pr-[4px] font-semibold ${result.missing.includes(t) ? "bg-line-2 text-ink-3 line-through" : "bg-surface text-ink outline outline-offset-[-0.5px] outline-line"}`}>
              {t}
              <button type="button" aria-label={tt("removeToken", { token: t })} onClick={() => removeToken(t)} className="rounded-full p-[1px] hover:bg-line">
                <XIcon className="size-[11px]" />
              </button>
            </span>
          ))}
          <button type="button" onClick={() => setQuery("")} className="ml-auto font-semibold text-primary hover:underline">
            {tt("clearAll")}
          </button>
        </div>
      )}
      {result && !result.search.multi && result.found === 0 && (
        <div className="animate-fade-in border-t border-line-2 px-[16px] py-[10px] text-[12px] text-ink-2">{tt("noMatch", { query: query.trim() })}</div>
      )}
    </div>
  );
}
