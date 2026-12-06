import Link from "next/link";
import { CircleCheckIcon, EyeIcon, FilePenLineIcon, FileTextIcon, PencilIcon, PlusIcon, SignatureIcon, TimerIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DocTable, type DocColumn, type DocRow } from "@/components/docs/DocTable";
import { ActionIcon, Avatar, FilterChip, ICON_TONE, KpiCard, Pill, useDocText, type PillTone } from "@/components/docs/ui";
import { useLabels } from "@/i18n/labels";
import { useFmt } from "@/i18n/format";
import type { MouFilter, mouKpis, mouListTeam } from "@/server/services/docs-extra";

/**
 * T-D07a · Daftar MoU (Tim)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node dg00E), 1680x789 px.
 * Data: `listMous` (+ pembuat/modul/item menunggu L3 dari `docs-extra`), filter status PRD §11.1, tabel standar §12.6.
 */
type MouRow = Awaited<ReturnType<typeof mouListTeam>>[number];

export type TD07aProps = {
  rows: MouRow[];
  total: number;
  page: number;
  size: number;
  pageCount: number;
  notFound: string[];
  status: MouFilter | null;
  counts: Record<MouFilter | "all", number>;
  kpi: Awaited<ReturnType<typeof mouKpis>>;
  orgName: string;
  orgShort: string;
  picMaxMandays: number;
  canCreate: boolean;
  canEdit: boolean;
  canExport: boolean;
};

const CHIPS: { key: MouFilter | null; count: MouFilter | "all" }[] = [
  { key: null, count: "all" },
  { key: "draft", count: "draft" },
  { key: "waiting_sign", count: "waiting_sign" },
  { key: "signed", count: "signed" },
  { key: "revision", count: "revision" },
  { key: "expired", count: "expired" },
];

const STATUS_TONE: Record<MouRow["status"], PillTone> = {
  draft: "neutral",
  waiting_sign: "warning",
  signed: "success",
  waiting_credit: "teal",
  rejected: "purple",
  dispute: "danger",
  expired: "neutral",
  cancelled: "neutral",
};

/** "C-2612/0018, 0022, 0026" - prefix bulan yang sama cukup ditulis sekali. */
function compactTickets(numbers: string[]) {
  let prev = "";
  return numbers
    .map((n) => {
      const [p, s] = n.split("/");
      const out = p === prev && s ? s : n;
      prev = p;
      return out;
    })
    .join(", ");
}

export default function TD07aDaftarMoUTim(p: TD07aProps) {
  const t = useTranslations("TD07a");
  const tt = useTranslations("table");
  const L = useLabels();
  const f = useFmt();
  const d = useDocText();
  const md = (n: number) => t("md", { value: d.num(n) });
  const columns: DocColumn[] = [
    { key: "no", label: t("cols.no"), width: 150, sort: "number", exportKey: "number" },
    { key: "date", label: t("cols.date"), width: 104, sort: "createdAt" },
    { key: "tickets", label: t("cols.tickets"), exportKey: "tickets" },
    { key: "count", label: t("cols.count"), width: 80, exportKey: "itemCount" },
    { key: "total", label: t("cols.total"), width: 96, sort: "total", exportKey: "total" },
    { key: "schedule", label: t("cols.schedule"), width: 170, optional: true, exportKey: "schedule" },
    { key: "signer", label: t("cols.signer"), width: 150 },
    { key: "by", label: t("cols.by"), width: 120 },
    { key: "status", label: t("cols.status"), width: 170, exportKey: "status" },
    { key: "aksi", label: t("cols.actions"), width: 120, fixed: true },
  ];
  const statusHref = (k: MouFilter | null) => (k ? `/t-d07a?status=${k}` : "/t-d07a");
  const from = p.total === 0 ? 0 : (p.page - 1) * p.size + 1;
  const to = Math.min(p.page * p.size, p.total);
  const rows: DocRow[] = p.rows.map((m) => {
    const href = `/t-d07?no=${encodeURIComponent(m.number)}`;
    const signer = m.signerRole ?? (m.totalMandays > p.picMaxMandays ? "approver" : "pic");
    const label = m.status === "rejected" ? t("revisionN", { n: m.revision + 1 }) : L.mouStatus(m.status);
    const by = d.actor(m.createdByName);
    return {
      key: m.id,
      href,
      cells: {
        no: (
          <Link href={href} className="text-[13px] font-semibold leading-[17px] text-primary hover:underline">
            {m.number}
          </Link>
        ),
        date: <span className="text-[13px] leading-[18px] text-ink">{f.date(m.createdAt)}</span>,
        tickets: (
          <>
            <span className="w-full truncate text-[13px] font-medium leading-[17px] text-ink" title={m.tickets.join(", ")}>
              {m.tickets.length ? compactTickets(m.tickets) : "—"}
            </span>
            <span className="w-full truncate text-[11px] leading-[14px] text-ink-2">{m.modules.join(" · ") || "—"}</span>
          </>
        ),
        count: <span className="text-[13px] leading-[18px] text-ink">{m.itemCount}</span>,
        total: (
          <span className="text-[13px] leading-[18px] text-ink">
            {m.status === "draft" && m.pendingL3 > 0 ? t("mdPending", { value: d.num(m.totalMandays) }) : md(m.totalMandays)}
          </span>
        ),
        schedule: <span className="text-[12px] text-ink-2">{m.scheduleStart ? t("range", { from: f.date(m.scheduleStart), to: f.date(m.scheduleEnd) }) : "—"}</span>,
        signer: (
          <>
            <span className="text-[13px] leading-[18px] text-ink">{signer === "approver" ? t("signer.approver", { org: p.orgShort }) : t("signer.pic", { org: p.orgShort })}</span>
            {!m.signerRole && <span className="text-[11px] text-ink-3">{t("signer.estimate")}</span>}
          </>
        ),
        by: (
          <span className="flex items-center gap-[6px]">
            <Avatar name={by} />
            <span className="truncate text-[13px] text-ink">{by.split(" ")[0]}</span>
          </span>
        ),
        status: (
          <>
            <Pill tone={STATUS_TONE[m.status]}>{label}</Pill>
            {m.status === "draft" && m.pendingL3 > 0 && <span className="text-[11px] text-ink-2">{t("pendingL3", { count: m.pendingL3 })}</span>}
            {m.status === "waiting_sign" && m.signDueAt && <span className="text-[11px] text-warning-dark">{t("due", { date: f.date(m.signDueAt) })}</span>}
          </>
        ),
        aksi: (
          <span className="flex items-center gap-[4px]">
            <ActionIcon href={href} label={t("view")} icon={EyeIcon} className={ICON_TONE.view} />
            {m.status === "draft" && p.canEdit && <ActionIcon href={href} label={t("edit")} icon={PencilIcon} className={ICON_TONE.edit} />}
            <ActionIcon href={`/api/mous/${encodeURIComponent(m.number)}/pdf`} label={t("pdf")} icon={FileTextIcon} className={ICON_TONE.doc} external />
          </span>
        ),
      },
    };
  });

  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={p.orgName ? t("subtitleOrg", { org: p.orgName }) : t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-md:p-[16px]">
        <nav aria-label={t("filterLabel")} className="w-full h-fit shrink-0 flex gap-[8px] items-center overflow-x-auto no-scrollbar max-w-full min-w-0 flex-wrap">
          {CHIPS.map((c) => (
            <FilterChip key={c.count} href={statusHref(c.key)} active={p.status === c.key}>
              {t("chip", { label: t(`chips.${c.count}`), count: p.counts[c.count] })}
            </FilterChip>
          ))}
          <div className="flex-1 h-[1px] flex items-start" />
          {p.canCreate && (
            <Button href="/t-d07" icon={PlusIcon}>
              {t("create")}
            </Button>
          )}
        </nav>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
          <KpiCard
            icon={FilePenLineIcon}
            label={t("kpi.draft")}
            value={p.kpi.draft}
            note={p.kpi.draftWaitingL3 ? t("kpi.draftWaiting", { count: p.kpi.draftWaitingL3 }) : t("kpi.draftDone")}
          />
          <KpiCard
            icon={SignatureIcon}
            label={t("kpi.waitingSign")}
            value={p.kpi.waitingSign}
            note={p.kpi.nearestDue ? t("due", { date: f.date(p.kpi.nearestDue) }) : t("kpi.noneWaiting")}
            noteTone={p.kpi.nearestDue ? "text-warning-dark" : "text-ink-2"}
          />
          <KpiCard
            icon={CircleCheckIcon}
            label={t("kpi.signedMonth")}
            value={p.kpi.signedMonth}
            note={t("kpi.signedNote", { md: d.num(p.kpi.signedMonthMd), cr: p.kpi.signedMonthCr })}
            noteTone={p.kpi.signedMonth ? "text-success" : "text-ink-2"}
          />
          <KpiCard
            icon={TimerIcon}
            label={t("kpi.sla")}
            value={p.kpi.sla.pct == null ? "—" : `${p.kpi.sla.pct}%`}
            note={p.kpi.sla.total ? t("kpi.slaNote", { onTime: p.kpi.sla.onTime, total: p.kpi.sla.total }) : t("kpi.slaNone")}
            noteTone={p.kpi.sla.pct == null ? "text-ink-2" : p.kpi.sla.pct >= 90 ? "text-success" : "text-warning-dark"}
          />
        </div>
        <Card as="div" padded={false} className="h-fit shrink-0">
          <DocTable
            updatedAt={tt("updatedAt", { time: f.time(new Date()) })}
            label={t("tableLabel")}
            columns={columns}
            rows={rows}
            minWidth={1240}
            table="mous"
            total={p.total}
            notFound={p.notFound}
            canExport={p.canExport}
            exportName="MoU"
            summary={tt("summary", { from, to, total: p.total })}
            pageCount={p.pageCount}
            emptyText={t("empty")}
          />
        </Card>
      </div>
    </>
  );
}
