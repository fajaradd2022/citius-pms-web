"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { EyeIcon, FileTextIcon, PaperclipIcon, PencilIcon, type LucideIcon } from "lucide-react";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { SortHeader } from "@/components/data-table/SortHeader";
import { TicketStatusBadge } from "@/components/TicketStatusBadge";
import { useFmt } from "@/i18n/format";
import { useLabels, type Labels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import { reporterCanEdit, TICKET_STATUS } from "@/lib/ticket-status";
import type { TicketListItem } from "@/server/services/ticket-query";

/**
 * Tabel tiket tampilan customer (PRD §7.7): kolom 1–9 & 11–14 - TANPA Status Respon & Analisis Developer.
 * Kolom opsional tersembunyi default; aksi hanya di kolom kanan yang menempel (PRD §12.6).
 */
type Column = {
  key: string;
  exportKey?: string;
  width: number;
  sort?: string;
  optional?: boolean;
  render: (t: TicketListItem) => React.ReactNode;
};

const STICKY_RIGHT = "sticky right-0 z-1 shadow-[-1px_0_0_var(--color-line)]";

function Clamp({ children, strong }: { children: string | null | undefined; strong?: boolean }) {
  const text = children || "—";
  return (
    <span title={text} className={`line-clamp-2 text-[12px] leading-[17px] ${strong ? "text-[13px] font-medium text-ink" : "text-ink-2"}`}>
      {text}
    </span>
  );
}

function ActionIcon({ icon: Icon, label, className, href }: { icon: LucideIcon; label: string; className: string; href: string }) {
  return (
    <Link href={href} title={label} aria-label={label} onClick={(e) => e.stopPropagation()} className={`flex size-[28px] shrink-0 items-center justify-center rounded-[6px] hover:brightness-95 ${className}`}>
      <Icon className="size-[14px] shrink-0" />
    </Link>
  );
}

const detailHref = (t: TicketListItem) => `/c-d04?no=${encodeURIComponent(t.number)}`;

type Tr = (key: string, values?: Record<string, string | number>) => string;

function columns(tr: Tr, L: Labels, f: ReturnType<typeof useFmt>, sys: (s: string | null | undefined) => string): Column[] {
  return [
    {
      key: "number",
      exportKey: "number",
      width: 112,
      sort: "number",
      render: (t) => (
        <Link href={detailHref(t)} onClick={(e) => e.stopPropagation()} className="text-[13px] font-semibold text-primary hover:underline">
          {t.number}
        </Link>
      ),
    },
    {
      key: "reported",
      exportKey: "date,time",
      width: 108,
      sort: "reportedAt",
      render: (t) => (
        <>
          <span className="text-[13px] font-medium text-ink">{f.date(t.reportedAt)}</span>
          <span className="text-[11px] text-ink-2">{f.time(t.reportedAt)} WIB</span>
        </>
      ),
    },
    { key: "module", exportKey: "module", width: 110, sort: "module", render: (t) => <span className="text-[13px] text-ink">{t.module}</span> },
    { key: "title", exportKey: "title", width: 250, sort: "title", render: (t) => <Clamp strong>{t.title}</Clamp> },
    { key: "description", exportKey: "description", width: 220, render: (t) => <Clamp>{t.description}</Clamp> },
    { key: "expected", exportKey: "expectedResult", width: 200, render: (t) => <Clamp>{t.expectedResult}</Clamp> },
    { key: "baseline", exportKey: "baselineRef", width: 180, render: (t) => <Clamp>{t.baselineRef}</Clamp> },
    {
      key: "attachments",
      exportKey: "attachments",
      width: 64,
      render: (t) => (
        <span className="flex items-center gap-[6px] text-[13px] text-ink">
          <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />
          {t.attachments}
        </span>
      ),
    },
    { key: "status", exportKey: "status", width: 200, sort: "status", render: (t) => <TicketStatusBadge status={t.status} audience="customer" /> },
    { key: "followUp", exportKey: "followUpNote", width: 190, render: (t) => <Clamp>{sys(t.followUpNote)}</Clamp> },
    { key: "updated", exportKey: "updated", width: 170, sort: "updatedAt", render: (t) => <Clamp>{`${f.dateTime(t.updatedAt)} · ${t.updatedByName}`}</Clamp> },
    {
      key: "classification",
      exportKey: "classification",
      width: 120,
      render: (t) =>
        t.classification ? (
          <>
            <span className="text-[13px] font-medium text-ink">{L.classification(t.classification)}</span>
            <span className="text-[11px] text-ink-2">{L.classificationStage(t.classificationStage ?? "initial")}</span>
          </>
        ) : (
          <span className="text-[12px] text-ink-3">{tr("notYet")}</span>
        ),
    },
    // Kolom opsional (tersembunyi default) - PRD §7.7.
    { key: "urgency", exportKey: "urgency", width: 110, optional: true, render: (t) => <span className="text-[13px] text-ink">{L.urgency(t.urgency)}</span> },
    { key: "mouNumber", exportKey: "mouNumber", width: 130, optional: true, render: (t) => <Clamp>{t.mouNumber}</Clamp> },
    { key: "release", exportKey: "releaseVersion", width: 100, optional: true, render: (t) => <Clamp>{t.releaseVersion}</Clamp> },
    { key: "mandays", exportKey: "mandays", width: 90, optional: true, render: (t) => <span className="text-[13px] text-ink">{f.mandays(t.mandays)}</span> },
    { key: "reporter", exportKey: "reporterName", width: 140, optional: true, render: (t) => <Clamp>{t.reporterName}</Clamp> },
    { key: "legacy", exportKey: "legacyNumber", width: 130, optional: true, render: (t) => <Clamp>{t.legacyNumber}</Clamp> },
    {
      key: "actions",
      width: 124,
      render: (t) => (
        <span className="flex items-center gap-[4px]">
          <ActionIcon icon={EyeIcon} label={tr("detail")} href={detailHref(t)} className="bg-success-tint text-[#15803D]" />
          {reporterCanEdit(t.status) && <ActionIcon icon={PencilIcon} label={tr("edit")} href={`${detailHref(t)}&edit=1`} className="bg-info-tint text-[#1D4ED8]" />}
          {t.mouNumber && <ActionIcon icon={FileTextIcon} label={tr("mou", { number: t.mouNumber })} href={`/mou/${t.mouNumber}`} className="bg-line-2 text-ink-soft" />}
        </span>
      ),
    },
  ];
}

export function CustomerTicketTable({ rows, total, notFound, canExport, updatedAt }: { rows: TicketListItem[]; total: number; notFound: string[]; canExport: boolean; updatedAt: string }) {
  const router = useRouter();
  const tr = useTranslations("tickets.table");
  const tt = useTranslations("table");
  const L = useLabels();
  const f = useFmt();
  const sys = useSystemText();
  const all = useMemo(() => columns(tr as Tr, L, f, sys), [tr, L, f, sys]);
  const label = (c: Column) => tr(`col.${c.key}`);
  const optionalLabels = all.filter((c) => c.optional).map(label);
  const [hidden, setHidden] = useState<Set<string>>(new Set(optionalLabels));
  const visible = all.filter((c) => c.key === "actions" || !hidden.has(label(c)));
  const toggleable = all.filter((c) => c.key !== "actions");
  return (
    <>
      <TableToolbar
        updatedAt={tt("updatedAt", { time: updatedAt })}
        exportName={tr("label")}
        columns={toggleable.map(label)}
        defaultHidden={optionalLabels}
        onColumnsChange={(h) => setHidden(new Set(h))}
        server={{ table: "tickets", total, notFound, canExport, columnKeys: Object.fromEntries(toggleable.map((c) => [label(c), c.exportKey!])) }}
      />
      <div className="w-full overflow-x-auto" data-table-scroll>
        <div role="table" aria-label={tr("label")} className="w-max min-w-full">
          <div role="row" className="-my-[0.5px] flex h-[41px] border-y border-line bg-canvas">
            {visible.map((col) => (
              <div key={col.key} role="columnheader" style={{ width: col.width }} className={`flex h-full shrink-0 items-center gap-[4px] px-[12px] ${col.key === "actions" ? STICKY_RIGHT + " bg-canvas" : ""}`}>
                {col.sort ? (
                  <SortHeader sortKey={col.sort} className="text-[11px] font-bold uppercase tracking-[0.4px] text-ink-2">
                    {label(col)}
                  </SortHeader>
                ) : (
                  <span className="text-[11px] font-bold uppercase tracking-[0.4px] text-ink-2">{label(col)}</span>
                )}
              </div>
            ))}
          </div>
          {rows.length === 0 && <div className="px-[16px] py-[40px] text-center text-[13px] text-ink-2">{tr("empty")}</div>}
          {rows.map((t, i) => {
            const highlight = TICKET_STATUS[t.status]?.awaitsCustomer;
            const rowBg = highlight ? "bg-[#FFF7F7]" : i % 2 ? "bg-[#FCFCFD]" : "bg-surface";
            return (
              <div key={t.id} role="row" onClick={() => router.push(detailHref(t))} className={`group -mb-[0.5px] flex h-[64.5px] cursor-pointer border-b border-line-2 hover:bg-canvas ${rowBg}`}>
                {visible.map((col) => (
                  <div key={col.key} role="cell" style={{ width: col.width }} className={`flex h-full shrink-0 flex-col justify-center gap-[2px] px-[12px] ${col.key === "actions" ? `${STICKY_RIGHT} ${rowBg} group-hover:bg-canvas` : ""}`}>
                    {col.render(t)}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
