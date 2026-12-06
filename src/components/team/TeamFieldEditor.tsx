"use client";

import { useState } from "react";
import { LoaderCircleIcon, LockIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAction } from "@/components/app/use-action";
import { Button } from "@/components/ui/button";
import { updateTeamFieldsAction } from "@/app/actions/tickets";

/** Kotak "Analisis Developer" (internal, L3) - tampilan mockup kuning dengan tombol Ubah. */
export function AnalysisEditor({ ticketId, value, canEdit }: { ticketId: number; value: string | null; canEdit: boolean }) {
  const t = useTranslations("team.analysis");
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value ?? "");
  const { call, pending } = useAction(updateTeamFieldsAction, { success: t("saved"), onSuccess: () => setEditing(false) });
  return (
    <section id="analisis" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[18px] items-start bg-[#FFFBEB] outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[12px] max-w-full scroll-mt-[90px]">
      <div className="w-full h-fit shrink-0 flex gap-[8px] items-center max-w-full flex-wrap">
        <LockIcon className="size-[14px] shrink-0 text-warning-dark" />
        <h2 className="text-[12px] text-warning-dark font-bold">{t("title")}</h2>
        <div className="flex-1 h-[1px] flex items-start" />
        {canEdit && !editing && (
          <button type="button" onClick={() => setEditing(true)} className="text-[12px] text-primary font-semibold whitespace-nowrap hover:underline">
            {t("edit")}
          </button>
        )}
      </div>
      {editing ? (
        <>
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder={t("placeholder")}
            aria-label={t("label")}
            className="w-full resize-y rounded-[10px] bg-surface p-[12px] text-[13px] leading-[20px] text-ink outline outline-offset-[-0.5px] outline-[#FDE68A] focus:outline-warning-dark"
          />
          <div className="flex w-full justify-end gap-[8px]">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setText(value ?? "");
                setEditing(false);
              }}
              className="rounded-[8px] hover:bg-surface"
            >
              {t("cancel")}
            </Button>
            <Button size="sm" loading={pending} onClick={() => call(ticketId, { developerAnalysis: text.trim() || null })} className="gap-[6px] rounded-[8px] disabled:opacity-60">
              {t("save")}
            </Button>
          </div>
        </>
      ) : (
        <p className="whitespace-pre-wrap text-[13px] leading-[20px] w-full text-ink font-normal">{value || <span className="text-ink-3">{t("empty")}</span>}</p>
      )}
    </section>
  );
}

/** Nilai Acuan Baseline / CR di kartu Tautan - L2 (Setujui klasifikasi) bisa mengubah inline. */
export function BaselineEditor({ ticketId, value, canEdit }: { ticketId: number; value: string | null; canEdit: boolean }) {
  const t = useTranslations("team.baseline");
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value ?? "");
  const { call, pending } = useAction(updateTeamFieldsAction, { success: t("saved"), onSuccess: () => setEditing(false) });
  if (!editing)
    return canEdit ? (
      <button type="button" onClick={() => setEditing(true)} title={t("editTitle")} className={`max-w-[200px] truncate text-[13px] font-semibold hover:text-primary ${value ? "text-ink" : "text-ink-3"}`}>
        {value || t("fill")}
      </button>
    ) : (
      <span className={`max-w-[200px] truncate text-[13px] font-semibold ${value ? "text-ink" : "text-ink-3"}`}>{value || "—"}</span>
    );
  return (
    <form
      className="flex items-center gap-[6px]"
      onSubmit={(e) => {
        e.preventDefault();
        call(ticketId, { baselineRef: text.trim() || null });
      }}
    >
      <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Baseline v1.0 – SLP §3.2" aria-label={t("label")} className="h-[30px] w-[170px] rounded-[8px] bg-surface px-[8px] text-[12px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary" />
      <Button type="submit" size="sm" disabled={pending} className="rounded-[8px] px-[8px] py-[5px] text-[12px] disabled:opacity-60">
        {pending ? <LoaderCircleIcon className="size-[12px] animate-spin" /> : t("save")}
      </Button>
    </form>
  );
}
