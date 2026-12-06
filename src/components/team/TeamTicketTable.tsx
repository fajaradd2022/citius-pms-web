"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckIcon, EyeIcon, FilePenLineIcon, FileTextIcon, LightbulbIcon, MinusIcon, PaperclipIcon, PencilIcon, RocketIcon, Trash2Icon, XCircleIcon, type LucideIcon } from "lucide-react";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { SortHeader } from "@/components/data-table/SortHeader";
import { TicketStatusBadge } from "@/components/TicketStatusBadge";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useAction } from "@/components/app/use-action";
import { cancelTicketAction, deleteTicketAction } from "@/app/actions/tickets";
import { createMouAction } from "@/app/actions/work";
import { useTranslations } from "next-intl";
import { ClassificationPill, ResponseStatusPill, SlaPill } from "@/components/team/ui";
import { TeamImportButton } from "@/components/team/TeamImportButton";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import { fmtDate, fmtTime } from "@/lib/labels";
import type { TicketListItem } from "@/server/services/ticket-query";

/**
 * Tabel Inbox Tiket tim (PRD §7.7): 15 kolom (Tgl & Jam Lapor digabung dalam satu sel) termasuk Status Respon &
 * Analisis Developer; kolom opsional tersembunyi default; centang baris → aksi massal (MoU / Release).
 */
type Row = TicketListItem;
type Column = { key: string; exportKey?: string; width: number; sort?: string; optional?: boolean; render: (t: Row) => React.ReactNode };

const STICKY_RIGHT = "sticky right-0 z-1 shadow-[-1px_0_0_var(--color-line)]";
const detailHref = (t: Row) => `/t-d03?no=${encodeURIComponent(t.number)}`;
const shortStamp = (iso: string) => `${fmtDate(iso).slice(0, 5)} ${fmtTime(iso)}`;

function Clamp({ children, strong }: { children: string | null | undefined; strong?: boolean }) {
  const text = children || "—";
  return (
    <span title={text} className={`line-clamp-2 leading-[17px] ${strong ? "text-[13px] font-medium text-ink" : "text-[12px] text-ink-2"}`}>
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

function Tick({ state, label, onClick }: { state: boolean | "mixed"; label: string; onClick: () => void }) {
  const on = state !== false;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={state === "mixed" ? "mixed" : state}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] outline-[1.5px] outline-offset-[-0.75px] transition-colors ${on ? "bg-primary outline-primary" : "bg-surface outline-line-strong"}`}
    >
      {state === "mixed" ? <MinusIcon className="size-[12px] text-white" strokeWidth={3} /> : <CheckIcon className={`size-[12px] text-white transition-transform ${on ? "scale-100" : "scale-0"}`} strokeWidth={3} />}
    </button>
  );
}

export type TeamTablePerms = { canExport: boolean; canMou: boolean; canRelease: boolean; canCancel: boolean; canDelete: boolean; canAnalysis: boolean; canImport: boolean };

/** Tiket yang belum masuk Kanban/MoU/Release - boleh dihapus (soft delete); server memeriksa ulang. */
const deletable = (t: { status: string; mouNumber: string | null; releaseVersion: string | null }) =>
  !t.mouNumber && !t.releaseVersion && !["IN_DEVELOPMENT", "UAT", "READY_RELEASE", "MOU_WAITING_SIGN", "WAITING_CREDIT"].includes(t.status);

export function TeamTicketTable({ rows, total, notFound, perms, exportView }: { rows: Row[]; total: number; notFound: string[]; perms: TeamTablePerms; exportView?: string }) {
  const router = useRouter();
  const tr = useTranslations("team.table");
  const tteam = useTranslations("team");
  const tt = useTranslations("table");
  const L = useLabels();
  const sys = useSystemText();
  const f = useFmt();
  const who = (name: string) => (name === "Sistem" ? tteam("system") : name);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const cancel = useAction(cancelTicketAction, { success: tr("cancelled") });
  const remove = useAction(deleteTicketAction, { success: tr("deleted"), description: tr("deletedDesc") });
  const mou = useAction(createMouAction, {
    success: (d) => tr("mouCreated", { number: d.number }),
    onSuccess: (d) => {
      setSelected(new Set());
      router.push(`/mou/${d.number}`);
    },
  });

  const COLUMNS: Column[] = [
    {
      key: "no",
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
      key: "lapor",
      exportKey: "date,time",
      width: 100,
      sort: "reportedAt",
      render: (t) => (
        <>
          <span className="text-[13px] font-medium leading-[17px] text-ink">{fmtDate(t.reportedAt)}</span>
          <span className="text-[11px] leading-[14px] text-ink-2">{fmtTime(t.reportedAt)} WIB</span>
        </>
      ),
    },
    { key: "modul", exportKey: "module", width: 104, sort: "module", render: (t) => <span className="text-[13px] leading-[18px] text-ink">{t.module}</span> },
    {
      key: "judul",
      exportKey: "title",
      width: 250,
      sort: "title",
      render: (t) => (
        <>
          <span title={t.title} className="line-clamp-1 text-[13px] font-medium leading-[17px] text-ink">
            {t.title}
          </span>
          <span className="truncate text-[11px] leading-[14px] text-ink-2">{t.reporterName}</span>
        </>
      ),
    },
    { key: "deskripsi", exportKey: "description", width: 200, render: (t) => <Clamp>{t.description}</Clamp> },
    { key: "harapan", exportKey: "expectedResult", width: 180, render: (t) => <Clamp>{t.expectedResult}</Clamp> },
    { key: "acuan", exportKey: "baselineRef", width: 150, render: (t) => <Clamp>{t.baselineRef}</Clamp> },
    {
      key: "lampiran",
      exportKey: "attachments",
      width: 60,
      render: (t) => (
        <span className={`flex items-center gap-[6px] text-[13px] ${t.attachments ? "text-ink" : "text-ink-3"}`}>
          <PaperclipIcon className={`size-[14px] shrink-0 ${t.attachments ? "text-ink-2" : "text-ink-3"}`} />
          {t.attachments}
        </span>
      ),
    },
    { key: "respon", exportKey: "responseStatus", width: 124, render: (t) => t.team && <ResponseStatusPill value={t.team.responseStatus} /> },
    {
      key: "status",
      exportKey: "status",
      width: 176,
      sort: "status",
      render: (t) => (
        <>
          <TicketStatusBadge status={t.status} audience="team" />
          {t.team?.sla && (t.team.sla.state === "warn" || t.team.sla.state === "breached") && <SlaPill sla={t.team.sla} icon />}
        </>
      ),
    },
    { key: "catatan", exportKey: "followUpNote", width: 180, render: (t) => <Clamp>{sys(t.followUpNote)}</Clamp> },
    { key: "update", exportKey: "updated", width: 130, sort: "updatedAt", render: (t) => <Clamp>{`${shortStamp(t.updatedAt)} · ${who(t.updatedByName)}`}</Clamp> },
    {
      key: "klasifikasi",
      exportKey: "classification",
      width: 130,
      render: (t) =>
        t.classification ? (
          <span className="flex items-center gap-[6px]">
            <ClassificationPill value={t.classification} />
            <span className={`text-[11px] font-semibold ${t.classificationStage === "final" ? "text-success" : "text-ink-3"}`}>{L.classificationStage(t.classificationStage === "final" ? "final" : "initial")}</span>
          </span>
        ) : (
          <span className="text-[12px] text-ink-3">{tr("notYet")}</span>
        ),
    },
    { key: "analisis", exportKey: "developerAnalysis", width: 200, render: (t) => <Clamp>{t.team?.developerAnalysis}</Clamp> },
    // Kolom opsional (PRD §7.7) - tersembunyi default.
    { key: "prioritas", exportKey: "priority", width: 96, sort: "priority", optional: true, render: (t) => <span className="text-[13px] text-ink">{t.team ? L.priority(t.team.priority) : "—"}</span> },
    { key: "urgensi", exportKey: "urgency", width: 110, optional: true, render: (t) => <span className="text-[13px] text-ink">{L.urgency(t.urgency)}</span> },
    { key: "pj", exportKey: "assignee", width: 150, optional: true, render: (t) => <Clamp>{t.team ? `${t.team.currentLevel}${t.team.assigneeName ? ` · ${t.team.assigneeName}` : ""}` : null}</Clamp> },
    { key: "durasi", width: 110, optional: true, render: (t) => <span className="text-[12px] text-ink-2">{t.team ? f.minutes(t.team.ageMinutes) : "—"}</span> },
    { key: "sla", width: 150, optional: true, render: (t) => (t.team?.sla ? <SlaPill sla={t.team.sla} withLabel /> : <span className="text-[12px] text-ink-3">—</span>) },
    { key: "mou", exportKey: "mouNumber", width: 130, optional: true, render: (t) => <Clamp>{t.mouNumber}</Clamp> },
    { key: "release", exportKey: "releaseVersion", width: 100, optional: true, render: (t) => <Clamp>{t.releaseVersion}</Clamp> },
    { key: "mandays", exportKey: "mandays", width: 90, optional: true, render: (t) => <span className="text-[13px] text-ink">{f.mandays(t.mandays)}</span> },
    { key: "pelapor", exportKey: "reporterName", width: 140, optional: true, render: (t) => <Clamp>{t.reporterName}</Clamp> },
    { key: "lama", exportKey: "legacyNumber", width: 130, optional: true, render: (t) => <Clamp>{t.legacyNumber}</Clamp> },
    {
      key: "aksi",
      width: 176,
      render: (t) => (
        <span className="flex items-center gap-[4px]">
          <ActionIcon icon={EyeIcon} label={tr("detail")} href={detailHref(t)} className="bg-success-tint text-[#15803D]" />
          <ActionIcon icon={PencilIcon} label={tr("followUp")} href={`${detailHref(t)}#aksi`} className="bg-info-tint text-[#1D4ED8]" />
          {perms.canCancel && t.status === "NEW" && (
            <span onClick={(e) => e.stopPropagation()}>
              <ConfirmButton
                className="flex size-[28px] shrink-0 items-center justify-center rounded-[6px] bg-primary-tint text-primary-hover hover:brightness-95"
                spec={{
                  icon: XCircleIcon,
                  tone: "danger",
                  title: tr("cancelTitle", { number: t.number }),
                  description: tr("cancelDesc"),
                  reason: { label: tr("cancelLabel"), placeholder: tr("cancelPlaceholder") },
                  confirm: tr("cancelConfirm"),
                }}
                onConfirm={(reason) => cancel.call(t.id, reason)}
              >
                <XCircleIcon className="size-[14px] shrink-0" aria-label={tr("cancelIcon")} />
              </ConfirmButton>
            </span>
          )}
          {perms.canDelete && deletable(t) && (
            <span onClick={(e) => e.stopPropagation()}>
              <ConfirmButton
                className="flex size-[28px] shrink-0 items-center justify-center rounded-[6px] bg-primary-tint text-danger-dark hover:brightness-95"
                spec={{
                  icon: Trash2Icon,
                  tone: "danger",
                  title: tr("deleteTitle", { number: t.number }),
                  description: tr("deleteDesc"),
                  reason: { label: tr("deleteLabel"), placeholder: tr("deletePlaceholder") },
                  confirm: tr("deleteConfirm"),
                }}
                onConfirm={(reason) => remove.call(t.id, reason)}
              >
                <Trash2Icon className="size-[14px] shrink-0" aria-label={tr("deleteIcon")} />
              </ConfirmButton>
            </span>
          )}
          {perms.canAnalysis && <ActionIcon icon={LightbulbIcon} label={tr("analysis")} href={`${detailHref(t)}#analisis`} className="bg-warning-tint text-[#A16207]" />}
          {t.mouNumber && <ActionIcon icon={FileTextIcon} label={tr("mou", { number: t.mouNumber })} href={`/mou/${t.mouNumber}`} className="bg-line-2 text-ink-soft" />}
        </span>
      ),
    },
  ];

  const label = (c: Column) => tr(`col.${c.key}`);
  const optional = COLUMNS.filter((c) => c.optional).map(label);
  const [hidden, setHidden] = useState<Set<string>>(new Set(optional));
  const visible = COLUMNS.filter((c) => c.key === "aksi" || !hidden.has(label(c)));
  const toggleable = COLUMNS.filter((c) => c.key !== "aksi");
  const minWidth = 44 + visible.reduce((s, c) => s + c.width, 0);

  const pageIds = rows.map((r) => r.id);
  const chosen = rows.filter((r) => selected.has(r.id));
  const allOn = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const someOn = pageIds.some((id) => selected.has(id));
  const toggle = (id: number) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const mouReady = chosen.length > 0 && chosen.every((r) => r.classification === "CR" && r.status === "MOU_DRAFTING" && !r.mouNumber);
  const crOnly = chosen.length > 0 && chosen.every((r) => r.classification === "CR");

  return (
    <>
      <TableToolbar
        updatedAt={tt("updatedAt", { time: f.time(new Date()) })}
        searchWidth={320}
        exportName={tr("exportName")}
        columns={toggleable.map(label)}
        defaultHidden={optional}
        onColumnsChange={(h) => setHidden(new Set(h))}
        server={{
          table: "tickets",
          total,
          notFound,
          canExport: perms.canExport,
          columnKeys: Object.fromEntries(toggleable.filter((c) => c.exportKey).map((c) => [label(c), c.exportKey!])),
          params: { view: exportView },
        }}
        actions={
          <>
            {perms.canImport && <TeamImportButton />}
            {chosen.length > 0 && (
              <div className="w-fit shrink-0 h-fit flex gap-[8px] pt-[4px] pr-[4px] pb-[4px] pl-[12px] items-center bg-primary-tint rounded-[10px]">
                <div className="text-[12px] text-primary-hover font-bold whitespace-nowrap">
                  {tr(crOnly ? "selectedCr" : "selected", { count: chosen.length })}
                </div>
                {perms.canMou && (
                  <Button
                    size="sm"
                    icon={FilePenLineIcon}
                    loading={mou.pending}
                    disabled={!mouReady}
                    title={mouReady ? undefined : tr("mouOnly")}
                    onClick={() => mou.call(chosen.map((r) => r.id))}
                  >
                    {tr("createMou")}
                  </Button>
                )}
                {perms.canRelease && (
                  <Button variant="secondary" size="sm" icon={RocketIcon} href={`/t-d09?tickets=${chosen.map((r) => r.id).join(",")}`}>
                    {tr("createRelease")}
                  </Button>
                )}
                <button type="button" aria-label={tr("clearSelection")} onClick={() => setSelected(new Set())} className="rounded-[8px] p-[6px] text-primary-hover hover:bg-surface">
                  <XCircleIcon className="size-[14px]" />
                </button>
              </div>
            )}
          </>
        }
      />
      <div className="w-full overflow-x-auto" data-table-scroll>
        <div role="table" aria-label={tr("label")} className="w-max min-w-full" style={{ minWidth }}>
          <div role="row" className="-my-[0.5px] flex h-[41px] border-y border-line bg-canvas">
            <div role="columnheader" className="flex h-full w-[44px] shrink-0 items-center px-[12px]">
              <Tick state={allOn ? true : someOn ? "mixed" : false} label={tr("selectAll")} onClick={() => setSelected(allOn ? new Set() : new Set(pageIds))} />
            </div>
            {visible.map((col) => (
              <div key={col.key} role="columnheader" style={{ width: col.width }} className={`flex h-full shrink-0 items-center gap-[4px] px-[12px] ${col.key === "aksi" ? STICKY_RIGHT + " bg-canvas" : ""} ${col.key === "judul" ? "grow" : ""}`}>
                {col.sort ? (
                  <SortHeader sortKey={col.sort} className="text-[11px] font-bold uppercase tracking-[0.4px] whitespace-nowrap text-ink-2">
                    {label(col)}
                  </SortHeader>
                ) : (
                  <span className="text-[11px] font-bold uppercase tracking-[0.4px] whitespace-nowrap text-ink-2">{label(col)}</span>
                )}
              </div>
            ))}
          </div>
          {rows.length === 0 && <div className="px-[16px] py-[40px] text-center text-[13px] text-ink-2">{tr("empty")}</div>}
          {rows.map((t, i) => {
            const risk = t.team?.sla?.state === "breached";
            const on = selected.has(t.id);
            const rowBg = on ? "bg-primary-tint/40" : risk ? "bg-[#FFF7F7]" : i % 2 ? "bg-[#FCFCFD]" : "bg-surface";
            return (
              <div key={t.id} role="row" aria-selected={on} onClick={() => router.push(detailHref(t))} className={`group -mb-[0.5px] flex h-[68.5px] cursor-pointer border-b border-line-2 hover:bg-canvas ${rowBg}`}>
                <div role="cell" className="flex h-full w-[44px] shrink-0 items-center px-[12px]">
                  <Tick state={on} label={tr("selectRow", { number: t.number })} onClick={() => toggle(t.id)} />
                </div>
                {visible.map((col) => (
                  <div
                    key={col.key}
                    role="cell"
                    style={{ width: col.width }}
                    className={`flex h-full shrink-0 flex-col justify-center items-start gap-[3px] px-[12px] ${col.key === "aksi" ? `${STICKY_RIGHT} ${risk || on ? "bg-surface" : rowBg} group-hover:bg-canvas` : ""} ${col.key === "judul" ? "grow min-w-0" : ""}`}
                  >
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
