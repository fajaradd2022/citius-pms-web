"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CalendarIcon, LoaderCircleIcon, XIcon } from "lucide-react";
import { updateMouItemAction } from "@/app/actions/work";
import { useAction } from "@/components/app/use-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { useFmt } from "@/i18n/format";
import { useTeamText } from "@/components/team-mobile/useTeamText";

export type MouItem = {
  id: number;
  ticketNumber: string;
  title: string;
  module: string;
  scope: string;
  outOfScope: string | null;
  mandays: number | null;
  scheduleStart: string | null;
  scheduleEnd: string | null;
};

const BOX = "w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface rounded-[10px]";
const BOX_EDIT = `${BOX} outline outline-line outline-offset-[-0.5px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text`;
const BOX_TODO = `${BOX} outline-[2px] outline-primary outline-offset-[-1px]`;

function mouItemState(i: MouItem): "done" | "scope" | "l3" {
  if (!i.scope.trim()) return "scope";
  if (i.mandays == null || !i.scheduleStart || !i.scheduleEnd) return "l3";
  return "done";
}

/**
 * Kartu item CR di Detail MoU (PRD §11.1 tabel "Isi MoU"): ruang lingkup = L2 (izin MoU → Buat),
 * mandays & jadwal = L3 (izin MoU → Ubah). Disimpan per kolom saat selesai diisi.
 */
export function MouItemEditor({ item, editScope, editMandays }: { item: MouItem; editScope: boolean; editMandays: boolean }) {
  const t = useTranslations("teamMobile.mouItem");
  const tc = useTranslations("common");
  const f = useFmt();
  const tt = useTeamText();
  const [mandays, setMandays] = useState(item.mandays == null ? "" : String(item.mandays));
  const [scope, setScope] = useState(item.scope);
  const [outOfScope, setOutOfScope] = useState(item.outOfScope ?? "");
  const [sheet, setSheet] = useState(false);
  const [start, setStart] = useState(item.scheduleStart ?? "");
  const [end, setEnd] = useState(item.scheduleEnd ?? "");
  // Nilai terakhir yang tersimpan di server (prop baru tiba setelah router.refresh selesai).
  const saved = useRef({ mandays: item.mandays, scope: item.scope, outOfScope: item.outOfScope ?? "" });
  const save = useAction(updateMouItemAction, { success: t("saved") });
  const schedule = useAction(updateMouItemAction, { success: t("scheduleSaved"), onSuccess: () => setSheet(false) });
  const state = mouItemState(item);

  const saveMandays = () => {
    const raw = mandays.trim().replace(",", ".");
    const next = raw === "" ? null : Number(raw);
    if (next === saved.current.mandays || (next != null && Number.isNaN(next))) return;
    const prev = saved.current.mandays;
    saved.current.mandays = next;
    save.call(item.id, { mandays: next }).then((r) => !r.ok && (saved.current.mandays = prev));
  };
  const saveText = (key: "scope" | "outOfScope", value: string) => {
    if (value === saved.current[key]) return;
    const prev = saved.current[key];
    saved.current[key] = value;
    save.call(item.id, { [key]: value }).then((r) => !r.ok && (saved.current[key] = prev));
  };
  const when = tt.range(item.scheduleStart, item.scheduleEnd);

  return (
    <Card as="div" className={cn("h-fit shrink-0 gap-[10px] p-[14px]", state !== "done" && "outline-[1.5px] outline-warning outline-offset-[-0.75px]")}>
      <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
        <Link href={`/t-m17?no=${encodeURIComponent(item.ticketNumber)}`} className="text-[12px] text-ink-2 font-bold whitespace-nowrap hover:text-primary">
          {item.ticketNumber}
        </Link>
        <div className="flex-1 h-[1px] flex items-start" />
        {save.pending && <LoaderCircleIcon className="size-[14px] animate-spin text-ink-3" />}
        <Badge tone={state === "done" ? "green" : "yellow"} size="sm" dot>
          {state === "done" ? t("complete") : state === "scope" ? t("needScope") : t("needL3")}
        </Badge>
      </div>
      <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">
        {item.module} – {item.title}
      </div>

      {/* Ruang lingkup (L2) */}
      <div className="w-full flex flex-col gap-[6px]">
        <label htmlFor={`scope-${item.id}`} className="text-[13px] text-ink font-semibold">
          {t("scope")}
        </label>
        {editScope ? (
          <textarea
            id={`scope-${item.id}`}
            rows={3}
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            onBlur={() => saveText("scope", scope)}
            placeholder={t("scopePlaceholder")}
            className="w-full resize-none rounded-[10px] bg-surface p-[10px] text-[13px] leading-[19px] text-ink outline outline-line outline-offset-[-0.5px] placeholder:text-ink-3 focus:outline-primary focus:outline-[1.5px]"
          />
        ) : (
          <p id={`scope-${item.id}`} className="whitespace-pre-wrap text-[13px] leading-[19px] text-ink-2">
            {item.scope.trim() || t("scopeEmpty")}
          </p>
        )}
        {(editScope || item.outOfScope) && (
          <>
            <label htmlFor={`oos-${item.id}`} className="text-[12px] text-ink-2 font-semibold">
              {t("outOfScope")}
            </label>
            {editScope ? (
              <textarea
                id={`oos-${item.id}`}
                rows={2}
                value={outOfScope}
                onChange={(e) => setOutOfScope(e.target.value)}
                onBlur={() => saveText("outOfScope", outOfScope)}
                placeholder={t("optional")}
                className="w-full resize-none rounded-[10px] bg-surface p-[10px] text-[13px] leading-[19px] text-ink outline outline-line outline-offset-[-0.5px] placeholder:text-ink-3 focus:outline-primary focus:outline-[1.5px]"
              />
            ) : (
              <p className="whitespace-pre-wrap text-[13px] leading-[19px] text-ink-2">{item.outOfScope}</p>
            )}
          </>
        )}
      </div>

      {/* Mandays & jadwal (L3) */}
      <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
        <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
          <label htmlFor={`md-${item.id}`} className="text-[13px] text-ink font-semibold whitespace-nowrap">
            Mandays
          </label>
          {editMandays ? (
            <label className={item.mandays == null ? `${BOX_TODO} cursor-text` : BOX_EDIT}>
              <input
                id={`md-${item.id}`}
                type="number"
                inputMode="decimal"
                min={0.5}
                step={0.5}
                value={mandays}
                onChange={(e) => setMandays(e.target.value)}
                onBlur={saveMandays}
                onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                placeholder="0"
                className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3"
              />
            </label>
          ) : (
            <div id={`md-${item.id}`} className={`${BOX} outline outline-line outline-offset-[-0.5px] bg-canvas`}>
              <div className={`text-[14px] whitespace-nowrap ${item.mandays == null ? "text-ink-3" : "text-ink"}`}>{item.mandays == null ? t("notSet") : f.mandays(item.mandays)}</div>
            </div>
          )}
        </div>
        <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
          <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{t("schedule")}</div>
          {editMandays ? (
            <button type="button" aria-haspopup="dialog" aria-label={t("scheduleOf", { number: item.ticketNumber })} onClick={() => setSheet(true)} className={`${BOX_EDIT} text-left`}>
              <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
              <span className={`text-[14px] min-w-0 flex-1 truncate ${when ? "text-ink" : "text-ink-3"}`}>{when ?? t("pickDate")}</span>
            </button>
          ) : (
            <div className={`${BOX} outline outline-line outline-offset-[-0.5px] bg-canvas`}>
              <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
              <span className={`text-[14px] min-w-0 flex-1 truncate ${when ? "text-ink" : "text-ink-3"}`}>{when ?? t("notSet")}</span>
            </div>
          )}
        </div>
      </div>

      {editMandays && (
        <Dialog open={sheet} onClose={() => setSheet(false)} variant="sheet" label={t("scheduleOf", { number: item.ticketNumber })}>
          <div className="flex w-full flex-col gap-[14px] rounded-t-[20px] bg-surface px-[16px] pt-[10px] pb-[24px]">
            <div className="mx-auto h-[4px] w-[40px] rounded-full bg-line-strong" />
            <div className="flex items-center gap-[10px]">
              <div className="min-w-0 flex-1">
                <div className="text-[16px] font-bold text-ink">{t("scheduleTitle")}</div>
                <div className="truncate text-[12px] text-ink-2">
                  {item.ticketNumber} · {item.title}
                </div>
              </div>
              <DialogClose aria-label={tc("close")} className="rounded-full p-[6px] text-ink-3 hover:bg-canvas">
                <XIcon className="size-[18px]" />
              </DialogClose>
            </div>
            <div className="flex gap-[10px]">
              <label className="flex min-w-0 flex-1 flex-col gap-[6px]">
                <span className="text-[13px] font-semibold text-ink">{t("start")}</span>
                <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="h-[44px] w-full min-w-0 rounded-[10px] bg-surface px-[10px] text-[14px] text-ink outline outline-line outline-offset-[-0.5px] focus:outline-primary" />
              </label>
              <label className="flex min-w-0 flex-1 flex-col gap-[6px]">
                <span className="text-[13px] font-semibold text-ink">{t("end")}</span>
                <input type="date" value={end} min={start || undefined} onChange={(e) => setEnd(e.target.value)} className="h-[44px] w-full min-w-0 rounded-[10px] bg-surface px-[10px] text-[14px] text-ink outline outline-line outline-offset-[-0.5px] focus:outline-primary" />
              </label>
            </div>
            {start && end && end < start && <span className="text-[12px] text-primary">{t("endBeforeStart")}</span>}
            <Button size="lg" disabled={!start || !end || end < start || schedule.pending} onClick={() => schedule.call(item.id, { scheduleStart: start, scheduleEnd: end })} className="w-full">
              {schedule.pending && <LoaderCircleIcon className="size-[16px] animate-spin" />}
              {t("saveSchedule")}
            </Button>
          </div>
        </Dialog>
      )}
    </Card>
  );
}
