"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EyeIcon, PencilIcon } from "lucide-react";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { rowMatches, type ParsedSearch } from "@/components/data-table/search";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { fmtDate } from "@/lib/labels";
import type { TaskItem } from "@/server/services/reports";

/** Tabel "Tugas Saya" (PRD §9.6) - lintas sumber, sudah diurutkan server berdasarkan tenggat / sisa SLA. */
const STATE = {
  breached: { pill: "bg-primary-tint text-danger-dark", dot: "bg-danger-dark" },
  warn: { pill: "bg-warning-tint text-warning-dark", dot: "bg-warning-dark" },
  ok: { pill: "bg-success-tint text-success-dark", dot: "bg-success-dark" },
  paused: { pill: "bg-line-2 text-ink-soft", dot: "bg-ink-soft" },
  none: { pill: "bg-line-2 text-ink-soft", dot: "bg-ink-soft" },
} as const;

/** Teks aksi `myTasks()` (reports.ts, Bahasa Indonesia) → kunci `team.tasks.action`; teks lain tampil apa adanya. */
const ACTION_KEY: Record<string, string> = {
  "Respon awal": "respond",
  "Klasifikasi / jawab": "classify",
  "Analisis vs Baseline": "analysis",
  "Susun ruang lingkup MoU": "mouScope",
  "Isi mandays & jadwal MoU": "mouMandays",
  "Putuskan sengketa": "dispute",
  "Kerjakan kartu": "card",
  "Tinjau MoU": "reviewMou",
};

type Tr = (key: string, values?: Record<string, string | number>) => string;

/** Terjemahkan teks tugas buatan server (aksi, judul & subjudul MoU ditolak). */
export function useTaskText() {
  const t = useTranslations("team.tasks");
  return {
    action: (s: string) => (ACTION_KEY[s] ? t(`action.${ACTION_KEY[s]}`) : s),
    title: (s: string) => {
      const m = s.match(/^MoU (\S+) tidak disetujui$/);
      return m ? t("mouRejected", { number: m[1] }) : s;
    },
    subtitle: (s: string) => (s === "Revisi atau eskalasi ke L4" ? t("mouRejectedHint") : s),
  };
}

/** Link lama (`/board?card=`, `/t/C-…`) → layar desktop langsung. */
export function taskHref(t: TaskItem) {
  const card = t.href.match(/^\/board\?card=(\d+)/);
  if (card) return `/t-d04?card=${card[1]}`;
  const tk = t.href.match(/^\/t\/(C-\d{4})-(\d+)$/);
  if (tk) return `/t-d03?no=${encodeURIComponent(`${tk[1]}/${tk[2]}`)}`;
  return t.href;
}

const reference = (t: TaskItem) => (t.kind === "card" ? `#${t.key.replace("card-", "")}` : t.kind === "mou" ? t.key.replace("mou-", "") : t.subtitle);

function dueLabel(t: TaskItem, now: Date, tr: Tr, f: ReturnType<typeof useFmt>) {
  if (!t.dueAt) return { text: "—", tone: STATE.none };
  const due = new Date(t.dueAt);
  if (t.state === "breached" || due < now) return { text: tr("overdue", { duration: f.minutes(Math.round((now.getTime() - due.getTime()) / 60_000)) }), tone: STATE.breached };
  if (fmtDate(due) === fmtDate(now)) return { text: tr("today"), tone: STATE.warn };
  return { text: f.longDate(due).replace(/ \d{4}$/, ""), tone: t.state === "warn" ? STATE.warn : STATE.ok };
}

const COLUMNS = ["task", "reference", "title", "source", "due", "status"] as const;

export function TaskTable({ items, now: nowIso }: { items: TaskItem[]; now: string }) {
  const router = useRouter();
  const tr = useTranslations("team.tasks");
  const tt = useTranslations("table");
  const f = useFmt();
  const text = useTaskText();
  const col = (k: (typeof COLUMNS)[number] | "actions") => tr(`col.${k}`);
  const now = new Date(nowIso);
  const [search, setSearch] = useState<ParsedSearch | null>(null);
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(1);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const show = (c: (typeof COLUMNS)[number]) => !hidden.has(col(c));

  const filtered = search?.active ? items.filter((t) => rowMatches(`${text.action(t.action)} ${text.title(t.title)} ${text.subtitle(t.subtitle)} ${reference(t)}`, search).ok) : items;
  const pageCount = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * size, current * size);
  const from = filtered.length ? (current - 1) * size + 1 : 0;

  return (
    <>
      <TableToolbar
        exportName={tr("exportName")}
        columns={COLUMNS.map(col)}
        exportTable={{ table: "tasks", columnKeys: Object.fromEntries(COLUMNS.map((c) => [col(c), c])) }}
        onColumnsChange={setHidden}
        onSearch={(s) => {
          setSearch(s);
          setPage(1);
        }}
        pageSize={size}
        onPageSizeChange={(s) => {
          setSize(s);
          setPage(1);
        }}
      />
      <div data-table-scroll className="w-full overflow-x-auto">
        <div role="table" aria-label={tr("label")} className="min-w-[1128px]">
          <div role="row" className="w-full h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
            {show("task") && <div role="columnheader" className="w-[200px] shrink-0 h-full flex px-[12px] items-center text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{col("task")}</div>}
            {show("reference") && <div role="columnheader" className="w-[130px] shrink-0 h-full flex px-[12px] items-center text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{col("reference")}</div>}
            {show("title") && <div role="columnheader" className="flex-1 min-w-[200px] h-full flex px-[12px] items-center text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{col("title")}</div>}
            {show("source") && <div role="columnheader" className="w-[110px] shrink-0 h-full flex px-[12px] items-center text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{col("source")}</div>}
            {show("due") && <div role="columnheader" className="w-[160px] shrink-0 h-full flex px-[12px] items-center text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{col("due")}</div>}
            {show("status") && <div role="columnheader" className="w-[160px] shrink-0 h-full flex px-[12px] items-center text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{col("status")}</div>}
            <div role="columnheader" className="w-[110px] shrink-0 h-full flex px-[12px] items-center text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{col("actions")}</div>
          </div>
          {rows.length === 0 && <div className="px-[16px] py-[40px] text-center text-[13px] text-ink-2">{items.length ? tr("noMatch") : tr("empty")}</div>}
          {rows.map((t, i) => {
            const href = taskHref(t);
            const due = dueLabel(t, now, tr as Tr, f);
            const action = text.action(t.action);
            const st = STATE[t.state];
            const bg = t.state === "breached" ? "bg-[#FFF7F7]" : i % 2 ? "bg-[#FCFCFD]" : "bg-surface";
            return (
              <div key={t.key} role="row" onClick={() => router.push(href)} className={`w-full h-[64.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px] cursor-pointer hover:bg-canvas ${bg}`}>
                {show("task") && (
                  <div role="cell" className="w-[200px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                    <div className="text-[13px] leading-[17px] w-full text-ink font-medium">{action}</div>
                    <div className="truncate text-[11px] leading-[14px] w-full text-ink-2 font-normal">{t.kind === "card" ? t.subtitle.split(" · ").slice(1).join(" · ") : t.kind === "mou" ? text.subtitle(t.subtitle) : tr(`kind.${t.kind}`)}</div>
                  </div>
                )}
                {show("reference") && (
                  <div role="cell" className="w-[130px] shrink-0 h-full flex px-[12px] items-center">
                    <Link href={href} onClick={(e) => e.stopPropagation()} className="text-[13px] leading-[17px] text-primary font-semibold hover:underline">
                      {reference(t)}
                    </Link>
                  </div>
                )}
                {show("title") && (
                  <div role="cell" className="flex-1 min-w-[200px] h-full flex px-[12px] items-center">
                    <span className="line-clamp-2 text-[13px] leading-[18px] text-ink">{text.title(t.title)}</span>
                  </div>
                )}
                {show("source") && (
                  <div role="cell" className="w-[110px] shrink-0 h-full flex px-[12px] items-center text-[13px] text-ink">
                    {tr(`kind.${t.kind}`)}
                  </div>
                )}
                {show("due") && (
                  <div role="cell" className="w-[160px] shrink-0 h-full flex px-[12px] items-center">
                    <span className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${due.tone.pill}`}>
                      <span className={`size-[6px] shrink-0 rounded-[50%] ${due.tone.dot}`} />
                      <span className="text-[11px] font-semibold whitespace-nowrap">{due.text}</span>
                    </span>
                  </div>
                )}
                {show("status") && (
                  <div role="cell" className="w-[160px] shrink-0 h-full flex px-[12px] items-center">
                    <span className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${st.pill}`}>
                      <span className={`size-[6px] shrink-0 rounded-[50%] ${st.dot}`} />
                      <span className="text-[11px] font-semibold whitespace-nowrap">{tr(`state.${t.state}`)}</span>
                    </span>
                  </div>
                )}
                <div role="cell" className="w-[110px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                  <Link href={href} title={tr("view")} aria-label={tr("view")} onClick={(e) => e.stopPropagation()} className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] hover:brightness-95">
                    <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                  </Link>
                  <Link href={t.kind === "ticket" ? `${href}#aksi` : href} title={action} aria-label={action} onClick={(e) => e.stopPropagation()} className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] hover:brightness-95">
                    <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <TablePagination summary={tt("summary", { from, to: Math.min(current * size, filtered.length), total: filtered.length })} pageCount={pageCount} page={current} onPageChange={setPage} />
    </>
  );
}
