import { useTranslations } from "next-intl";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, FileSpreadsheetIcon, HistoryIcon } from "lucide-react";
import { StatusBar } from "@/components/layout/StatusBar";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AuditFilter } from "@/components/sa/AuditFilter";
import { useAuditModule } from "@/components/sa/sa-labels";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { UrlSearch } from "@/components/sa/ui";

/**
 * SA-M16 · Audit Log (PRD §11.8) - hanya baca. Data `listAuditLogs` dengan filter di URL
 * (`q`, `module`, `action`, `from`, `to`, `page`); Export Excel `/api/export/audit?format=xlsx`.
 */
export type AuditEntry = {
  id: number;
  title: string;
  module: string;
  action: "create" | "update" | "delete" | "approve" | "login";
  time: string;
  before: string;
  after: string;
  actor: string;
  more: number;
};

const ACTION_CLS: Record<AuditEntry["action"], string> = {
  create: "bg-success-tint text-success-dark",
  update: "bg-info-tint text-info-dark",
  delete: "bg-primary-tint text-danger-dark",
  approve: "bg-purple-tint text-[#5B21B6]",
  login: "bg-line-2 text-ink-soft",
};

export default function SAM16AuditLog({
  rows,
  total,
  page,
  pageCount,
  modules,
  pageHref,
  exportHref,
  filtered,
}: {
  rows: AuditEntry[];
  total: number;
  page: number;
  pageCount: number;
  modules: string[];
  pageHref: (p: number) => string;
  exportHref: string | null;
  filtered: boolean;
}) {
  const t = useTranslations("SAM16");
  const L = useLabels();
  const f = useFmt();
  const moduleName = useAuditModule();
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader title={t("title")} subtitle={t("subtitle", { count: f.number(total) })} back="/sa-m00" actions={<AuditFilter modules={modules} />} />
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        <UrlSearch placeholder={t("search")} />
        {exportHref && (
          <a href={exportHref} className={buttonClass("secondary", "sm")}>
            <FileSpreadsheetIcon className="size-[14px] text-success-dark" /> {t("export")}
          </a>
        )}
        {rows.length === 0 ? (
          <div className="w-full flex flex-col items-center gap-[8px] py-[40px] text-center">
            <HistoryIcon className="size-[28px] text-ink-3" />
            <div className="text-[14px] font-semibold text-ink">{filtered ? t("noMatch") : t("empty")}</div>
          </div>
        ) : (
          <Card as="div" padded={false} className="h-fit shrink-0">
            {rows.map((r, i) => (
              <div key={r.id} className={`w-full h-fit shrink-0 flex flex-col gap-[4px] py-[12px] px-[14px] items-start ${i < rows.length - 1 ? "border-b border-line-2" : ""}`}>
                <div className="w-full h-fit shrink-0 flex items-center gap-[8px]">
                  <div className="text-[13px] text-ink font-semibold truncate min-w-0">{r.title}</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{r.time}</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center min-w-0">
                  <span className={`shrink-0 rounded-[4px] px-[5px] py-[1px] text-[10px] font-bold ${ACTION_CLS[r.action]}`}>{L.auditAction(r.action)}</span>
                  <div className="text-[12px] text-ink-3 font-normal truncate min-w-0 max-w-[40%]">{r.before}</div>
                  <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[12px] text-primary font-bold truncate min-w-0">{r.after}</div>
                </div>
                <div className="text-[11px] text-ink-2 font-normal truncate max-w-full">
                  {moduleName(r.module)} · {r.actor}
                  {r.more > 0 ? ` · ${t("more", { count: r.more })}` : ""}
                </div>
              </div>
            ))}
          </Card>
        )}
        {pageCount > 1 && (
          <div className="w-full flex items-center gap-[8px]">
            {page > 1 ? (
              <Button href={pageHref(page - 1)} variant="secondary" size="sm" className="gap-[4px] py-[8px]">
                <ChevronLeftIcon className="size-[14px]" /> {t("prev")}
              </Button>
            ) : (
              <span />
            )}
            <div className="flex-1 text-center text-[12px] text-ink-2">
              {t("page", { page, pageCount })}
            </div>
            {page < pageCount ? (
              <Button href={pageHref(page + 1)} variant="secondary" size="sm" className="gap-[4px] py-[8px]">
                {t("next")} <ChevronRightIcon className="size-[14px]" />
              </Button>
            ) : (
              <span />
            )}
          </div>
        )}
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
