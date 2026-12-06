import Link from "next/link";
import { useTranslations } from "next-intl";
import { SearchXIcon, TicketIcon, UploadIcon, XIcon } from "lucide-react";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MoreMenuButton } from "@/components/customer-mobile/header";
import { EmptyState, TicketCard } from "@/components/customer-mobile/cards";
import { PullToRefresh, TicketSearch } from "@/components/customer-mobile/ticket-list";
import { parseSearch, type TicketListItem, type TicketView } from "@/server/services/ticket-query";

/**
 * C-M06 · Daftar Tiket (kartu)
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node CCVeT), 390x709 px.
 * Data: `listTickets` + `countTicketViews` - chip `?view=`, pencarian `?q=` (multi `;`), "Muat lebih" (`?size=`).
 */
export type CM06Props = {
  rows: TicketListItem[];
  total: number;
  page: number;
  size: number;
  pageCount: number;
  notFound: string[];
  view: TicketView;
  q: string;
  counts: { active: number; action: number; closed: number; cancelled: number; all: number };
  canImport: boolean;
};

const CHIPS: { view: TicketView; key: keyof CM06Props["counts"] }[] = [
  { view: "active", key: "active" },
  { view: "action", key: "action" },
  { view: "closed", key: "closed" },
  { view: "cancelled", key: "cancelled" },
  { view: "all", key: "all" },
];

function href(p: { view?: TicketView; q?: string; size?: number; page?: number }) {
  const s = new URLSearchParams();
  if (p.view && p.view !== "active") s.set("view", p.view);
  if (p.q) s.set("q", p.q);
  if (p.size && p.size !== 10) s.set("size", String(p.size));
  if (p.page && p.page > 1) s.set("page", String(p.page));
  return `/c-m06${s.size ? `?${s}` : ""}`;
}

export default function CM06DaftarTiketKartu(p: CM06Props) {
  const t = useTranslations("CM06");
  const tt = useTranslations("table");
  const search = parseSearch(p.q);
  const multi = search.multi && search.tokens.length > 0;
  const missing = new Set(p.notFound);
  const shown = (p.page - 1) * p.size + p.rows.length;
  const more = shown < p.total;
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <h1 className="text-[24px] text-ink font-bold whitespace-nowrap">{t("title")}</h1>
        </div>
        {p.canImport && (
          <Button href="/c-m18" variant="secondary" size="sm" pill className="h-[40px] gap-[6px] px-[14px]">
            <UploadIcon className="size-[16px] shrink-0 text-ink" />
            {t("import")}
          </Button>
        )}
        <MoreMenuButton />
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start relative z-2">
        <TicketSearch key={p.q} initial={p.q} />
        {/* Multi Search Info */}
        {multi && (
          <Card as="div" className="h-fit shrink-0 gap-[8px] p-[12px]">
            <div className="text-[12px] leading-[18px] w-full text-ink font-semibold">
              {tt("searchingMulti", { count: search.tokens.length })} · {tt("found", { count: search.tokens.length - p.notFound.length })}
              {p.notFound.length > 0 && ` · ${tt("notFound", { tokens: p.notFound.join(", ") })}`}
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[6px] items-start flex-wrap">
              {search.tokens.map((tk) => {
                const rest = search.tokens.filter((x) => x !== tk);
                const bad = missing.has(tk);
                return (
                  <Link
                    key={tk}
                    href={href({ view: p.view, q: rest.length ? `${rest.join("; ")}${rest.length === 1 ? ";" : ""}` : "" })}
                    aria-label={t("removeToken", { token: tk })}
                    className={`w-fit shrink-0 h-fit flex gap-[4px] pt-[3px] pr-[6px] pb-[3px] pl-[10px] items-center rounded-full ${bad ? "bg-primary-tint" : "bg-success-tint"}`}
                  >
                    <div className={`text-[11px] font-semibold whitespace-nowrap ${bad ? "text-danger-dark" : "text-success-dark"}`}>{tk}</div>
                    <XIcon className={`size-[12px] shrink-0 ${bad ? "text-danger-dark" : "text-success-dark"}`} />
                  </Link>
                );
              })}
            </div>
            <Link href={href({ view: p.view })} className="text-[12px] text-primary font-semibold whitespace-nowrap">
              {tt("clearAll")}
            </Link>
          </Card>
        )}
        {/* Filter Chips */}
        <nav aria-label={t("filterLabel")} className="w-[calc(100%+32px)] -mx-[16px] px-[16px] h-fit shrink-0 flex gap-[8px] items-start overflow-x-auto no-scrollbar">
          {CHIPS.map((c) => {
            const on = c.view === p.view;
            return (
              <Link
                key={c.view}
                href={href({ view: c.view, q: p.q })}
                aria-current={on ? "page" : undefined}
                className={`w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center outline outline-offset-[-0.5px] rounded-full ${on ? "bg-primary-tint outline-primary" : "bg-surface outline-line"}`}
              >
                <div className={`text-[13px] font-medium whitespace-nowrap ${on ? "text-primary-hover" : "text-ink"}`}>
                  {t(`chips.${c.key}`)}
                  <span className={c.key === "action" && p.counts.action > 0 && !on ? "font-bold text-primary" : ""}> · {p.counts[c.key]}</span>
                </div>
              </Link>
            );
          })}
        </nav>
        {p.rows.map((t) => (
          <TicketCard key={t.id} t={t} href={`/c-m07?no=${encodeURIComponent(t.number)}`} date={t.reportedAt} menu />
        ))}
        {p.rows.length === 0 &&
          (p.q ? (
            <EmptyState icon={SearchXIcon} title={t("notFoundTitle")} body={t("notFoundBody")} />
          ) : (
            <EmptyState icon={TicketIcon} title={t("emptyTitle")} body={p.view === "action" ? t("emptyAction") : t("emptyBody")} />
          ))}
        {p.rows.length > 0 && (
          <div className="w-full flex flex-col gap-[8px] items-center">
            <div className="text-[11px] text-ink-3">
              {t("summary", { from: (p.page - 1) * p.size + 1, to: shown, total: p.total })}
            </div>
            {more &&
              (p.size < 100 ? (
                <Button scroll={false} href={href({ view: p.view, q: p.q, size: Math.min(100, p.size + 10), page: p.page })} variant="secondary" size="sm" className="w-full h-[42px]">
                  {t("loadMore")}
                </Button>
              ) : (
                <Button href={href({ view: p.view, q: p.q, size: p.size, page: p.page + 1 })} variant="secondary" size="sm" className="w-full h-[42px]">
                  {tt("nextPage")}
                </Button>
              ))}
            {p.page > 1 && (
              <Link href={href({ view: p.view, q: p.q, size: p.size, page: p.page - 1 })} className="text-[12px] font-semibold text-primary">
                {tt("prevPage")}
              </Link>
            )}
          </div>
        )}
        <PullToRefresh />
      </div>
      <CustomerTabBar active="Tiket" />
    </div>
  );
}
