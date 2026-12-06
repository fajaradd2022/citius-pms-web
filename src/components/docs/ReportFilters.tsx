"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarIcon, FileSpreadsheetIcon, LayersIcon, UsersIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { toast } from "@/components/ui/toast";
import { buttonClass } from "@/components/ui/button";

/** Filter Laporan Tim (periode, modul, layer) di URL + tombol Export Excel (PRD §7.5). */
const BOX = "h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary";

export function ReportFilters({
  months,
  month,
  from,
  to,
  modules,
  moduleId,
  level,
  canExport,
}: {
  /** Pilihan bulan (YYYY-MM); label nama bulan dibuat sesuai bahasa aktif. */
  months: string[];
  /** Bulan terpilih (YYYY-MM) atau "" bila rentang khusus. */
  month: string;
  from: string;
  to: string;
  modules: { id: number; name: string }[];
  moduleId: number | null;
  level: string | null;
  canExport: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const t = useTranslations("docs.report");
  const f = useFmt();
  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  const exportHref = `/api/export/sla-report?${new URLSearchParams({ format: "xlsx", from, to, ...(moduleId ? { module: String(moduleId) } : {}), ...(level ? { level } : {}) })}`;
  return (
    <div className="w-full h-fit shrink-0 flex gap-[12px] items-center flex-wrap">
      <label className={`${BOX} w-[200px]`}>
        <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
        <select
          aria-label={t("period")}
          value={month}
          onChange={(e) => {
            const ym = e.target.value;
            if (!ym) return;
            set({ month: ym, from: null, to: null });
          }}
          className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none"
        >
          {!month && <option value="">{t("customRange")}</option>}
          {months.map((m) => (
            <option key={m} value={m}>
              {f.monthName(m)}
            </option>
          ))}
        </select>
      </label>
      <label className={`${BOX} w-fit`}>
        <span className="text-[12px] text-ink-2">{t("from")}</span>
        <input type="date" aria-label={t("fromDate")} value={from} max={to} onChange={(e) => e.target.value && set({ from: e.target.value, to, month: null })} className="bg-transparent text-[13px] text-ink outline-none" />
        <span className="text-[12px] text-ink-2">{t("to")}</span>
        <input type="date" aria-label={t("toDate")} value={to} min={from} onChange={(e) => e.target.value && set({ to: e.target.value, from, month: null })} className="bg-transparent text-[13px] text-ink outline-none" />
      </label>
      <label className={`${BOX} w-[200px]`}>
        <LayersIcon className="size-[16px] shrink-0 text-ink-3" />
        <select aria-label={t("module")} value={moduleId ?? ""} onChange={(e) => set({ module: e.target.value || null })} className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none">
          <option value="">{t("allModules")}</option>
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      <label className={`${BOX} w-[220px]`}>
        <UsersIcon className="size-[16px] shrink-0 text-ink-3" />
        <select aria-label={t("layer")} value={level ?? ""} onChange={(e) => set({ level: e.target.value || null })} className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none">
          <option value="">{t("allLayers")}</option>
          {["L1", "L2", "L3", "L4"].map((l) => (
            <option key={l} value={l}>
              {t("layerAt", { level: l })}
            </option>
          ))}
        </select>
      </label>
      <div className="flex-1 h-[1px] flex items-start" />
      {canExport && (
        <a
          href={exportHref}
          download
          onClick={() => toast(t("exportStarted"), { description: t("exportDesc", { from, to }), duration: 2500 })}
          className={buttonClass("success", "md")}
        >
          <FileSpreadsheetIcon className="size-[16px] shrink-0" />
          {t("export")}
        </a>
      )}
    </div>
  );
}
