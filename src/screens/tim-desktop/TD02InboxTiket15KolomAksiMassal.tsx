import Link from "next/link";
import { InfoIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TablePagination } from "@/components/data-table/TablePagination";
import { InboxFilter } from "@/components/team/InboxFilter";
import { TeamTicketTable, type TeamTablePerms } from "@/components/team/TeamTicketTable";
import type { TicketListItem } from "@/server/services/ticket-query";
import type { InboxChip } from "@/server/services/team-extra";

/**
 * T-D02 · Inbox Tiket (15 kolom + aksi massal)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node kYPDf), 2720x939 px.
 * Data: `listInboxTickets` (= `listTickets` + chip tim) & `countInboxChips` - PRD §7.7 semua kolom tim, §12.6 standar tabel.
 */
export type TD02Props = {
  rows: TicketListItem[];
  total: number;
  page: number;
  size: number;
  pageCount: number;
  notFound: string[];
  chip: InboxChip;
  counts: Record<InboxChip, number>;
  modules: { id: number; name: string }[];
  canCreate: boolean;
  perms: TeamTablePerms;
};

const CHIPS: InboxChip[] = ["active", "pending", "L1", "L2", "L3", "sla", "waiting", "closed"];

export default function TD02InboxTiket15KolomAksiMassal(p: TD02Props) {
  const t = useTranslations("TD02");
  const tt = useTranslations("table");
  const from = p.total === 0 ? 0 : (p.page - 1) * p.size + 1;
  const to = Math.min(p.page * p.size, p.total);
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle", { count: p.counts.active })} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] p-[24px] items-start">
        <nav aria-label={t("filterLabel")} className="w-full h-fit shrink-0 flex gap-[8px] items-center max-w-full min-w-0 flex-wrap">
          {CHIPS.map((chip) => {
            const on = chip === p.chip;
            const hot = (chip === "pending" || chip === "sla") && p.counts[chip] > 0;
            return (
              <Link
                key={chip}
                href={chip === "active" ? "/t-d02" : `/t-d02?chip=${chip}`}
                aria-current={on ? "page" : undefined}
                className={`w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center outline outline-offset-[-0.5px] rounded-full ${on ? "bg-ink outline-transparent" : "bg-surface outline-line hover:bg-canvas"}`}
              >
                <span className={`text-[13px] font-semibold whitespace-nowrap ${on ? "text-white" : "text-ink"}`}>{t(`chips.${chip}`)}</span>
                <span className={`text-[12px] whitespace-nowrap ${on ? "text-line-strong" : hot ? "font-bold text-primary" : "font-normal text-ink-3"}`}>{p.counts[chip]}</span>
              </Link>
            );
          })}
          <div className="flex-1 h-[1px] flex items-start" />
          <InboxFilter modules={p.modules} />
          {p.canCreate && (
            <Button href="/c-d02" icon={PlusIcon}>
              {t("create")}
            </Button>
          )}
        </nav>
        <Card as="div" padded={false} className="h-fit shrink-0">
          <TeamTicketTable rows={p.rows} total={p.total} notFound={p.notFound} perms={p.perms} exportView={p.chip === "closed" ? "closed" : "active"} />
          <TablePagination urlState summary={tt("summary", { from, to, total: p.total })} pageCount={p.pageCount} />
        </Card>
        <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center max-w-full">
          <InfoIcon className="size-[14px] shrink-0 text-ink-3" />
          <div className="text-[12px] text-ink-2 font-normal">
            {t("optionalInfo")}
          </div>
        </div>
      </div>
    </>
  );
}
