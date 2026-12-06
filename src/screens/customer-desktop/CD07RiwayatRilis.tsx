import Link from "next/link";
import { ChevronRightIcon, DownloadIcon, RocketIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { useTranslations } from "next-intl";
import { releaseName, useCustomerFmt, type CustomerFmt } from "@/components/customer/format";
import { useLabels } from "@/i18n/labels";
import type { getRelease, listReleases } from "@/server/services/release";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * C-D07 · Riwayat Rilis
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node fDXoR), 1440x787 px.
 * Data: `listReleases` (customer: hanya yang dipublish) + `getRelease` untuk rilis terpilih (`?v=`). PDF: `/api/releases/<versi>/pdf`.
 */
type ReleaseRow = Awaited<ReturnType<typeof listReleases>>[number];
type ReleaseDetail = Awaited<ReturnType<typeof getRelease>>;

type Tr = (key: string, values?: Record<string, string | number>) => string;

function rowSummary(r: ReleaseRow, t: Tr, f: CustomerFmt) {
  const parts = [f.longDate(r.publishedAt ?? r.releaseDate), t("row.tickets", { count: r.ticketCount })];
  if (r.crCount) parts.push(t("row.cr", { count: r.crCount }));
  if (r.bugCount) parts.push(t("row.bug", { count: r.bugCount }));
  return parts.join(" · ");
}

export default function CD07RiwayatRilis({ releases, selected, publisher }: { releases: ReleaseRow[]; selected: ReleaseDetail | null; publisher: string | null }) {
  const t = useTranslations("CD07");
  const L = useLabels();
  const f = useCustomerFmt();
  const items = selected?.items ?? [];
  const crs = items.filter((i) => i.classification === "CR");
  const bugs = items.filter((i) => i.classification === "BUG");
  const consumed = crs.reduce((s, i) => s + (i.mandays ?? 0), 0);
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
        {releases.length === 0 ? (
          <div className="w-full rounded-[12px] bg-surface p-[40px] text-center text-[14px] text-ink-2 outline outline-offset-[-0.5px] outline-line">{t("empty")}</div>
        ) : (
          <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
            <nav aria-label={t("listLabel")} className="w-full max-w-[400px] shrink-0 h-fit flex flex-col gap-[10px] items-start max-xl:w-full">
              {releases.map((r) => {
                const on = r.version === selected?.version;
                return (
                  <Link
                    key={r.id}
                    href={`/c-d07?v=${encodeURIComponent(r.version)}`}
                    scroll={false}
                    aria-current={on ? "page" : undefined}
                    className={`w-full h-fit shrink-0 flex gap-[14px] p-[16px] items-center rounded-[12px] max-w-full ${on ? "bg-surface outline-[1.5px] outline-primary outline-offset-[-0.75px]" : "outline outline-line outline-offset-[-0.5px] hover:bg-surface"}`}
                  >
                    <div className={`size-[40px] shrink-0 flex justify-center items-center rounded-[10px] ${on ? "bg-primary-tint" : "bg-line-2"}`}>
                      <RocketIcon className={`size-[18px] shrink-0 ${on ? "text-primary" : "text-ink-2"}`} />
                    </div>
                    <div className="flex-1 h-fit flex flex-col gap-[3px] items-start min-w-0">
                      <div className="text-[15px] text-ink font-bold whitespace-nowrap">{releaseName(r.version)}</div>
                      <div className="text-[12px] text-ink-2 font-normal">{rowSummary(r, t as Tr, f)}</div>
                    </div>
                    <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                  </Link>
                );
              })}
            </nav>
            {selected && (
              <Card as="div" className="flex-1 h-fit gap-[18px] p-[24px] max-xl:w-full min-w-0">
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <Badge tone="green" dot>
                      {L.releaseStatus(selected.status)}
                    </Badge>
                    <div className="text-[24px] text-ink font-bold whitespace-nowrap">{releaseName(selected.version)}</div>
                    <div className="text-[13px] text-ink-2 font-normal">
                      {selected.publishedAt ? t("publishedAt", { date: f.dateTime(selected.publishedAt) }) : selected.releaseDate ? t("releaseDate", { date: f.longDate(selected.releaseDate) }) : ""}
                      {publisher ? ` ${t("by", { name: publisher })}` : ""}
                    </div>
                  </div>
                  <a
                    href={`/api/releases/${encodeURIComponent(selected.version)}/pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonClass("primary", "md")}
                  >
                    <DownloadIcon className="size-[16px] shrink-0" />
                    {t("download")}
                  </a>
                </div>
                {selected.summary && <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal whitespace-pre-wrap">{selected.summary}</div>}
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start flex-wrap">
                  <div className="flex-1 h-fit flex flex-col gap-[4px] p-[14px] items-start bg-canvas rounded-[10px]">
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("stat.tickets")}</div>
                    <div className="text-[20px] text-ink font-bold whitespace-nowrap">{items.length}</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] p-[14px] items-start bg-canvas rounded-[10px]">
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">CR</div>
                    <div className="text-[20px] text-ink font-bold whitespace-nowrap">{crs.length}</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] p-[14px] items-start bg-canvas rounded-[10px]">
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("stat.bugfix")}</div>
                    <div className="text-[20px] text-ink font-bold whitespace-nowrap">{bugs.length}</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] p-[14px] items-start bg-canvas rounded-[10px]">
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("stat.consumed")}</div>
                    <div className="text-[20px] text-ink font-bold whitespace-nowrap">{f.mandays(consumed)}</div>
                  </div>
                </div>
                <Card as="div" padded={false} className="h-fit shrink-0">
                  <div data-table-scroll className="w-full overflow-x-auto">
                    <div className="w-full min-w-[664px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
                      <div className="w-[112px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                        <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.ticket")}</div>
                      </div>
                      <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                        <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.title")}</div>
                      </div>
                      <div className="w-[80px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                        <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.type")}</div>
                      </div>
                      <div className="w-[60px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                        <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MD</div>
                      </div>
                      <div className="w-[180px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                        <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.note")}</div>
                      </div>
                    </div>
                    {items.length === 0 && <div className="px-[16px] py-[28px] text-center text-[13px] text-ink-2">{t("noItems")}</div>}
                    {items.map((i, idx) => {
                      const cr = i.classification === "CR";
                      return (
                        <div key={i.id} className={`w-full min-w-[664px] min-h-[64.5px] shrink-0 flex items-stretch border-b border-line-2 -mb-[0.5px] ${idx % 2 ? "bg-[#FCFCFD]" : "bg-surface"}`}>
                          <div className="w-[112px] shrink-0 flex gap-[6px] px-[12px] items-center">
                            <Link href={`/c-d04?no=${encodeURIComponent(i.number)}`} className="text-[13px] leading-[18px] flex-1 text-primary font-semibold hover:underline">
                              {i.number}
                            </Link>
                          </div>
                          <div className="flex-1 flex flex-col gap-[2px] px-[12px] py-[8px] justify-center items-start min-w-0">
                            <div className="text-[13px] leading-[17px] w-full text-ink font-medium">{i.title}</div>
                            <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">{[i.module, i.mouNumber].filter(Boolean).join(" · ")}</div>
                          </div>
                          <div className="w-[80px] shrink-0 flex gap-[6px] px-[12px] items-center">
                            <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${cr ? "bg-info-tint" : "bg-primary-tint"}`}>
                              <div className={`size-[6px] shrink-0 rounded-[50%] ${cr ? "bg-info-dark" : "bg-danger-dark"}`} />
                              <div className={`text-[11px] font-semibold whitespace-nowrap ${cr ? "text-info-dark" : "text-danger-dark"}`}>{L.classification(i.classification)}</div>
                            </div>
                          </div>
                          <div className="w-[60px] shrink-0 flex gap-[6px] px-[12px] items-center">
                            <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{cr && i.mandays != null ? f.mandays(i.mandays) : "—"}</div>
                          </div>
                          <div className="w-[180px] shrink-0 flex gap-[6px] px-[12px] py-[8px] items-center">
                            <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{i.changeNote || "—"}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              </Card>
            )}
          </div>
        )}
      </div>
    </>
  );
}
