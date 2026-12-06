"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { EyeIcon, FileTextIcon } from "lucide-react";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { SortHeader } from "@/components/data-table/SortHeader";
import { useMouText, type MouListRow } from "./MouStatus";
import { useCustomerFmt, type CustomerFmt } from "./format";

/** Tabel Daftar MoU customer (C-D08, PRD §11.1 & §12.6) - MoU yang menunggu tanda tangan di paling atas. */
type Col = { key: string; width?: number; exportKey?: string; sort?: string; render: (m: MouListRow) => React.ReactNode };

const href = (m: MouListRow) => `/c-d05?no=${encodeURIComponent(m.number)}`;

type Tr = (key: string, values?: Record<string, string | number>) => string;

function columns(t: Tr, M: ReturnType<typeof useMouText>, f: CustomerFmt): Col[] {
  return [
    {
      key: "number",
      width: 140,
      exportKey: "number",
      sort: "number",
      render: (m) => (
        <Link href={href(m)} onClick={(e) => e.stopPropagation()} className="text-[13px] leading-[18px] flex-1 text-primary font-semibold hover:underline">
          {m.number}
        </Link>
      ),
    },
    { key: "date", width: 110, exportKey: "sentAt", sort: "date", render: (m) => <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{f.date(m.sentAt ?? m.createdAt)}</div> },
    { key: "count", width: 100, exportKey: "itemCount", render: (m) => <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{t("crCount", { count: m.itemCount })}</div> },
    { key: "tickets", exportKey: "tickets", render: (m) => <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{m.tickets.join("; ") || "—"}</div> },
    { key: "total", width: 100, exportKey: "total", sort: "total", render: (m) => <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">{f.mandays(m.totalMandays)}</div> },
    { key: "signer", width: 150, render: (m) => <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{m.signerRole === "approver" ? t("signerApprover") : m.signerRole === "pic" ? t("signerPic") : "—"}</div> },
    {
      key: "status",
      width: 230,
      exportKey: "status",
      sort: "status",
      render: (m) => {
        const p = M.pill(m.status, m.canSign);
        return (
          <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${p.pill}`}>
            <div className={`size-[6px] shrink-0 rounded-[50%] ${p.dot}`} />
            <div className="text-[11px] font-semibold whitespace-nowrap">{p.label}</div>
          </div>
        );
      },
    },
  ];
}

export function MouListTable({ rows, total, notFound, canExport }: { rows: MouListRow[]; total: number; notFound: string[]; canExport: boolean }) {
  const router = useRouter();
  const t = useTranslations("customer.mouTable");
  const tt = useTranslations("table");
  const M = useMouText();
  const f = useCustomerFmt();
  const COLS = useMemo(() => columns(t as Tr, M, f), [t, M, f]);
  const label = (c: Col) => t(`col.${c.key}`);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const visible = COLS.filter((c) => !hidden.has(label(c)));
  const cell = (c: Col) => (c.width ? { width: c.width, flexShrink: 0 } : { flex: 1, minWidth: 160 });
  return (
    <>
      <TableToolbar
        exportName="MoU"
        columns={COLS.map(label)}
        onColumnsChange={(h) => setHidden(new Set(h))}
        server={{ table: "mous", total, notFound, canExport, columnKeys: Object.fromEntries(COLS.filter((c) => c.exportKey).map((c) => [label(c), c.exportKey!])) }}
      />
      <div data-table-scroll className="w-full overflow-x-auto">
        <div role="table" aria-label={t("label")} className="w-full min-w-[1136px]">
          <div role="row" className="w-full h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
            {visible.map((c) => (
              <div key={c.key} role="columnheader" style={cell(c)} className="h-full flex gap-[4px] px-[12px] items-center">
                {c.sort ? (
                  <SortHeader sortKey={c.sort} className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">
                    {label(c)}
                  </SortHeader>
                ) : (
                  <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{label(c)}</div>
                )}
              </div>
            ))}
            <div role="columnheader" style={{ width: 100, flexShrink: 0 }} className="h-full flex gap-[4px] px-[12px] items-center sticky right-0 z-[1] bg-canvas shadow-[-1px_0_0_var(--color-line)]">
              <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{tt("actions")}</div>
            </div>
          </div>
          {rows.length === 0 && <div className="px-[16px] py-[40px] text-center text-[13px] text-ink-2">{t("empty")}</div>}
          {rows.map((m, i) => (
            <div
              key={m.id}
              role="row"
              onClick={() => router.push(href(m))}
              className={`group w-full h-[60.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px] cursor-pointer hover:bg-canvas ${m.canSign ? "bg-[#FFF7F7]" : i % 2 ? "bg-[#FCFCFD]" : "bg-surface"}`}
            >
              {visible.map((c) => (
                <div key={c.key} role="cell" style={cell(c)} className="h-full flex gap-[6px] px-[12px] items-center min-w-0">
                  {c.render(m)}
                </div>
              ))}
              <div role="cell" style={{ width: 100, flexShrink: 0 }} className={`h-full flex gap-[4px] px-[12px] items-center sticky right-0 z-[1] shadow-[-1px_0_0_var(--color-line)] group-hover:bg-canvas ${m.canSign ? "bg-[#FFF7F7]" : i % 2 ? "bg-[#FCFCFD]" : "bg-surface"}`}>
                <Link href={href(m)} onClick={(e) => e.stopPropagation()} title={t("detail")} aria-label={t("detailOf", { number: m.number })} className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] hover:brightness-95">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </Link>
                <a href={`/api/mous/${encodeURIComponent(m.number)}/pdf`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} title={t("pdf")} aria-label={t("pdfOf", { number: m.number })} className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] hover:brightness-95">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
