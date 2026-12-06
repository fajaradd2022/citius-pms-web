import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeftIcon, ChevronDownIcon, DownloadIcon, RocketIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/customer-mobile/cards";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";

/**
 * C-M16 · Riwayat Rilis
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node n7kYxp), 390x844 px.
 * Data: `listReleases` (customer: hanya yang sudah dipublish) + `getRelease` untuk rilis terpilih (`?v=`, juga dari link WA `/rilis/<versi>`).
 */
export type ReleaseRow = { id: number; version: string; releaseDate: string | null; summary: string | null; publishedAt: string | null; ticketCount: number; mandays: number };
export type ReleaseItem = { id: number; number: string; title: string; module: string; classification: string | null; changeNote: string | null };

export default function CM16RiwayatRilis({ rows, selected, items }: { rows: ReleaseRow[]; selected: string | null; items: ReleaseItem[] }) {
  const t = useTranslations("CM16");
  const tc = useTranslations("common");
  const f = useFmt();
  const L = useLabels();
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton fallback="/c-m10" aria-label={tc("back")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <h1 className="text-[18px] text-ink font-bold whitespace-nowrap">{t("title")}</h1>
          <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">{t("subtitle")}</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {rows.map((r) => {
          const on = r.version === selected;
          const meta = [f.date(r.releaseDate ?? r.publishedAt), t("tickets", { count: r.ticketCount }), r.mandays > 0 ? f.mandays(r.mandays) : null].filter(Boolean).join(" · ");
          return (
            <div key={r.id} className={`w-full h-fit shrink-0 relative flex flex-col gap-[8px] p-[14px] items-start bg-surface outline-offset-[-0.5px] rounded-[12px] ${on ? "outline-[1.5px] outline-primary" : "outline outline-line"}`}>
              <Link
                href={on ? "/c-m16" : `/c-m16?v=${encodeURIComponent(r.version)}`}
                scroll={false}
                aria-expanded={on}
                aria-label={on ? t("hideDetail", { version: r.version }) : t("showDetail", { version: r.version })}
                className="absolute inset-0 z-0 rounded-[12px]"
              />
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center pointer-events-none">
                <RocketIcon className="size-[16px] shrink-0 text-primary" />
                <div className="text-[15px] text-ink font-bold min-w-0 truncate">{r.version}</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <Badge tone="green" size="sm" dot>
                  {t("released")}
                </Badge>
              </div>
              {r.summary && <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal pointer-events-none break-words">{r.summary}</div>}
              <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                <div className="text-[12px] text-ink-3 font-normal min-w-0 truncate pointer-events-none">{meta}</div>
                <ChevronDownIcon className={`size-[14px] shrink-0 text-ink-3 pointer-events-none transition-transform ${on ? "rotate-180" : ""}`} />
                <div className="flex-1 h-[1px] flex items-start" />
                <a
                  href={`/api/releases/${encodeURIComponent(r.version)}/pdf`}
                  className={buttonClass("secondary", "sm", "relative z-[1]")}
                >
                  <DownloadIcon className="size-[14px] shrink-0 text-ink" />
                  PDF
                </a>
              </div>
              {on && (
                <ul className="relative z-[1] w-full flex flex-col border-t border-line-2 pt-[4px]">
                  {items.map((i) => (
                    <li key={i.id}>
                      <Link href={`/c-m07?no=${encodeURIComponent(i.number)}`} className="w-full flex flex-col gap-[2px] py-[8px] hover:bg-canvas rounded-[8px]">
                        <div className="text-[11px] text-ink-2 font-bold">
                          {i.number} · {i.module} · {L.classification(i.classification)}
                        </div>
                        <div className="text-[13px] leading-[18px] text-ink font-medium break-words">{i.title}</div>
                        {i.changeNote && <div className="text-[12px] leading-[17px] text-ink-2 break-words">{i.changeNote}</div>}
                      </Link>
                    </li>
                  ))}
                  {items.length === 0 && <li className="py-[8px] text-[12px] text-ink-3">{t("noItems")}</li>}
                </ul>
              )}
            </div>
          );
        })}
        {rows.length === 0 && <EmptyState icon={RocketIcon} title={t("emptyTitle")} body={t("emptyBody")} />}
      </div>
    </div>
  );
}
