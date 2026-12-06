"use client";

import { createContext, useContext, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CircleCheckIcon, Clock3Icon, DownloadIcon, FilePenLineIcon, SearchIcon, SearchXIcon, XIcon } from "lucide-react";
import type { MOU_STATUS_LABEL } from "@/lib/labels";
import { buttonClass } from "@/components/ui/button";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";

export type MouRow = {
  id: number;
  number: string;
  status: keyof typeof MOU_STATUS_LABEL;
  totalMandays: string | number | null;
  itemCount: number;
  tickets: string[];
  signDueAt: string | null;
  signedAt: string | null;
  createdAt: string;
  canSign: boolean;
  approver: { name: string; at: string } | null;
};

type Filter = "sign" | "signed" | "all";

const TONE: Partial<Record<MouRow["status"], { pill: string; dot: string }>> = {
  waiting_sign: { pill: "bg-warning-tint text-warning-dark", dot: "bg-warning-dark" },
  signed: { pill: "bg-success-tint text-success-dark", dot: "bg-success-dark" },
  waiting_credit: { pill: "bg-info-tint text-info-dark", dot: "bg-info-dark" },
  rejected: { pill: "bg-primary-tint text-danger-dark", dot: "bg-danger-dark" },
  dispute: { pill: "bg-purple-tint text-[#5B21B6]", dot: "bg-purple" },
};
const NEUTRAL = { pill: "bg-line-2 text-ink-soft", dot: "bg-ink-soft" };

/** Daftar MoU mobile (C-M14): chip Perlu TTD / Disetujui / Semua + cari nomor MoU / tiket (di perangkat). */
export function MouList({ rows }: { rows: MouRow[] }) {
  const t = useTranslations("customerMobile.mou");
  const f = useFmt();
  const L = useLabels();
  const { open: searchOpen, setOpen } = useContext(SearchCtx);
  const onCloseSearch = () => setOpen(false);
  const waiting = rows.filter((r) => r.status === "waiting_sign").length;
  const signed = rows.filter((r) => r.status === "signed").length;
  const [filter, setFilter] = useState<Filter>(waiting > 0 ? "sign" : "all");
  const [q, setQ] = useState("");
  const needle = q.trim().toUpperCase();
  const shown = rows
    .filter((r) => (filter === "sign" ? r.status === "waiting_sign" : filter === "signed" ? r.status === "signed" : true))
    .filter((r) => !needle || r.number.toUpperCase().includes(needle) || r.tickets.some((t) => t.toUpperCase().includes(needle)));
  const chips: { key: Filter; label: string }[] = [
    { key: "sign", label: t("chipSign", { count: waiting }) },
    { key: "signed", label: t("chipSigned", { count: signed }) },
    { key: "all", label: t("chipAll") },
  ];
  return (
    <>
      {searchOpen && (
        <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface rounded-[10px] outline-[2px] outline-primary outline-offset-[-1px]">
          <SearchIcon className="size-[16px] shrink-0 text-ink-3" />
          <input
            autoFocus
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            aria-label={t("closeSearch")}
            onClick={() => {
              setQ("");
              onCloseSearch();
            }}
          >
            <XIcon className="size-[16px] shrink-0 text-ink-3" />
          </button>
        </label>
      )}
      <div role="group" aria-label={t("filter")} className="w-fit max-w-full h-fit shrink-0 flex gap-[8px] items-start overflow-x-auto no-scrollbar">
        {chips.map((c) => (
          <button
            key={c.key}
            type="button"
            aria-pressed={filter === c.key}
            onClick={() => setFilter(c.key)}
            className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group"
          >
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">{c.label}</div>
          </button>
        ))}
      </div>
      {shown.map((m) => {
        const tone = TONE[m.status] ?? NEUTRAL;
        const waitingSign = m.status === "waiting_sign";
        const href = `/c-m08?no=${encodeURIComponent(m.number)}`;
        return (
          <div
            key={m.id}
            className={`w-full h-fit shrink-0 relative flex flex-col gap-[10px] p-[14px] items-start bg-surface rounded-[12px] ${waitingSign ? "outline-[1.5px] outline-warning outline-offset-[-0.75px]" : "outline outline-line outline-offset-[-0.5px]"}`}
          >
            <Link href={href} aria-label={t("cardLabel", { number: m.number })} className="absolute inset-0 z-0 rounded-[12px]" />
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center pointer-events-none">
              <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">{m.number}</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className={`w-fit min-w-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${tone.pill}`}>
                <div className={`size-[6px] shrink-0 rounded-[50%] ${tone.dot}`} />
                <div className="text-[11px] font-semibold truncate">{waitingSign && m.canSign ? t("needsSign") : L.mouStatus(m.status)}</div>
              </div>
            </div>
            <div className="text-[15px] leading-[20px] w-full text-ink font-bold pointer-events-none">
              {t("summary", { count: m.itemCount, mandays: f.mandays(m.totalMandays).replace(" md", "") })}
            </div>
            {m.tickets.length > 0 && <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal pointer-events-none break-words">{m.tickets.join(" · ")}</div>}
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              {waitingSign ? (
                <>
                  <Clock3Icon className="size-[13px] shrink-0 text-warning-dark" />
                  <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">{m.signDueAt ? t("due", { date: f.date(m.signDueAt) }) : t("waiting")}</div>
                </>
              ) : m.status === "signed" ? (
                <>
                  <CircleCheckIcon className="size-[13px] shrink-0 text-ink-3" />
                  <div className="text-[12px] text-ink-3 font-normal min-w-0 truncate">
                    {m.approver ? t("approvedBy", { name: m.approver.name.split(" ")[0], date: f.date(m.approver.at) }) : t("approved", { date: f.date(m.signedAt) })}
                  </div>
                </>
              ) : (
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{t("created", { date: f.date(m.createdAt) })}</div>
              )}
              <div className="flex-1 h-[1px] flex items-start" />
              {waitingSign ? (
                <div className={buttonClass("primary", "sm", "pointer-events-none")}>{m.canSign ? t("review") : t("view")}</div>
              ) : m.status === "signed" ? (
                <a
                  href={`/api/mous/${encodeURIComponent(m.number)}/pdf`}
                  className={buttonClass("secondary", "sm", "relative z-[1] gap-[6px]")}
                >
                  <DownloadIcon className="size-[14px] shrink-0 text-ink" />
                  PDF
                </a>
              ) : null}
            </div>
          </div>
        );
      })}
      {shown.length === 0 && (
        <div className="w-full flex flex-col gap-[8px] py-[28px] px-[20px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] text-center">
          <div className="size-[52px] flex justify-center items-center bg-line-2 rounded-full">
            {needle ? <SearchXIcon className="size-[24px] text-ink-3" /> : <FilePenLineIcon className="size-[24px] text-ink-3" />}
          </div>
          <div className="text-[15px] font-bold text-ink">{needle ? t("notFound") : filter === "sign" ? t("noneWaiting") : t("empty")}</div>
        </div>
      )}
    </>
  );
}

const SearchCtx = createContext<{ open: boolean; setOpen: (v: boolean) => void }>({ open: false, setOpen: () => {} });

/** Status pencarian dibagi tombol cari di header dan daftar MoU. */
export function MouSearchProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return <SearchCtx.Provider value={{ open, setOpen }}>{children}</SearchCtx.Provider>;
}

export function MouSearchButton() {
  const t = useTranslations("customerMobile.mou");
  const { open, setOpen } = useContext(SearchCtx);
  return (
    <button type="button" aria-label={t("search")} aria-pressed={open} onClick={() => setOpen(!open)} className="size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative text-left aria-pressed:outline-primary">
      <SearchIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
    </button>
  );
}
