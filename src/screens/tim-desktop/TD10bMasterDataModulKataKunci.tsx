import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/labels";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TablePagination } from "@/components/data-table/TablePagination";
import { MasterDataTabs } from "@/components/admin/AdminTabs";
import { ModuleTable, type ModuleRow } from "@/components/admin/ModuleTable";
import type { Settings } from "@/lib/settings-schema";

/**
 * T-D10b · Master Data – Modul & Kata Kunci
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node L4oBk), 1440x960 px.
 * Data: `listModules(v)` (modul + jumlah tiket); kata kunci jenis permintaan dari `settings.ticket` (PRD §8.2).
 */
export type TD10bProps = {
  rows: ModuleRow[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  /** null bila tidak punya izin Lihat Pengaturan. */
  typeKeywords: Settings["ticket"]["typeKeywords"] | null;
};

const TYPE_ROWS = [
  { key: "BUG", chip: "bg-primary-tint", text: "text-danger-dark" },
  { key: "CR", chip: "bg-info-tint", text: "text-info-dark" },
  { key: "QUESTION", chip: "bg-[#CCFBF1]", text: "text-[#115E59]" },
] as const;

export default function TD10bMasterDataModulKataKunci(p: TD10bProps) {
  const t = useTranslations("TD10b");
  const L = useLabels();
  const active = p.rows.filter((r) => r.isActive).length;
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start max-w-full">
        <MasterDataTabs active="modul" />
        <Card as="div" padded={false} className="h-fit shrink-0">
          <ModuleTable rows={p.rows} canCreate={p.canCreate} canUpdate={p.canUpdate} canDelete={p.canDelete} />
          <TablePagination summary={t("summary", { count: p.rows.length, active })} pageCount={1} />
        </Card>
        {p.typeKeywords && (
          <Card as="div" className="h-fit shrink-0 gap-[12px] max-w-full">
            <div className="w-full flex items-center gap-[12px]">
              <div className="flex-1 text-[15px] text-ink font-bold">{t("typeKeywords")}</div>
              <Link href="/t-d11e" className="flex items-center gap-[6px] text-[13px] font-semibold text-primary hover:underline">
                {t("editInSettings")} <ArrowRightIcon className="size-[14px]" />
              </Link>
            </div>
            {TYPE_ROWS.map((ty) => (
              <div key={ty.key} className="w-full h-fit shrink-0 flex gap-[8px] items-start max-lg:flex-col">
                <div className="text-[13px] w-[280px] shrink-0 text-ink font-semibold">{`${L.requestType(ty.key)} → ${L.classification(ty.key)}`}</div>
                <div className="flex flex-wrap gap-[6px]">
                  {p.typeKeywords![ty.key].map((k) => (
                    <Badge key={k} size="sm" className={`${ty.chip} ${ty.text}`}>
                      {k}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </>
  );
}
