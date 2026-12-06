"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarIcon, RotateCcwIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Popover } from "@/components/ui/controls";
import { useLabels } from "@/i18n/labels";
import { useDocText } from "./ui";

/** Filter Audit Log (modul, aksi, pengguna, rentang tanggal) disimpan di URL - PRD §11.8. */
const BOX = "h-[34px] shrink-0 flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary";
const SELECT = "min-w-0 flex-1 bg-transparent text-[12px] text-ink outline-none";
const ACTIONS = ["create", "update", "delete", "approve", "login"];


export function AuditFilters({
  modules,
  actors,
  value,
}: {
  modules: string[];
  actors: { id: string; name: string }[];
  value: { module: string; action: string; actor: string; from: string; to: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const t = useTranslations("docs.audit");
  const L = useLabels();
  const d = useDocText();
  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    next.delete("page");
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  const active = value.module || value.action || value.actor || value.from || value.to;
  return (
    <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
      <label className={`${BOX} w-[170px]`}>
        <select aria-label={t("module")} value={value.module} onChange={(e) => set({ module: e.target.value })} className={SELECT}>
          <option value="">{t("allModules")}</option>
          {modules.map((m) => (
            <option key={m} value={m}>
              {d.auditModule(m)}
            </option>
          ))}
        </select>
      </label>
      <label className={`${BOX} w-[140px]`}>
        <select aria-label={t("action")} value={value.action} onChange={(e) => set({ action: e.target.value })} className={SELECT}>
          <option value="">{t("allActions")}</option>
          {ACTIONS.map((k) => (
            <option key={k} value={k}>
              {L.auditAction(k)}
            </option>
          ))}
        </select>
      </label>
      <label className={`${BOX} w-[180px]`}>
        <select aria-label={t("user")} value={value.actor} onChange={(e) => set({ actor: e.target.value })} className={SELECT}>
          <option value="">{t("allUsers")}</option>
          <option value="system">{d.system}</option>
          {actors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </label>
      <label className={`${BOX} w-fit`}>
        <CalendarIcon className="size-[13px] shrink-0 text-ink-3" />
        <input type="date" aria-label={t("fromDate")} value={value.from} max={value.to || undefined} onChange={(e) => set({ from: e.target.value })} className="bg-transparent text-[12px] text-ink outline-none" />
        <span className="text-[12px] text-ink-3">–</span>
        <input type="date" aria-label={t("toDate")} value={value.to} min={value.from || undefined} onChange={(e) => set({ to: e.target.value })} className="bg-transparent text-[12px] text-ink outline-none" />
      </label>
      {active && (
        <button
          type="button"
          onClick={() => set({ module: null, action: null, actor: null, from: null, to: null })}
          className="flex h-[34px] items-center gap-[6px] rounded-[8px] px-[10px] text-[12px] font-semibold text-primary hover:bg-primary-tint"
        >
          <RotateCcwIcon className="size-[13px]" /> {t("reset")}
        </button>
      )}
    </div>
  );
}

/** Nilai Sebelum/Sesudah: ringkas di sel, lengkap (rapi per baris) di popover. */
export function JsonCell({ value, strong }: { value: unknown; strong?: boolean }) {
  const t = useTranslations("docs.audit");
  if (value == null || (typeof value === "object" && Object.keys(value as object).length === 0)) return <span className="text-[12px] text-ink-3">—</span>;
  const lines = toLines(value);
  const short = lines.map((l) => (l.key ? `${l.key}: ${l.text}` : l.text)).join(" · ");
  return (
    <Popover
      triggerLabel={t("viewFull")}
      triggerClassName={`block w-full max-w-full truncate rounded-[6px] text-left text-[12px] hover:underline ${strong ? "font-semibold text-ink" : "text-ink-3"}`}
      panelClassName="w-[360px] max-h-[320px] overflow-y-auto"
      trigger={<span title={short}>{short}</span>}
    >
      <dl className="flex flex-col gap-[6px] p-[8px] text-[12px]">
        {lines.map((l, i) => (
          <div key={i} className="flex gap-[8px]">
            {l.key && <dt className="w-[120px] shrink-0 break-words font-semibold text-ink-2">{l.key}</dt>}
            <dd className="min-w-0 flex-1 whitespace-pre-wrap break-words text-ink">{l.text}</dd>
          </div>
        ))}
      </dl>
    </Popover>
  );
}

function fmt(v: unknown): string {
  if (v == null) return "—";
  if (typeof v === "boolean") return v ? "✓" : "✗";
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) return v.map(fmt).join(", ");
  return Object.entries(v as Record<string, unknown>)
    .map(([k, x]) => `${k}: ${fmt(x)}`)
    .join("; ");
}

function toLines(v: unknown): { key: string | null; text: string }[] {
  if (v && typeof v === "object" && !Array.isArray(v)) return Object.entries(v as Record<string, unknown>).map(([k, x]) => ({ key: k, text: fmt(x) }));
  return [{ key: null, text: fmt(v) }];
}
