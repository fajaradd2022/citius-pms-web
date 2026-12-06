import Link from "next/link";
import { DownloadIcon, InfoIcon, PlusIcon, UploadIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { CustomerTicketTable } from "@/components/tickets/CustomerTicketTable";
import type { TicketListItem, TicketView } from "@/server/services/ticket-query";
import { fmtTime } from "@/lib/labels";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * C-D03 · Daftar Tiket (Tabel Standar)
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node m5w6Y), 1680x1006 px.
 * Data: `listTickets` (PRD §7.7 kolom customer 1–9 & 11–14, §12.6 standar tabel).
 */
export type CD03Props = {
  rows: TicketListItem[];
  total: number;
  page: number;
  size: number;
  pageCount: number;
  notFound: string[];
  view: TicketView;
  counts: { active: number; action: number; closed: number; cancelled: number; all: number };
  canCreate: boolean;
  canImport: boolean;
  canExport: boolean;
  orgName: string;
};

const CHIPS: { view: TicketView; key: keyof CD03Props["counts"] }[] = [
  { view: "active", key: "active" },
  { view: "action", key: "action" },
  { view: "closed", key: "closed" },
  { view: "cancelled", key: "cancelled" },
  { view: "all", key: "all" },
];

export default function CD03DaftarTiketTabelStandar(p: CD03Props) {
  const t = useTranslations("CD03");
  const tt = useTranslations("table");
  const from = p.total === 0 ? 0 : (p.page - 1) * p.size + 1;
  const to = Math.min(p.page * p.size, p.total);
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle", { org: p.orgName })} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[24px] items-start">
        <nav aria-label={t("filterLabel")} className="w-full h-fit shrink-0 flex gap-[8px] items-center overflow-x-auto no-scrollbar max-w-full min-w-0 flex-wrap">
          {CHIPS.map((c) => {
            const on = c.view === p.view;
            return (
              <Link
                key={c.view}
                href={c.view === "active" ? "/c-d03" : `/c-d03?view=${c.view}`}
                aria-current={on ? "page" : undefined}
                className={`w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center outline outline-offset-[-0.5px] rounded-full ${on ? "bg-ink outline-transparent" : "bg-surface outline-line hover:bg-canvas"}`}
              >
                <span className={`text-[13px] font-semibold whitespace-nowrap ${on ? "text-white" : "text-ink"}`}>{t(`chips.${c.key}`)}</span>
                <span className={`text-[12px] font-normal whitespace-nowrap ${on ? "text-line-strong" : c.key === "action" && p.counts.action > 0 ? "font-bold text-primary" : "text-ink-3"}`}>{p.counts[c.key]}</span>
              </Link>
            );
          })}
          <div className="flex-1 h-[1px] flex items-start" />
          {p.canImport && (
            <>
              <a href="/api/import" download className={buttonClass("ghost", "sm", "hover:bg-surface")}>
                <DownloadIcon className="size-[14px] shrink-0" />
                {t("downloadTemplate")}
              </a>
              <Button href="/c-d10" variant="secondary" icon={UploadIcon}>
                {t("import")}
              </Button>
            </>
          )}
          {p.canCreate && (
            <Button href="/c-d02" icon={PlusIcon}>
              {t("create")}
            </Button>
          )}
        </nav>
        <Card as="div" padded={false} className="h-fit shrink-0">
          <CustomerTicketTable rows={p.rows} total={p.total} notFound={p.notFound} canExport={p.canExport} updatedAt={fmtTime(new Date())} />
          <TablePagination urlState summary={tt("summary", { from, to, total: p.total })} pageCount={p.pageCount} />
        </Card>
        <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center max-w-full">
          <InfoIcon className="size-[14px] shrink-0 text-ink-3" />
          <div className="text-[12px] text-ink-2 font-normal">{t("optionalInfo")}</div>
        </div>
      </div>
    </>
  );
}
