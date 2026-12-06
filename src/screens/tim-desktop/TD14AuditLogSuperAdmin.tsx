import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Card } from "@/components/ui/card";
import { DocTable, type DocColumn, type DocRow } from "@/components/docs/DocTable";
import { AuditFilters, JsonCell } from "@/components/docs/AuditControls";
import { Pill, useDocText, type PillTone } from "@/components/docs/ui";
import { useLabels } from "@/i18n/labels";
import { useFmt } from "@/i18n/format";
import type { listAuditLogs } from "@/server/services/admin";

/**
 * T-D14 · Audit Log (Super Admin) - hanya-baca (PRD §11.8).
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node DUKrj), 1440x828 px.
 * Data: `listAuditLogs` dengan filter cari (≥ 3), modul, aksi, pengguna, rentang tanggal di URL.
 */
type AuditRow = Awaited<ReturnType<typeof listAuditLogs>>["rows"][number] & { device: string };

export type TD14Props = {
  rows: AuditRow[];
  total: number;
  page: number;
  size: number;
  pageCount: number;
  modules: string[];
  actors: { id: string; name: string }[];
  filters: { module: string; action: string; actor: string; from: string; to: string };
  canExport: boolean;
};

const ACTION_TONE: Record<string, PillTone> = { create: "success", update: "info", delete: "danger", approve: "purple", login: "neutral" };

export default function TD14AuditLogSuperAdmin(p: TD14Props) {
  const t = useTranslations("TD14");
  const tt = useTranslations("table");
  const L = useLabels();
  const f = useFmt();
  const d = useDocText();
  const columns: DocColumn[] = [
    { key: "time", label: t("cols.time"), width: 140, exportKey: "time", pad: 14 },
    { key: "actor", label: t("cols.actor"), width: 170, exportKey: "actor", pad: 14 },
    { key: "module", label: t("cols.module"), width: 150, exportKey: "module", pad: 14 },
    { key: "action", label: t("cols.action"), width: 104, exportKey: "action", pad: 14 },
    { key: "object", label: t("cols.object"), exportKey: "object", pad: 14 },
    { key: "old", label: t("cols.old"), width: 190, exportKey: "old", pad: 14 },
    { key: "new", label: t("cols.new"), width: 190, exportKey: "new", pad: 14 },
    { key: "ip", label: t("cols.ip"), width: 170, exportKey: "ip", pad: 14 },
  ];
  const from = p.total === 0 ? 0 : (p.page - 1) * p.size + 1;
  const to = Math.min(p.page * p.size, p.total);
  const rows: DocRow[] = p.rows.map((r) => ({
    key: r.id,
    cells: {
      time: (
        <span className="text-[12px] font-normal whitespace-nowrap text-ink-2">
          {f.dateTime(r.createdAt)}
        </span>
      ),
      actor: (
        <>
          <span className="max-w-full truncate text-[13px] font-semibold text-ink">{d.actor(r.actorName)}</span>
          <span className="max-w-full truncate text-[11px] font-normal text-ink-3">{r.actorId ? (r.actorRole ?? "—") : t("auto")}</span>
        </>
      ),
      module: <span className="max-w-full truncate text-[13px] font-normal text-ink">{d.auditModule(r.module)}</span>,
      action: (
        <Pill tone={ACTION_TONE[r.action] ?? "neutral"} dot={false}>
          {ACTION_TONE[r.action] ? L.auditAction(r.action) : r.action.toUpperCase()}
        </Pill>
      ),
      object: (
        <span className="max-w-full truncate text-[13px] font-medium text-ink" title={`${r.entity}${r.entityId ? ` · ${r.entityId}` : ""}`}>
          {d.auditEntity(r.entity)}
          {r.entityId ? ` · ${r.entityId}` : ""}
        </span>
      ),
      old: <JsonCell value={r.oldValue} />,
      new: <JsonCell value={r.newValue} strong />,
      ip: (
        <span className="max-w-full truncate text-[12px] font-normal text-ink-3" title={r.userAgent ?? ""}>
          {[r.ip, r.userAgent ? d.device(r.device) : null].filter(Boolean).join(" · ") || "—"}
        </span>
      ),
    },
  }));
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-md:p-[16px]">
        <AuditFilters modules={p.modules} actors={p.actors} value={p.filters} />
        <Card as="div" padded={false} className="h-fit shrink-0">
          <DocTable
            updatedAt={tt("updatedAt", { time: f.time(new Date()) })}
            label={t("tableLabel")}
            columns={columns}
            rows={rows}
            minWidth={1420}
            rowHeight={54.5}
            headerHeight={40.5}
            searchWidth={320}
            table="audit"
            total={p.total}
            canExport={p.canExport}
            exportName="Audit Log"
            exportParams={{ module: p.filters.module || undefined, action: p.filters.action || undefined, from: p.filters.from || undefined, to: p.filters.to || undefined }}
            summary={tt("summary", { from, to, total: p.total })}
            pageCount={p.pageCount}
            emptyText={t("empty")}
          />
        </Card>
      </div>
    </>
  );
}
