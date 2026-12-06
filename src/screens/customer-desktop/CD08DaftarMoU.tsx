import Link from "next/link";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { MouListTable } from "@/components/customer/MouListTable";
import type { MouListRow } from "@/components/customer/MouStatus";
import { Card } from "@/components/ui/card";

/**
 * C-D08 · Daftar MoU
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node PXKsS), 1440x582 px.
 * Data: `listMous` (menunggu tanda tangan paling atas, `canSign`) - filter/pencarian/urut/halaman di URL (PRD §12.6).
 */
export type MouFilter = "waiting" | "signed" | "rejected" | "expired" | "all";

export type CD08Props = {
  rows: MouListRow[];
  total: number;
  page: number;
  size: number;
  pageCount: number;
  notFound: string[];
  filter: MouFilter;
  counts: Record<MouFilter, number>;
  canExport: boolean;
};

const CHIPS: MouFilter[] = ["waiting", "signed", "rejected", "expired", "all"];

export default function CD08DaftarMoU(p: CD08Props) {
  const t = useTranslations("CD08");
  const tt = useTranslations("table");
  const from = p.total === 0 ? 0 : (p.page - 1) * p.size + 1;
  const to = Math.min(p.page * p.size, p.total);
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
        <nav aria-label={t("filterLabel")} className="w-fit h-fit shrink-0 flex gap-[8px] items-start overflow-x-auto no-scrollbar max-w-full min-w-0">
          {CHIPS.map((key) => {
            const on = key === p.filter;
            return (
              <Link
                key={key}
                href={key === "all" ? "/c-d08" : `/c-d08?status=${key}`}
                aria-current={on ? "page" : undefined}
                className={`w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center outline outline-offset-[-0.5px] rounded-full text-left ${on ? "bg-primary-tint outline-primary" : "bg-surface outline-line hover:bg-canvas"}`}
              >
                <div className={`text-[13px] font-medium whitespace-nowrap ${on ? "text-primary-hover" : "text-ink"}`}>
                  {t(`chips.${key}`)} · {p.counts[key]}
                </div>
              </Link>
            );
          })}
        </nav>
        <Card as="div" padded={false} className="h-fit shrink-0">
          <MouListTable rows={p.rows} total={p.total} notFound={p.notFound} canExport={p.canExport} />
          <TablePagination urlState summary={tt("summary", { from, to, total: p.total })} pageCount={p.pageCount} />
        </Card>
      </div>
    </>
  );
}
