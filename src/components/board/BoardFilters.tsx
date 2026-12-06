"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckIcon, ChevronDownIcon, KanbanIcon, ListIcon, PlusIcon, SearchIcon } from "lucide-react";
import { Popover } from "@/components/ui/controls";
import { useTranslations } from "next-intl";
import { Avatar, useCardLabel } from "@/components/team/ui";
import { useLabels } from "@/i18n/labels";
import { Button } from "@/components/ui/button";

const PRIORITIES = ["CRITICAL", "HIGH", "NORMAL"] as const;

/**
 * Toolbar board (PRD §9.4): Board/List, filter Saya / Assignee / Label / Prioritas / Modul, pencarian judul & no. tiket.
 * Semua filter disimpan di URL sehingga tetap saat auto-refresh.
 */
type Option = { value: string; label: string };
const CHIP = "w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group hover:bg-canvas";

export function useBoardParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  return { params, set, pathname, router };
}

function FilterChip({ label, allLabel, param, options }: { label: string; allLabel: string; param: string; options: Option[] }) {
  const { params, set } = useBoardParams();
  const value = params.get(param);
  const current = options.find((o) => o.value === value);
  return (
    <Popover
      triggerClassName={`${CHIP} ${value ? "!bg-primary-tint !outline-primary" : ""}`}
      triggerLabel={label}
      panelClassName="w-[220px] max-h-[320px] overflow-y-auto"
      trigger={
        <span className="flex items-center gap-[6px]">
          <span className={`text-[13px] font-medium whitespace-nowrap ${value ? "text-primary-hover" : "text-ink"}`}>{current ? `${label}: ${current.label}` : label}</span>
          <ChevronDownIcon className="size-[12px] shrink-0 text-ink-3" />
        </span>
      }
    >
      {(close) => (
        <div className="flex flex-col">
          {[{ value: "", label: allLabel }, ...options].map((o) => (
            <button
              key={o.value || "all"}
              type="button"
              role="menuitemradio"
              aria-checked={(value ?? "") === o.value}
              onClick={() => {
                set({ [param]: o.value || null });
                close();
              }}
              className="flex items-center gap-[8px] rounded-[8px] px-[10px] py-[8px] text-left text-[13px] text-ink hover:bg-canvas"
            >
              <span className="flex-1 truncate">{o.label}</span>
              {(value ?? "") === o.value && <CheckIcon className="size-[14px] text-primary" />}
            </button>
          ))}
        </div>
      )}
    </Popover>
  );
}

export function BoardToolbar({
  members,
  modules,
  labels,
  canCreate,
  onNewCard,
}: {
  members: { id: string; name: string; level: string | null }[];
  modules: { id: number; name: string }[];
  labels: string[];
  canCreate: boolean;
  onNewCard: () => void;
}) {
  const t = useTranslations("board.toolbar");
  const L = useLabels();
  const cardLabel = useCardLabel();
  const { params, set } = useBoardParams();
  const list = params.get("view") === "list";
  const mine = params.get("mine") === "1";
  const [q, setQ] = useState(params.get("q") ?? "");
  const urlQ = params.get("q") ?? "";
  useEffect(() => {
    const t = setTimeout(() => {
      const next = q.trim().length >= 3 ? q.trim() : "";
      if (next !== urlQ) set({ q: next || null });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  const devs = members.filter((m) => m.level === "L3").slice(0, 4);
  const assignee = params.get("assignee");

  return (
    <div className="w-full h-fit shrink-0 flex gap-[8px] py-[16px] px-[24px] items-center max-w-full min-w-0 flex-wrap">
      <div className="w-fit shrink-0 h-fit flex gap-[2px] p-[3px] items-start bg-line-2 rounded-[9px]">
        <button type="button" aria-pressed={!list} onClick={() => set({ view: null })} className={`w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center rounded-[7px] ${!list ? "bg-surface" : ""}`}>
          <KanbanIcon className={`size-[14px] shrink-0 ${!list ? "text-ink" : "text-ink-3"}`} />
          <span className={`text-[12px] font-semibold whitespace-nowrap ${!list ? "text-ink" : "text-ink-3"}`}>{t("board")}</span>
        </button>
        <button type="button" aria-pressed={list} onClick={() => set({ view: "list" })} className={`w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center rounded-[7px] ${list ? "bg-surface" : ""}`}>
          <ListIcon className={`size-[14px] shrink-0 ${list ? "text-ink" : "text-ink-3"}`} />
          <span className={`text-[12px] font-semibold whitespace-nowrap ${list ? "text-ink" : "text-ink-3"}`}>{t("list")}</span>
        </button>
      </div>
      <button type="button" aria-pressed={mine} onClick={() => set({ mine: mine ? null : "1" })} className={CHIP}>
        <span className={`text-[13px] font-medium whitespace-nowrap ${mine ? "text-primary-hover" : "text-ink"}`}>{t("mine")}</span>
      </button>
      <FilterChip label={t("assignee")} allLabel={t("allAssignee")} param="assignee" options={members.map((m) => ({ value: m.id, label: `${m.level ? `${m.level} · ` : ""}${m.name}` }))} />
      <FilterChip label={t("label")} allLabel={t("allLabel")} param="label" options={labels.map((l) => ({ value: l, label: cardLabel(l) }))} />
      <FilterChip label={t("priority")} allLabel={t("allPriority")} param="priority" options={PRIORITIES.map((k) => ({ value: k, label: L.priority(k) }))} />
      <FilterChip label={t("module")} allLabel={t("allModule")} param="module" options={modules.map((m) => ({ value: String(m.id), label: m.name }))} />
      {devs.length > 0 && (
        <div className="w-fit shrink-0 h-fit flex -space-x-[6px] px-[8px] items-start">
          {devs.map((d) => (
            <button key={d.id} type="button" title={t("filterBy", { name: d.name })} aria-pressed={assignee === d.id} onClick={() => set({ assignee: assignee === d.id ? null : d.id })} className="rounded-full aria-pressed:ring-2 aria-pressed:ring-primary">
              <Avatar name={d.name} size={28} />
            </button>
          ))}
        </div>
      )}
      <div className="flex-1 h-[1px] flex items-start" />
      {/* Tampilan List memakai kotak Cari toolbar tabel standar (parameter `q` yang sama). */}
      {!list && (
        <label className="w-[240px] shrink-0 h-[36px] flex gap-[8px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
          <SearchIcon className="size-[14px] shrink-0 text-ink-3" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} aria-label={t("search")} className="text-[12px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
        </label>
      )}
      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{t("autoRefresh")}</div>
      {canCreate && (
        <Button size="sm" icon={PlusIcon} onClick={onNewCard}>
          {t("newCard")}
        </Button>
      )}
    </div>
  );
}
