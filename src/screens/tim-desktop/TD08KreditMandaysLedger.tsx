import Link from "next/link";
import { BadgeCheckIcon, CalendarDaysIcon, CircleCheckIcon, EyeIcon, FileTextIcon, WalletIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Card } from "@/components/ui/card";
import { DocTable, type DocColumn, type DocRow } from "@/components/docs/DocTable";
import { OrgSelect, TopUpButton } from "@/components/docs/CreditControls";
import { ActionIcon, ICON_TONE, KpiCard, Pill, useDocText, type PillTone } from "@/components/docs/ui";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import { useFmt } from "@/i18n/format";
import type { listLedger } from "@/server/services/credit";

/**
 * T-D08 · Kredit Mandays (Ledger)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node vs8V4), 1440x936 px.
 * Data: `listLedger` (PRD §11.4) - Total · Terpakai · Tersedia; ALOKASI / LEPAS ALOKASI tidak mengubah Tersedia ("—").
 */
type Ledger = Awaited<ReturnType<typeof listLedger>>;
type LedgerRow = Ledger["rows"][number];

export type TD08Props = {
  ledger: Omit<Ledger, "rows">;
  rows: LedgerRow[];
  total: number;
  page: number;
  size: number;
  pageCount: number;
  notFound: string[];
  usedCount: number;
  orgs: { id: number; name: string }[];
  orgName: string;
  canTopUp: boolean;
  canExport: boolean;
};

const KIND_TONE: Record<LedgerRow["kind"], PillTone> = {
  topup: "success",
  carry_over: "teal",
  expire: "neutral",
  allocate: "warning",
  consume: "danger",
  unallocate: "info",
};


/** Referensi → tautan dokumen (MoU / tiket / rilis) bila dikenali. */
function refTarget(ref: string | null): { href: string; pdf?: string } | null {
  if (!ref) return null;
  if (/^MOU-\d{4}-\d+$/.test(ref)) return { href: `/t-d07?no=${encodeURIComponent(ref)}`, pdf: `/api/mous/${encodeURIComponent(ref)}/pdf` };
  if (/^C-\d{4}\/\d+$/.test(ref)) return { href: `/t-d03?no=${encodeURIComponent(ref)}` };
  return null;
}

export default function TD08KreditMandaysLedger(p: TD08Props) {
  const t = useTranslations("TD08");
  const tt = useTranslations("table");
  const L = useLabels();
  const sys = useSystemText();
  const f = useFmt();
  const d = useDocText();
  const fmtNum = d.num;
  const columns: DocColumn[] = [
    { key: "date", label: t("cols.date"), width: 120, sort: "createdAt", exportKey: "date" },
    { key: "kind", label: t("cols.kind"), width: 140, exportKey: "kind" },
    { key: "md", label: t("cols.md"), width: 100, sort: "mandays", exportKey: "mandays" },
    { key: "ref", label: t("cols.ref"), width: 170, exportKey: "reference" },
    { key: "note", label: t("cols.note"), exportKey: "note" },
    { key: "available", label: t("cols.available"), width: 130, exportKey: "available" },
    { key: "by", label: t("cols.by"), width: 140, exportKey: "by" },
    { key: "aksi", label: t("cols.actions"), width: 90, fixed: true },
  ];
  const from = p.total === 0 ? 0 : (p.page - 1) * p.size + 1;
  const to = Math.min(p.page * p.size, p.total);
  const b = p.ledger.balance;
  const r = p.ledger.rules;
  const pct = b.total > 0 ? Math.round((b.available / b.total) * 100) : 0;
  const rows: DocRow[] = p.rows.map((row) => {
    const md = Number(row.mandays);
    const neutral = row.kind === "allocate" || row.kind === "unallocate";
    const target = refTarget(row.reference);
    return {
      key: row.id,
      cells: {
        date: (
          <>
            <span className="text-[13px] leading-[18px] text-ink">{f.date(row.createdAt)}</span>
            <span className="text-[11px] text-ink-3">{t("timeWib", { time: f.time(row.createdAt) })}</span>
          </>
        ),
        kind: <Pill tone={KIND_TONE[row.kind]}>{L.creditKind(row.kind)}</Pill>,
        md: neutral ? (
          <span className="text-[13px] font-bold leading-[18px] text-ink-3" title={t("neutralTitle", { md: fmtNum(Math.abs(md)) })}>
            —
          </span>
        ) : (
          <span className={`text-[13px] font-bold leading-[18px] ${md > 0 ? "text-success" : "text-ink"}`}>{md > 0 ? `+${fmtNum(md)}` : `−${fmtNum(Math.abs(md))}`}</span>
        ),
        ref: target ? (
          <Link href={target.href} className="truncate text-[13px] font-semibold leading-[17px] text-primary hover:underline">
            {row.reference}
          </Link>
        ) : (
          <span className="w-full truncate text-[13px] leading-[17px] text-ink" title={row.reference ?? ""}>
            {sys(row.reference) || "—"}
          </span>
        ),
        note: (
          <span className="line-clamp-2 w-full text-[13px] leading-[18px] text-ink" title={row.note ?? ""}>
            {neutral ? (row.note ? t("neutralNoteWith", { note: sys(row.note), md: fmtNum(Math.abs(md)) }) : t("neutralNote", { md: fmtNum(Math.abs(md)) })) : sys(row.note) || "—"}
          </span>
        ),
        available: <span className="text-[13px] font-semibold leading-[18px] text-ink">{t("md", { value: fmtNum(Number(row.availableAfter)) })}</span>,
        by: <span className="truncate text-[13px] leading-[18px] text-ink">{d.actor(row.by)}</span>,
        aksi: target ? (
          <span className="flex items-center gap-[4px]">
            <ActionIcon href={target.href} label={t("viewRef", { ref: row.reference ?? "" })} icon={EyeIcon} className={ICON_TONE.view} />
            {target.pdf && <ActionIcon href={target.pdf} label={t("pdf")} icon={FileTextIcon} className={ICON_TONE.doc} external />}
          </span>
        ) : null,
      },
    };
  });

  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle", { org: p.orgName })} actions={p.canTopUp ? <TopUpButton orgId={p.ledger.orgId} orgName={p.orgName} /> : undefined} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start max-w-full max-md:p-[16px]">
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-center max-w-full flex-wrap">
          {p.orgs.length > 1 && <OrgSelect orgs={p.orgs} value={p.ledger.orgId} />}
          <div className="w-fit shrink-0 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] max-w-full">
            <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
            <span className="text-[14px] text-ink font-normal whitespace-nowrap">
              {t("period", { start: f.longDate(b.period.start), end: f.longDate(b.period.end), kind: t(r.period === "monthly" ? "periodMonthly" : "periodYearly") })}
            </span>
          </div>
          <div className="text-[12px] text-ink-2 font-normal">
            {r.remainder === "carry" ? t("rulesCarry", { max: fmtNum(r.carryMax), initial: fmtNum(r.initialMandays) }) : t("rulesExpire", { initial: fmtNum(r.initialMandays) })}
          </div>
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
          <KpiCard icon={WalletIcon} label={t("kpi.total")} value={t("md", { value: fmtNum(b.total) })} note={t("kpi.totalNote")} />
          <KpiCard icon={CircleCheckIcon} label={t("kpi.used")} value={t("md", { value: fmtNum(b.used) })} note={p.usedCount ? t("kpi.usedNote", { count: p.usedCount }) : t("kpi.usedNone")} />
          <KpiCard icon={BadgeCheckIcon} label={t("kpi.available")} value={t("md", { value: fmtNum(b.available) })} note={t("kpi.availableNote", { pct })} noteTone={pct >= 30 ? "text-success" : "text-warning-dark"} />
        </div>
        {b.allocated > 0 && (
          <p className="text-[12px] text-ink-2">
            {t("allocated", { allocated: fmtNum(b.allocated), free: fmtNum(b.free) })}
          </p>
        )}
        <Card as="div" padded={false} className="h-fit shrink-0">
          <DocTable
            updatedAt={tt("updatedAt", { time: f.time(new Date()) })}
            label={t("tableLabel")}
            columns={columns}
            rows={rows}
            minWidth={1128}
            rowHeight={56.5}
            table="ledger"
            total={p.total}
            notFound={p.notFound}
            canExport={p.canExport}
            exportName="Kredit Mandays"
            exportParams={{ org: String(p.ledger.orgId) }}
            summary={tt("summary", { from, to, total: p.total })}
            pageCount={p.pageCount}
            emptyText={t("empty")}
          />
        </Card>
      </div>
    </>
  );
}
