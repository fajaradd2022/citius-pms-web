"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CalendarIcon, CheckIcon, LoaderCircleIcon, RocketIcon, Trash2Icon } from "lucide-react";
import { createReleaseAction, deleteReleaseAction, publishReleaseAction, updateReleaseAction } from "@/app/actions/work";
import { ConfirmButton, ConfirmDialog, InfoRow } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { ActionResult } from "@/lib/action-result";
import { useLabels } from "@/i18n/labels";

export type ReleaseTicket = { id: number; number: string; title: string; classification: string | null };
export type ReleaseDraft = { id: number; version: string; releaseDate: string | null; summary: string; ticketIds: number[] };

const FIELD = "w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text";

function TypeBadge({ c }: { c: string | null }) {
  const L = useLabels();
  const cr = c === "CR";
  return (
    <Badge tone={cr ? "blue" : "red"} size="sm" className={cr ? undefined : "text-danger-dark"}>
      {L.classification(c)}
    </Badge>
  );
}

/**
 * Form Buat / Lanjutkan Release (PRD §11.3): versi, tanggal, pilih tiket Menunggu Rilis, Simpan draft, Publish Rilis
 * (wajib centang "Sudah di-deploy ke server produksi" - PRD §12.8). Tiket yang masih UAT tampil nonaktif.
 */
export function ReleaseEditor({
  draft,
  available,
  inUat,
  today,
  canSave,
  canPublish,
  canDelete,
}: {
  draft: (ReleaseDraft & { tickets: ReleaseTicket[] }) | null;
  /** Tiket Menunggu Rilis yang belum masuk Release mana pun. */
  available: ReleaseTicket[];
  inUat: ReleaseTicket[];
  today: string;
  canSave: boolean;
  canPublish: boolean;
  canDelete: boolean;
}) {
  const t = useTranslations("teamMobile.release");
  const tr = t;
  const router = useRouter();
  const [version, setVersion] = useState(draft?.version ?? "");
  const [date, setDate] = useState(draft?.releaseDate ?? today);
  const [summary, setSummary] = useState(draft?.summary ?? "");
  const [picked, setPicked] = useState<number[]>(draft?.ticketIds ?? []);
  const [publishOpen, setPublishOpen] = useState(false);
  const tickets = [...(draft?.tickets ?? []), ...available.filter((t) => !draft?.ticketIds.includes(t.id))];
  const editable = !draft || canSave;

  const create = useAction(createReleaseAction, { refresh: false });
  const update = useAction(updateReleaseAction, { refresh: false });
  const publish = useAction(publishReleaseAction, {
    success: (d) => t("published", { version: d.version }),
    description: (d) => (d.consumed ? t("publishedDescCredit", { count: d.tickets, md: d.consumed }) : t("publishedDesc", { count: d.tickets })),
    refresh: false,
    onSuccess: (d) => router.push(`/t-m11?v=${encodeURIComponent(d.version)}`),
  });
  const remove = useAction(deleteReleaseAction, { success: t("deleted"), refresh: false, onSuccess: () => router.push("/t-m11") });
  const pending = create.pending || update.pending || publish.pending;
  const toggle = (id: number) => editable && setPicked((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]));

  /** Simpan perubahan (buat baru / ubah draft) → id release. */
  const save = async (): Promise<ActionResult<{ id: number; version: string }>> => {
    if (!version.trim()) {
      toast(t("versionRequired"), { tone: "error" });
      return { ok: false, error: "version" };
    }
    if (!draft) return create.call({ version: version.trim(), releaseDate: date || undefined, summary: summary.trim(), ticketIds: picked });
    if (!canSave) return { ok: true, data: { id: draft.id, version: draft.version } };
    const add = picked.filter((id) => !draft.ticketIds.includes(id));
    const rem = draft.ticketIds.filter((id) => !picked.includes(id));
    const res = await update.call(draft.id, {
      version: version.trim() !== draft.version ? version.trim() : undefined,
      releaseDate: date || undefined,
      summary: summary.trim(),
      addTicketIds: add.length ? add : undefined,
      removeTicketIds: rem.length ? rem : undefined,
    });
    return res.ok ? { ok: true, data: { id: draft.id, version: version.trim() } } : res;
  };

  const saveDraft = async () => {
    const res = await save();
    if (!res.ok) return;
    toast(t("draftSaved"), { tone: "success", description: t("draftSavedDesc", { version: res.data.version, count: picked.length }) });
    if (!draft || res.data.version !== draft.version) router.replace(`/t-m12?v=${encodeURIComponent(res.data.version)}`);
    else router.refresh();
  };

  const doPublish = async () => {
    const res = await save();
    if (!res.ok) return res;
    const out = await publish.call(res.data.id, true);
    // Draft baru sudah tersimpan walau publish gagal → lanjutkan di URL draft agar tidak dibuat dua kali.
    if (!out.ok && (!draft || res.data.version !== draft.version)) router.replace(`/t-m12?v=${encodeURIComponent(res.data.version)}`);
    return out;
  };

  return (
    <>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <label htmlFor="rel-version" className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{t("version")}</div>
            <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
          </label>
          <div className={FIELD}>
            <input id="rel-version" type="text" value={version} disabled={!editable} onChange={(e) => setVersion(e.target.value)} placeholder={t("versionPlaceholder")} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 disabled:text-ink-2" />
          </div>
        </div>
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <label htmlFor="rel-date" className="text-[13px] text-ink font-semibold whitespace-nowrap">
            {t("date")}
          </label>
          <div className={FIELD}>
            <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
            <input id="rel-date" type="date" value={date} disabled={!editable} onChange={(e) => setDate(e.target.value)} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 disabled:text-ink-2" />
          </div>
        </div>
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <label htmlFor="rel-summary" className="text-[13px] text-ink font-semibold whitespace-nowrap">
            {t("summary")}
          </label>
          <div className={`${FIELD} h-fit py-[10px]`}>
            <textarea id="rel-summary" rows={2} value={summary} disabled={!editable} onChange={(e) => setSummary(e.target.value)} placeholder={t("summaryPlaceholder")} className="text-[14px] leading-[20px] min-w-0 flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3 disabled:text-ink-2" />
          </div>
        </div>
        <div className="text-[14px] text-ink font-bold">{t("tickets", { count: picked.length })}</div>
        {tickets.length === 0 && (
          <div className="w-full rounded-[12px] bg-surface px-[14px] py-[16px] text-[13px] text-ink-2 outline outline-line outline-offset-[-0.5px]">{t("noTickets")}</div>
        )}
        {tickets.map((t) => {
          const on = picked.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              aria-label={`${t.number} ${t.title}`}
              disabled={!editable}
              onClick={() => toggle(t.id)}
              className={`w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-center bg-surface outline outline-offset-[-0.5px] rounded-[12px] text-left ${on ? "outline-primary" : "outline-line"}`}
            >
              <span className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] outline-[1.5px] outline-offset-[-0.75px] transition-colors ${on ? "bg-primary outline-primary" : "bg-surface outline-line-strong"}`}>
                <CheckIcon className={`size-[70%] text-white transition-transform ${on ? "scale-100" : "scale-0"}`} strokeWidth={3} />
              </span>
              <span className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <span className={`text-[11px] font-bold whitespace-nowrap ${on ? "text-primary" : "text-ink-2"}`}>{t.number}</span>
                <span className="text-[13px] leading-[18px] w-full text-ink font-medium">{t.title}</span>
              </span>
              <TypeBadge c={t.classification} />
            </button>
          );
        })}
        {inUat.map((t) => (
          <div key={t.id} className="w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <span aria-hidden className="size-[18px] shrink-0 rounded-[5px] bg-surface outline-[1.5px] outline-offset-[-0.75px] outline-line-strong" />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[11px] text-ink-3 font-bold whitespace-nowrap">{t.number}</div>
              <div className="text-[13px] leading-[18px] w-full text-ink-3 font-medium">{t.title}</div>
            </div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{tr("stillUat")}</div>
          </div>
        ))}
        {draft && canDelete && (
          <ConfirmButton
            spec={{
              icon: Trash2Icon,
              tone: "danger",
              title: t("deleteTitle", { version: draft.version }),
              description: t("deleteDesc"),
              confirm: t("deleteDraft"),
            }}
            onConfirm={() => remove.call(draft.id)}
            className={buttonClass("ghost", "sm", "gap-[6px] self-center py-[8px] text-primary hover:bg-primary-tint hover:text-primary")}
          >
            <Trash2Icon className="size-[14px]" /> {t("deleteDraft")}
          </ConfirmButton>
        )}
      </div>
      <div className="w-full flex-1 flex items-start" />
      {/* Sticky Footer */}
      {(editable || canPublish) && (
        <div className="mt-auto sticky bottom-0 z-20 w-full h-fit shrink-0 flex gap-[10px] pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line">
          {editable && (
            <Button variant="secondary" size="lg" disabled={pending || (!draft && !picked.length)} onClick={saveDraft} className="flex-1 min-w-0">
              {(create.pending || update.pending) && !publishOpen && <LoaderCircleIcon className="size-[16px] animate-spin" />}
              {t("saveDraft")}
            </Button>
          )}
          {canPublish && (
            <Button
              size="lg"
              icon={RocketIcon}
              iconClassName="size-[16px]"
              aria-haspopup="dialog"
              disabled={pending || !picked.length || !version.trim()}
              onClick={() => setPublishOpen(true)}
              className="flex-1 min-w-0"
            >
              {t("publish")}
            </Button>
          )}
        </div>
      )}
      <ConfirmDialog
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        onConfirm={doPublish}
        spec={{
          icon: RocketIcon,
          tone: "danger",
          title: t("publishTitle", { version: version.trim() || "Release" }),
          description: t("publishDesc"),
          body: (
            <div className="flex flex-col gap-[6px] rounded-[10px] bg-canvas p-[12px]">
              <InfoRow label={t("ticketCount")} value={picked.length} />
              <InfoRow label="CR" value={tickets.filter((t) => picked.includes(t.id) && t.classification === "CR").length} />
              <InfoRow label="Bug" value={tickets.filter((t) => picked.includes(t.id) && t.classification === "BUG").length} />
            </div>
          ),
          ack: t("ack"),
          confirm: t("publish"),
          confirmIcon: RocketIcon,
        }}
      />
    </>
  );
}
