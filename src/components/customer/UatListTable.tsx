"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { EyeIcon, FileTextIcon } from "lucide-react";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { SortHeader } from "@/components/data-table/SortHeader";
import { useFmt } from "@/i18n/format";
import { useLabels, type Labels } from "@/i18n/labels";

/** Baris Daftar UAT (C-D12): tiket yang perlu dicek + riwayat keputusan UAT. Keterangan disusun di tabel (sesuai bahasa). */
export type UatRow = {
  key: string;
  number: string;
  title: string;
  module: string;
  classification: string | null;
  readySince: string | null;
  remainingDays: number | null;
  result: "pending" | "ok" | "auto" | "rejected";
  /** Baris pertama catatan UAT dari tim (tiket yang perlu dicek). */
  uatNote: string | null;
  /** Keputusan UAT (riwayat): nama pemeriksa (organisasi sendiri), waktu, catatan "belum sesuai". */
  decidedBy: string | null;
  decidedAt: string | null;
  rejectNote: string | null;
};

const RESULT: Record<UatRow["result"], { pill: string; dot: string }> = {
  pending: { pill: "bg-line-2 text-ink-soft", dot: "bg-ink-soft" },
  ok: { pill: "bg-success-tint text-success-dark", dot: "bg-success-dark" },
  auto: { pill: "bg-success-tint text-success-dark", dot: "bg-success-dark" },
  rejected: { pill: "bg-primary-tint text-danger-dark", dot: "bg-danger-dark" },
};

const uatHref = (r: UatRow) => `/c-d06?no=${encodeURIComponent(r.number)}`;
const detailHref = (r: UatRow) => `/c-d04?no=${encodeURIComponent(r.number)}`;

type Col = { key: string; width?: number; sort?: string; render: (r: UatRow) => React.ReactNode };
type Tr = (key: string, values?: Record<string, string | number>) => string;
type Fmt = ReturnType<typeof useFmt>;

/** Keterangan di bawah judul: catatan UAT (perlu dicek) atau siapa & kapan dicek (riwayat). */
function subText(r: UatRow, t: Tr, f: Fmt): string | null {
  if (r.result === "pending") return r.uatNote ? t("sub.uatNote", { note: r.uatNote }) : null;
  const date = r.decidedAt ? f.date(r.decidedAt).slice(0, 5) : "—";
  if (r.result === "auto") return t("sub.auto", { date });
  const who = r.decidedBy ? t("sub.checkedBy", { name: r.decidedBy.split(" ")[0], date }) : t("sub.checked", { date });
  return r.result === "rejected" && r.rejectNote ? `${who} · ${r.rejectNote}` : who;
}

function columns(t: Tr, L: Labels, f: Fmt): Col[] {
  return [
    {
      key: "number",
      width: 120,
      sort: "number",
      render: (r) => (
        <Link href={r.result === "pending" ? uatHref(r) : detailHref(r)} onClick={(e) => e.stopPropagation()} className="text-[13px] leading-[17px] flex-1 text-primary font-semibold hover:underline">
          {r.number}
        </Link>
      ),
    },
    {
      key: "title",
      render: (r) => {
        const sub = subText(r, t, f);
        return (
          <div className="flex flex-col gap-[2px] justify-center items-start min-w-0">
            <div className="text-[13px] leading-[17px] w-full text-ink font-medium line-clamp-1">{r.title}</div>
            {sub && <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal line-clamp-1">{sub}</div>}
          </div>
        );
      },
    },
    { key: "module", width: 120, render: (r) => <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{r.module}</div> },
    {
      key: "type",
      width: 90,
      render: (r) => {
        const cls = r.classification === "CR" ? ["bg-info-tint", "bg-info-dark", "text-info-dark"] : r.classification === "BUG" ? ["bg-primary-tint", "bg-danger-dark", "text-danger-dark"] : ["bg-line-2", "bg-ink-soft", "text-ink-soft"];
        return (
          <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${cls[0]}`}>
            <div className={`size-[6px] shrink-0 rounded-[50%] ${cls[1]}`} />
            <div className={`text-[11px] font-semibold whitespace-nowrap ${cls[2]}`}>{L.classification(r.classification)}</div>
          </div>
        );
      },
    },
    { key: "ready", width: 110, sort: "ready", render: (r) => <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{f.date(r.readySince)}</div> },
    {
      key: "remaining",
      width: 160,
      render: (r) =>
        r.result === "pending" && r.remainingDays != null ? (
          <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${r.remainingDays <= 1 ? "bg-primary-tint" : r.remainingDays <= 2 ? "bg-warning-tint" : "bg-info-tint"}`}>
            <div className={`size-[6px] shrink-0 rounded-[50%] ${r.remainingDays <= 1 ? "bg-danger-dark" : r.remainingDays <= 2 ? "bg-warning-dark" : "bg-info-dark"}`} />
            <div className={`text-[11px] font-semibold whitespace-nowrap ${r.remainingDays <= 1 ? "text-danger-dark" : r.remainingDays <= 2 ? "text-warning-dark" : "text-info-dark"}`}>
              {r.remainingDays > 0 ? t("daysLeft", { days: r.remainingDays }) : t("dueToday")}
            </div>
          </div>
        ) : (
          <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
        ),
    },
    {
      key: "result",
      width: 140,
      render: (r) => (
        <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${RESULT[r.result].pill}`}>
          <div className={`size-[6px] shrink-0 rounded-[50%] ${RESULT[r.result].dot}`} />
          <div className="text-[11px] font-semibold whitespace-nowrap">{t(`result.${r.result}`)}</div>
        </div>
      ),
    },
  ];
}

export function UatListTable({ rows, total }: { rows: UatRow[]; total: number }) {
  const router = useRouter();
  const t = useTranslations("customer.uatTable");
  const tt = useTranslations("table");
  const L = useLabels();
  const f = useFmt();
  const COLS = useMemo(() => columns(t as Tr, L, f), [t, L, f]);
  const label = (c: Col) => t(`col.${c.key}`);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const visible = COLS.filter((c) => !hidden.has(label(c)));
  const style = (c: Col) => (c.width ? { width: c.width, flexShrink: 0 } : { flex: 1, minWidth: 200 });
  return (
    <>
      {/* Export daftar UAT belum tersedia di backend → tombol Excel/PDF tidak ditampilkan. */}
      <TableToolbar exportName="UAT" columns={COLS.map(label)} onColumnsChange={(h) => setHidden(new Set(h))} server={{ table: "tickets", total, notFound: [], canExport: false }} />
      <div data-table-scroll className="w-full overflow-x-auto">
        <div role="table" aria-label={t("label")} className="w-full min-w-[1136px]">
          <div role="row" className="w-full h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
            {visible.map((c) => (
              <div key={c.key} role="columnheader" style={style(c)} className="h-full flex gap-[4px] px-[12px] items-center">
                {c.sort ? (
                  <SortHeader sortKey={c.sort} className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">
                    {label(c)}
                  </SortHeader>
                ) : (
                  <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{label(c)}</div>
                )}
              </div>
            ))}
            <div role="columnheader" style={{ width: 150, flexShrink: 0 }} className="h-full flex gap-[4px] px-[12px] items-center sticky right-0 z-[1] bg-canvas shadow-[-1px_0_0_var(--color-line)]">
              <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{tt("actions")}</div>
            </div>
          </div>
          {rows.length === 0 && <div className="px-[16px] py-[40px] text-center text-[13px] text-ink-2">{t("empty")}</div>}
          {rows.map((r, i) => (
            <div
              key={r.key}
              role="row"
              onClick={() => router.push(r.result === "pending" ? uatHref(r) : detailHref(r))}
              className={`group w-full h-[60.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px] cursor-pointer hover:bg-canvas ${r.result === "pending" && r.remainingDays != null && r.remainingDays <= 1 ? "bg-[#FFF7F7]" : i % 2 ? "bg-[#FCFCFD]" : "bg-surface"}`}
            >
              {visible.map((c) => (
                <div key={c.key} role="cell" style={style(c)} className="h-full flex gap-[6px] px-[12px] items-center min-w-0">
                  {c.render(r)}
                </div>
              ))}
              <div role="cell" style={{ width: 150, flexShrink: 0 }} className={`h-full flex gap-[4px] px-[12px] items-center sticky right-0 z-[1] shadow-[-1px_0_0_var(--color-line)] group-hover:bg-canvas ${r.result === "pending" && r.remainingDays != null && r.remainingDays <= 1 ? "bg-[#FFF7F7]" : i % 2 ? "bg-[#FCFCFD]" : "bg-surface"}`}>
                {r.result === "pending" && (
                  <Link href={uatHref(r)} onClick={(e) => e.stopPropagation()} title={t("check")} aria-label={t("checkOf", { number: r.number })} className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] hover:brightness-95">
                    <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                  </Link>
                )}
                <Link href={detailHref(r)} onClick={(e) => e.stopPropagation()} title={t("detail")} aria-label={t("detailOf", { number: r.number })} className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] hover:brightness-95">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
