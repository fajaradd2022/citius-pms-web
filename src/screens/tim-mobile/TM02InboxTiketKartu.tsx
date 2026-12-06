import Link from "next/link";
import { useTranslations } from "next-intl";
import { EllipsisVerticalIcon, InboxIcon, PaperclipIcon } from "lucide-react";
import { TimTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { TicketStatusBadge } from "@/components/TicketStatusBadge";
import { Button } from "@/components/ui/button";
import { InboxSearch, InboxSortButton } from "@/components/team-mobile/InboxControls";
import { ClassChip, PriorityChip, SlaChip, teamTicketHref } from "@/components/team-mobile/TicketBits";
import { useTeamText } from "@/components/team-mobile/useTeamText";
import type { countTicketViews, listTickets, TicketView } from "@/server/services/ticket-query";

/**
 * T-M02 · Inbox Tiket (kartu)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node qsP5t), 390x777 px.
 * Data: `listTickets` (baris tim membawa prioritas, badge SLA, Status Respon) + `countTicketViews` untuk chip.
 * Pencarian `?q=` (min. 3 karakter, multi-nomor dipisah `;`), chip `?view=`, urutan `?sort=`.
 */
type Data = Awaited<ReturnType<typeof listTickets>>;
type Counts = Awaited<ReturnType<typeof countTicketViews>>;

/** Chip tampilan; label di katalog `TM02.chips.<view>`. */
const CHIPS: { view: TicketView; count?: keyof Counts }[] = [
  { view: "action", count: "action" },
  { view: "active", count: "active" },
  { view: "mine", count: "mine" },
  { view: "closed" },
  { view: "all" },
];

export default function TM02InboxTiketKartu({ rows, total, size, notFound, searched, counts, view, q, sort }: Data & { counts: Counts; view: TicketView; q: string; sort?: string }) {
  const tr = useTranslations("TM02");
  const tt = useTeamText();
  const href = (params: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const all = { view, q: q || undefined, sort, ...params };
    for (const [k, v] of Object.entries(all)) if (v !== undefined && v !== "") p.set(k, String(v));
    if (sort) p.set("dir", sort === "priority" ? "asc" : "desc");
    return `/t-m02?${p}`;
  };
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">{tr("title")}</div>
        </div>
        {/* Header Btn funnel */}
        <InboxSortButton sort={sort} />
        {/* Header Btn more */}
        <Link href="/t-m08" aria-label={tr("more")} className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Field  */}
        <InboxSearch initial={q} />
        {/* Filter Chips */}
        <nav aria-label={tr("filter")} className="-mx-[16px] w-[calc(100%+32px)] h-fit shrink-0 flex gap-[8px] px-[16px] items-start overflow-x-auto no-scrollbar">
          {CHIPS.map((c) => {
            const on = c.view === view;
            const n = c.count ? counts[c.count] : null;
            return (
              <Link
                key={c.view}
                href={href({ view: c.view })}
                replace
                scroll={false}
                aria-pressed={on}
                className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group"
              >
                <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">
                  {tr(`chips.${c.view}`)}
                  {n != null ? ` · ${n}` : ""}
                </div>
              </Link>
            );
          })}
        </nav>
        {searched && (
          <div className="w-full text-[12px] text-ink-2">
            {tr("found", { count: total })}
            {notFound.length > 0 && <span className="text-primary"> · {tr("notFound", { tokens: notFound.join(", ") })}</span>}
          </div>
        )}
        {rows.map((t) => (
          <Link key={t.id} href={teamTicketHref(t.number, t.status)} className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="w-full h-fit shrink-0 flex gap-[6px] items-center min-w-0">
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t.number}</div>
              <ClassChip classification={t.classification} />
              <div className="min-w-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="text-[11px] text-ink-soft font-semibold truncate">{t.module}</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              {t.attachments > 0 && <PaperclipIcon className="size-[14px] shrink-0 text-ink-3" aria-label={tr("attachments", { count: t.attachments })} />}
            </div>
            <div className="text-[14px] leading-[21px] w-full text-ink font-semibold line-clamp-2">{t.title}</div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center min-w-0">
              <TicketStatusBadge status={t.status} audience="team" />
              <PriorityChip priority={t.team?.priority} />
              {t.team?.sla && t.team.sla.state !== "ok" && <SlaChip sla={t.team.sla} />}
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[11px] text-ink-3 font-normal truncate min-w-0">
                {t.reporterName.split(/\s+/)[0]} · {tt.age(t.reportedAt)}
              </div>
            </div>
          </Link>
        ))}
        {rows.length === 0 && (
          <div className="w-full flex flex-col items-center gap-[8px] py-[40px] text-center">
            <InboxIcon className="size-[28px] text-ink-3" />
            <div className="text-[14px] font-semibold text-ink">{searched ? tr("emptySearchTitle") : tr("emptyTitle")}</div>
            <div className="text-[12px] text-ink-2">{searched ? tr("emptySearchBody") : tr("emptyBody")}</div>
          </div>
        )}
        {rows.length < total && (
          <Button variant="secondary" href={href({ size: Math.min(size + 20, 100) })} replace scroll={false} className="w-full h-[44px] text-[13px]">
            {size >= 100 ? tr("capped", { shown: rows.length, total }) : tr("loadMore", { count: total - rows.length })}
          </Button>
        )}
      </div>
      <TimTabBar active="Tiket" />
    </div>
  );
}
