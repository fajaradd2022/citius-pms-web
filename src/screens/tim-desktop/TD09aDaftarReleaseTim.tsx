import Link from "next/link";
import { EyeIcon, FilePenLineIcon, FileTextIcon, PackageIcon, PencilIcon, PlusIcon, RocketIcon, WalletIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DocTable, type DocColumn, type DocRow } from "@/components/docs/DocTable";
import { DeleteReleaseButton } from "@/components/docs/ReleaseEditor";
import { ActionIcon, Avatar, FilterChip, ICON_TONE, KpiCard, Pill, useDocText } from "@/components/docs/ui";
import { useLabels } from "@/i18n/labels";
import { useFmt } from "@/i18n/format";
import type { releaseKpis, releaseListTeam } from "@/server/services/docs-extra";

/**
 * T-D09a · Daftar Release (Tim)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node NvaLR), 1440x729 px.
 * Data: `listReleases` (+ pembuat/penerbit), tabel standar §12.6, `?v=` menyorot versi dari link WA.
 */
type ReleaseRow = Awaited<ReturnType<typeof releaseListTeam>>[number];

export type TD09aProps = {
  rows: ReleaseRow[];
  total: number;
  page: number;
  size: number;
  pageCount: number;
  notFound: string[];
  status: "draft" | "published" | null;
  counts: { all: number; draft: number; published: number };
  kpi: Awaited<ReturnType<typeof releaseKpis>>;
  highlight: string | null;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canExport: boolean;
};


export default function TD09aDaftarReleaseTim(p: TD09aProps) {
  const t = useTranslations("TD09a");
  const tt = useTranslations("table");
  const L = useLabels();
  const f = useFmt();
  const d = useDocText();
  const columns: DocColumn[] = [
    { key: "version", label: t("cols.version"), width: 150, sort: "version", exportKey: "version" },
    { key: "date", label: t("cols.date"), width: 124, sort: "releaseDate", exportKey: "date" },
    { key: "summary", label: t("cols.summary"), exportKey: "summary" },
    { key: "tickets", label: t("cols.tickets"), width: 120, exportKey: "ticketCount" },
    { key: "md", label: t("cols.md"), width: 90, sort: "mandays", exportKey: "mandays" },
    { key: "by", label: t("cols.by"), width: 120 },
    { key: "status", label: t("cols.status"), width: 120, exportKey: "status" },
    { key: "aksi", label: t("cols.actions"), width: 140, fixed: true },
  ];
  const from = p.total === 0 ? 0 : (p.page - 1) * p.size + 1;
  const to = Math.min(p.page * p.size, p.total);
  const rows: DocRow[] = p.rows.map((r) => {
    const href = `/t-d09?id=${r.id}`;
    const other = r.ticketCount - r.crCount - r.bugCount;
    const mix = [r.bugCount ? t("mix.bug", { count: r.bugCount }) : "", r.crCount ? t("mix.cr", { count: r.crCount }) : "", other > 0 ? t("mix.other", { count: other }) : ""].filter(Boolean).join(" · ");
    const draft = r.status === "draft";
    const by = d.actor(r.createdByName);
    return {
      key: r.id,
      href,
      highlight: p.highlight === r.version,
      cells: {
        version: (
          <Link href={href} className="text-[13px] font-semibold leading-[17px] text-primary hover:underline">
            {r.version}
          </Link>
        ),
        date: <span className="text-[13px] leading-[18px] text-ink">{r.releaseDate ? f.date(r.releaseDate) : "—"}</span>,
        summary: (
          <>
            <span className="w-full truncate text-[13px] font-medium leading-[17px] text-ink" title={r.summary}>
              {r.summary || "—"}
            </span>
            <span className="w-full truncate text-[11px] leading-[14px] text-ink-2">{draft ? t("planned") : r.publishedByName ? t("publishedBy", { name: r.publishedByName.split(" ")[0] }) : L.releaseStatus("published")}</span>
          </>
        ),
        tickets: (
          <>
            <span className="text-[13px] font-medium leading-[17px] text-ink">{t("ticketCount", { count: r.ticketCount })}</span>
            <span className="text-[11px] leading-[14px] text-ink-2">{mix || "—"}</span>
          </>
        ),
        md: <span className="text-[13px] leading-[18px] text-ink">{r.mandays ? t("md", { value: d.num(r.mandays) }) : "—"}</span>,
        by: (
          <span className="flex items-center gap-[6px]">
            <Avatar name={by} />
            <span className="truncate text-[13px] text-ink">{by.split(" ")[0]}</span>
          </span>
        ),
        status: <Pill tone={draft ? "neutral" : "success"}>{L.releaseStatus(r.status)}</Pill>,
        aksi: (
          <span className="flex items-center gap-[4px]">
            <ActionIcon href={href} label={t("view")} icon={EyeIcon} className={ICON_TONE.view} />
            {draft && p.canEdit && <ActionIcon href={href} label={t("edit")} icon={PencilIcon} className={ICON_TONE.edit} />}
            {draft && p.canDelete && <DeleteReleaseButton id={r.id} version={r.version} />}
            <ActionIcon href={`/api/releases/${r.id}/pdf`} label={t("pdf")} icon={FileTextIcon} className={ICON_TONE.doc} external />
          </span>
        ),
      },
    };
  });

  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-md:p-[16px]">
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
          <KpiCard icon={PackageIcon} label={t("kpi.ready")} value={p.kpi.ready} note={p.kpi.ready ? t("kpi.readyNote") : t("kpi.none")} noteTone={p.kpi.ready ? "text-warning-dark" : "text-ink-2"} />
          <KpiCard icon={FilePenLineIcon} label={t("kpi.drafts")} value={p.kpi.drafts} note={p.kpi.latestDraft ?? "—"} />
          <KpiCard
            icon={RocketIcon}
            label={t("kpi.publishedMonth")}
            value={p.kpi.publishedMonth}
            note={p.kpi.latestPublished ? t("kpi.publishedNote", { version: p.kpi.latestPublished, count: p.kpi.publishedMonthTickets }) : t("kpi.none")}
            noteTone={p.kpi.publishedMonth ? "text-success" : "text-ink-2"}
          />
          <KpiCard icon={WalletIcon} label={t("kpi.consumed")} value={t("md", { value: d.num(p.kpi.consumedMonth) })} note={t("kpi.consumedNote")} />
        </div>
        <nav aria-label={t("filterLabel")} className="w-full h-fit shrink-0 flex gap-[8px] items-center overflow-x-auto no-scrollbar max-w-full min-w-0 flex-wrap">
          <FilterChip href="/t-d09a" active={p.status === null}>
            {t("chip", { label: t("chips.all"), count: p.counts.all })}
          </FilterChip>
          <FilterChip href="/t-d09a?status=draft" active={p.status === "draft"}>
            {t("chip", { label: L.releaseStatus("draft"), count: p.counts.draft })}
          </FilterChip>
          <FilterChip href="/t-d09a?status=published" active={p.status === "published"}>
            {t("chip", { label: L.releaseStatus("published"), count: p.counts.published })}
          </FilterChip>
          <div className="flex-1 h-[1px] flex items-start" />
          {p.canCreate && (
            <Button href="/t-d09" icon={PlusIcon}>
              {t("create")}
            </Button>
          )}
        </nav>
        <Card as="div" padded={false} className="h-fit shrink-0">
          <DocTable
            updatedAt={tt("updatedAt", { time: f.time(new Date()) })}
            label={t("tableLabel")}
            columns={columns}
            rows={rows}
            minWidth={1128}
            table="releases"
            total={p.total}
            notFound={p.notFound}
            canExport={p.canExport}
            exportName="Release"
            summary={tt("summary", { from, to, total: p.total })}
            pageCount={p.pageCount}
            emptyText={t("empty")}
          />
        </Card>
      </div>
    </>
  );
}
