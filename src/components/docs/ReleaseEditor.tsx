"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDaysIcon, CheckIcon, CircleCheckIcon, FileTextIcon, RocketIcon, SearchIcon, Trash2Icon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { deleteReleaseAction, publishReleaseAction, updateReleaseAction } from "@/app/actions/work";
import { createReleaseWithNotesAction } from "@/app/actions/docs";
import { ConfirmButton, ConfirmDialog } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { toast } from "@/components/ui/toast";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ActionResult } from "@/lib/action-result";
import { useLabels } from "@/i18n/labels";
import { fmtNum } from "./ui";

/**
 * Buat / ubah Release multi-tiket (PRD §11.3): pilih tiket Menunggu Rilis, catatan perubahan per item
 * (default Catatan UAT), Simpan draft, Publish Rilis dengan konfirmasi "Sudah di-deploy ke server produksi" (§12.8).
 */
export type ReleaseLine = {
  ticketId: number;
  itemId: number | null;
  number: string;
  title: string;
  module: string;
  classification: string | null;
  mouNumber: string | null;
  mandays: number | null;
  note: string;
};

export type ReleaseDraft = { id: number; version: string; releaseDate: string | null; summary: string } | null;

const FIELD = "w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text";
const todayWib = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);

function KindPill({ c }: { c: string | null }) {
  const cls = c === "CR" ? "bg-info-tint text-info-dark" : c === "BUG" ? "bg-primary-tint text-danger-dark" : "bg-line-2 text-ink-soft";
  const dot = c === "CR" ? "bg-info-dark" : c === "BUG" ? "bg-danger-dark" : "bg-ink-soft";
  const label = useLabels().classification(c);
  return (
    <span className={`flex w-fit shrink-0 items-center gap-[6px] rounded-full px-[8px] py-[2px] ${cls}`}>
      <span className={`size-[6px] shrink-0 rounded-[50%] ${dot}`} />
      <span className="whitespace-nowrap text-[11px] font-semibold">{label}</span>
    </span>
  );
}

function Box({ on, onClick, label, disabled }: { on: boolean; onClick: () => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] outline-[1.5px] outline-offset-[-0.75px] transition-colors disabled:opacity-40 ${on ? "bg-primary outline-primary" : "bg-surface outline-line-strong"}`}
    >
      <CheckIcon className={`size-[70%] text-white transition-transform ${on ? "scale-100" : "scale-0"}`} strokeWidth={3} />
    </button>
  );
}

export function ReleaseEditor({
  draft,
  lines,
  preselect,
  canEdit,
  canPublish,
  canDelete,
}: {
  draft: ReleaseDraft;
  /** Item release yang sudah ada (itemId terisi) + kandidat Menunggu Rilis. */
  lines: ReleaseLine[];
  preselect: number[];
  canEdit: boolean;
  canPublish: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const t = useTranslations("docs.release");
  const tc = useTranslations("common");
  const tt = useTranslations("table");
  const L = useLabels();
  const locale = useLocale();
  const fmtMd = (n: number) => fmtNum(n, locale);
  const [version, setVersion] = useState(draft?.version ?? "");
  const [date, setDate] = useState(draft?.releaseDate ?? todayWib());
  const [summary, setSummary] = useState(draft?.summary ?? "");
  const [selected, setSelected] = useState<Set<number>>(() => new Set([...lines.filter((l) => l.itemId != null).map((l) => l.ticketId), ...preselect]));
  const [notes, setNotes] = useState<Record<number, string>>(() => Object.fromEntries(lines.map((l) => [l.ticketId, l.note])));
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);

  const chosen = lines.filter((l) => selected.has(l.ticketId));
  const crMd = chosen.filter((l) => l.classification === "CR").reduce((s, l) => s + (l.mandays ?? 0), 0);
  const bugs = chosen.filter((l) => l.classification !== "CR").length;
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q.length < 3 ? lines : lines.filter((l) => `${l.number} ${l.title} ${l.module} ${l.mouNumber ?? ""}`.toLowerCase().includes(q));
  }, [lines, query]);
  const valid = version.trim().length > 0 && summary.trim().length > 0 && chosen.length > 0;

  const del = useAction(deleteReleaseAction, { success: t("deleted", { version: draft?.version ?? "" }), onSuccess: () => router.replace("/t-d09a"), refresh: false });

  /** Simpan (buat / ubah) → id release. */
  const save = async (): Promise<ActionResult<{ id: number; version: string }>> => {
    if (!draft) {
      const custom = Object.fromEntries(chosen.filter((l) => notes[l.ticketId] !== l.note).map((l) => [l.ticketId, notes[l.ticketId]]));
      return createReleaseWithNotesAction({ version: version.trim(), summary: summary.trim(), releaseDate: date || undefined, ticketIds: chosen.map((l) => l.ticketId) }, custom);
    }
    const existing = lines.filter((l) => l.itemId != null);
    const patch: Parameters<typeof updateReleaseAction>[1] = {
      summary: summary.trim(),
      releaseDate: date || undefined,
      addTicketIds: chosen.filter((l) => l.itemId == null).map((l) => l.ticketId),
      removeTicketIds: existing.filter((l) => !selected.has(l.ticketId)).map((l) => l.ticketId),
      notes: Object.fromEntries(existing.filter((l) => selected.has(l.ticketId) && notes[l.ticketId] !== l.note).map((l) => [l.itemId!, notes[l.ticketId]])),
    };
    if (version.trim() !== draft.version) patch.version = version.trim();
    const res = await updateReleaseAction(draft.id, patch);
    return res.ok ? { ok: true, data: { id: draft.id, version: version.trim() } } : res;
  };

  const onSave = async () => {
    setBusy(true);
    try {
      const res = await save();
      if (!res.ok) return toast(res.error, { tone: "error" });
      toast(draft ? t("saved") : t("created", { version: res.data.version }), { tone: "success" });
      if (!draft) router.replace(`/t-d09?id=${res.data.id}`);
      else router.refresh();
    } catch {
      toast(tc("networkError"), { tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  const onPublish = async (): Promise<ActionResult<unknown>> => {
    try {
      const saved = canEdit ? await save() : draft ? ({ ok: true, data: { id: draft.id, version: draft.version } } as const) : null;
      if (!saved) return { ok: false, error: t("saveFirst") };
      if (!saved.ok) {
        toast(saved.error, { tone: "error" });
        return saved;
      }
      const res = await publishReleaseAction(saved.data.id, true);
      if (!res.ok) {
        toast(res.error, { tone: "error" });
        if (!draft) router.replace(`/t-d09?id=${saved.data.id}`);
        return res;
      }
      toast(t("published", { version: res.data.version }), { tone: "success", description: t("publishedDesc", { count: res.data.tickets, md: fmtMd(res.data.consumed) }) });
      router.replace(`/t-d09a?v=${encodeURIComponent(res.data.version)}`);
      return res;
    } catch {
      toast(tc("networkError"), { tone: "error" });
      return { ok: false, error: "network" };
    }
  };

  const toggle = (id: number) =>
    setSelected((s) => {
      const n = new Set(s);
      if (!n.delete(id)) n.add(id);
      return n;
    });
  const allOn = lines.length > 0 && lines.every((l) => selected.has(l.ticketId));
  const candidates = lines.filter((l) => l.itemId == null).length;

  return (
    <>
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start max-w-full max-md:p-[16px]">
        <Card as="div" className="h-fit shrink-0 gap-[16px] p-[24px]">
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
            <div className="w-[220px] shrink-0 h-fit flex flex-col gap-[6px] items-start max-md:w-full">
              <label htmlFor="rel-version" className="text-[13px] text-ink font-semibold whitespace-nowrap">
                {t("version")} <span className="text-primary">*</span>
              </label>
              <div className={FIELD}>
                <input id="rel-version" value={version} disabled={!canEdit} maxLength={41} onChange={(e) => setVersion(e.target.value)} placeholder={t("versionPh")} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
              </div>
            </div>
            <div className="w-[200px] shrink-0 h-fit flex flex-col gap-[6px] items-start max-md:w-full">
              <label htmlFor="rel-date" className="text-[13px] text-ink font-semibold whitespace-nowrap">
                {t("date")}
              </label>
              <div className={FIELD}>
                <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
                <input id="rel-date" type="date" value={date ?? ""} disabled={!canEdit} onChange={(e) => setDate(e.target.value)} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none" />
              </div>
            </div>
            <div className="flex-1 min-w-[260px] h-fit flex flex-col gap-[6px] items-start">
              <label htmlFor="rel-summary" className="text-[13px] text-ink font-semibold whitespace-nowrap">
                {t("summary")} <span className="text-primary">*</span>
              </label>
              <div className={`${FIELD} max-w-full`}>
                <input id="rel-summary" value={summary} disabled={!canEdit} onChange={(e) => setSummary(e.target.value)} placeholder={t("summaryPh")} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
              </div>
            </div>
          </div>
        </Card>

        <div className="w-full h-fit shrink-0 flex gap-[12px] items-center max-w-full flex-wrap">
          <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{t("ticketsTitle", { count: chosen.length })}</h2>
          <div className="flex-1 h-[1px] flex items-start" />
          <div className="text-[12px] text-ink-2 font-normal">{t("onlyReady")}</div>
        </div>
        <Card as="div" padded={false} className="h-fit shrink-0 max-w-full">
          <div className="flex w-full items-center gap-[8px] px-[16px] py-[14px]">
            <span className="text-[12px] text-ink-2">{t("available", { count: lines.length })}</span>
            <div className="flex-1" />
            <label className="group flex h-[36px] w-full max-w-[240px] items-center gap-[8px] rounded-[8px] bg-surface px-[10px] outline outline-offset-[-0.5px] outline-line focus-within:outline-primary">
              <SearchIcon className="size-[15px] shrink-0 text-ink-3 group-focus-within:text-primary" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tt("searchPlaceholder")} aria-label={t("searchLabel")} className="min-w-0 flex-1 bg-transparent text-[12px] text-ink outline-none placeholder:text-ink-3" />
            </label>
          </div>
          <div className="w-full overflow-x-auto">
            <div role="table" aria-label={t("tableLabel")} className="w-full min-w-[1080px]">
              <div role="row" className="-my-[0.5px] flex h-[41px] w-full items-start border-y border-line bg-canvas">
                <div className="flex h-full w-[44px] shrink-0 items-center px-[12px]">{canEdit && <Box on={allOn} label={t("selectAll")} onClick={() => setSelected(allOn ? new Set() : new Set(lines.map((l) => l.ticketId)))} />}</div>
                {[
                  [t("cols.number"), "w-[118px] shrink-0"],
                  [t("cols.title"), "flex-1 min-w-0"],
                  [t("cols.kind"), "w-[100px] shrink-0"],
                  [t("cols.mou"), "w-[140px] shrink-0"],
                  [t("cols.md"), "w-[90px] shrink-0"],
                  [t("cols.note"), "w-[320px] shrink-0"],
                ].map(([l, w]) => (
                  <div key={l} role="columnheader" className={`flex h-full items-center px-[12px] ${w}`}>
                    <span className="truncate text-[11px] font-bold uppercase tracking-[0.4px] text-ink-2">{l}</span>
                  </div>
                ))}
              </div>
              {lines.length === 0 && <div className="px-[16px] py-[40px] text-center text-[13px] text-ink-2">{t("empty")}</div>}
              {visible.map((l, i) => {
                const on = selected.has(l.ticketId);
                const editableNote = canEdit && on && (l.itemId != null || !draft);
                return (
                  <div key={l.ticketId} role="row" className={`-mb-[0.5px] flex min-h-[64.5px] w-full items-stretch border-b border-line-2 ${i % 2 ? "bg-[#FCFCFD]" : "bg-surface"} ${on ? "" : "opacity-60"}`}>
                    <div className="flex w-[44px] shrink-0 items-center px-[12px]">{canEdit && <Box on={on} label={t("selectOne", { number: l.number })} onClick={() => toggle(l.ticketId)} />}</div>
                    <div className="flex w-[118px] shrink-0 items-center px-[12px]">
                      <Link href={`/t-d03?no=${encodeURIComponent(l.number)}`} className="text-[13px] font-semibold leading-[17px] text-primary hover:underline">
                        {l.number}
                      </Link>
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-center gap-[2px] px-[12px]">
                      <span className="w-full truncate text-[13px] font-medium leading-[17px] text-ink" title={l.title}>
                        {l.title}
                      </span>
                      <span className="w-full truncate text-[11px] leading-[14px] text-ink-2">{l.module}</span>
                    </div>
                    <div className="flex w-[100px] shrink-0 items-center px-[12px]">
                      <KindPill c={l.classification} />
                    </div>
                    <div className="flex w-[140px] shrink-0 items-center px-[12px] text-[13px] text-ink">{l.mouNumber ?? "—"}</div>
                    <div className={`flex w-[90px] shrink-0 items-center px-[12px] text-[13px] text-ink ${l.mandays != null ? "font-bold" : ""}`}>{l.mandays != null ? t("md", { value: fmtMd(l.mandays) }) : "—"}</div>
                    <div className="flex w-[320px] shrink-0 items-center px-[12px] py-[8px]">
                      {editableNote ? (
                        <textarea
                          aria-label={t("noteLabel", { number: l.number })}
                          rows={2}
                          value={notes[l.ticketId] ?? ""}
                          onChange={(e) => setNotes((n) => ({ ...n, [l.ticketId]: e.target.value }))}
                          placeholder={t("notePh")}
                          className="w-full resize-none rounded-[8px] bg-transparent px-[8px] py-[4px] text-[12px] leading-[17px] text-ink-2 outline outline-offset-[-0.5px] outline-transparent hover:outline-line focus:bg-surface focus:text-ink focus:outline-primary"
                        />
                      ) : (
                        <span className="line-clamp-3 text-[12px] leading-[17px] text-ink-2" title={l.note}>
                          {l.note || "—"}
                          {canEdit && on && l.itemId == null && draft ? <span className="text-ink-3"> · {t("editableAfterSave")}</span> : null}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex py-[12px] px-[16px] items-center max-w-full">
            <div className="text-[12px] text-ink-2 font-normal">
              {draft && candidates ? t("chosenOfMore", { chosen: chosen.length, total: lines.length, count: candidates }) : t("chosenOf", { chosen: chosen.length, total: lines.length })}
            </div>
          </div>
        </Card>

        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col max-w-full">
          <Card as="div" className="flex-1 h-fit gap-[10px] max-xl:w-full min-w-0">
            <div className="text-[15px] text-ink font-bold">{t("onPublish")}</div>
            {[
              t("step1", { count: chosen.length }),
              bugs ? t("step2Bug", { md: fmtMd(crMd) }) : t("step2", { md: fmtMd(crMd) }),
              t("step3"),
              t("step4"),
            ].map((x) => (
              <div key={x} className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
                <div className="text-[13px] leading-[20px] flex-1 text-ink-2 font-normal">{x}</div>
              </div>
            ))}
          </Card>
          <Card as="div" className="max-w-[420px] h-fit gap-[12px] max-xl:w-full min-w-0">
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">{t("docTitle")}</div>
            {draft ? (
              <a href={`/api/releases/${draft.id}/pdf`} target="_blank" rel="noreferrer" className="flex w-full items-center gap-[10px] rounded-[10px] px-[12px] py-[10px] outline outline-offset-[-0.5px] outline-line hover:bg-canvas">
                <FileTextIcon className="size-[18px] text-ink-2" />
                <span className="flex flex-col">
                  <span className="text-[13px] font-semibold text-ink">{t("preview")}</span>
                  <span className="text-[11px] text-ink-2">{t("previewHint")}</span>
                </span>
              </a>
            ) : (
              <p className="text-[12px] leading-[18px] text-ink-2">{t("noDraftHint")}</p>
            )}
          </Card>
        </div>
      </div>
      {/* Sticky Action Bar */}
      {(canEdit || canPublish) && (
        <div className="sticky bottom-0 z-20 w-full h-fit shrink-0 flex flex-wrap gap-[12px] py-[16px] px-[32px] items-center bg-surface border-t border-line -mt-[0.5px] max-w-full max-md:px-[16px]">
          <div className="text-[13px] text-ink-2 font-normal">{t("deployHint")}</div>
          <div className="flex-1 h-[1px] flex items-start" />
          {draft && canDelete && (
            <ConfirmButton
              className={buttonClass("ghost", "md", "px-[14px] text-danger-dark hover:bg-primary-tint hover:text-danger-dark")}
              spec={{ icon: Trash2Icon, tone: "danger", title: t("deleteTitle", { version: draft.version }), description: t("deleteDesc"), confirm: t("deleteConfirm"), confirmIcon: Trash2Icon }}
              onConfirm={() => del.call(draft.id)}
            >
              <Trash2Icon className="size-[16px]" /> {t("deleteButton")}
            </ConfirmButton>
          )}
          {canEdit && (
            <Button variant="secondary" disabled={!valid} loading={busy} onClick={onSave} className="disabled:opacity-50">
              {t("saveDraft")}
            </Button>
          )}
          {canPublish && (
            <>
              <Button icon={RocketIcon} disabled={busy || !valid} onClick={() => setPublishOpen(true)} className="h-[46px]">
                {t("publish")}
              </Button>
              <ConfirmDialog
                open={publishOpen}
                onClose={() => setPublishOpen(false)}
                onConfirm={onPublish}
                spec={{
                  icon: RocketIcon,
                  tone: "success",
                  title: t("publishTitle", { version: version.trim() || "release" }),
                  description: t("publishDesc", { count: chosen.length, md: fmtMd(crMd) }),
                  body: (
                    <ul className="flex max-h-[220px] flex-col gap-[6px] overflow-y-auto rounded-[12px] bg-canvas p-[12px] text-[13px]">
                      {chosen.map((l) => (
                        <li key={l.ticketId} className="flex items-center gap-[8px]">
                          <span className="font-semibold text-primary">{l.number}</span>
                          <span className="min-w-0 flex-1 truncate text-ink">
                            {l.module} – {l.title}
                          </span>
                          <span className="text-[11px] text-ink-2">{l.classification === "CR" && l.mandays != null ? t("crMd", { md: fmtMd(l.mandays) }) : L.classification(l.classification)}</span>
                        </li>
                      ))}
                    </ul>
                  ),
                  ack: t("publishAck"),
                  confirm: t("publishConfirm"),
                  confirmIcon: RocketIcon,
                }}
              />
            </>
          )}
        </div>
      )}
    </>
  );
}

/** Tombol hapus draft di Daftar Release. */
export function DeleteReleaseButton({ id, version }: { id: number; version: string }) {
  const t = useTranslations("docs.release");
  const del = useAction(deleteReleaseAction, { success: t("deleted", { version }) });
  return (
    <ConfirmButton
      className="flex size-[28px] shrink-0 items-center justify-center rounded-[6px] bg-primary-tint text-primary-hover hover:brightness-95"
      spec={{ icon: Trash2Icon, tone: "danger", title: t("deleteTitle", { version }), description: t("deleteDesc"), confirm: t("deleteConfirm"), confirmIcon: Trash2Icon }}
      onConfirm={() => del.call(id)}
    >
      <Trash2Icon className="size-[14px] shrink-0" aria-label={t("deleteAria", { version })} />
    </ConfirmButton>
  );
}
