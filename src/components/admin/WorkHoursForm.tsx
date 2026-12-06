"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Clock3Icon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { deleteHolidayAction, saveHolidayAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { Card as UiCard } from "@/components/ui/card";
import { Card, SaveBar, StaticBox, Toggle, useSettingForm } from "@/components/admin/settings-ui";
import { useFmt } from "@/i18n/format";
import { fmtDate } from "@/lib/labels";
import type { Settings } from "@/lib/settings-schema";

/** Tab Jam Kerja (T-D11b): hari & jam kerja (satu rentang jam untuk semua hari aktif) + master hari libur. */
const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;
const TIME_BOX = "w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text";
const OFF_BOX = "w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[8px]";

export function WorkHoursForm({ initial, canUpdate }: { initial: Settings["workHours"]; canUpdate: boolean }) {
  const t = useTranslations("admin.workHours");
  const tu = useTranslations("admin.ui");
  const f = useSettingForm("workHours", initial);
  const w = f.value;
  const ro = !canUpdate;
  const valid = w.days.length > 0 && /^\d{2}:\d{2}$/.test(w.start) && /^\d{2}:\d{2}$/.test(w.end) && w.start < w.end;
  const toggleDay = (d: number, on: boolean) => f.patch({ days: on ? [...new Set([...w.days, d])].sort() : w.days.filter((x) => x !== d) });
  const time = (k: "start" | "end", label: string) => (
    <label className={TIME_BOX}>
      <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
      <input type="time" aria-label={label} value={w[k]} disabled={ro} onChange={(e) => f.patch({ [k]: e.target.value } as Partial<typeof w>)} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none [&::-webkit-calendar-picker-indicator]:hidden" />
    </label>
  );
  return (
    <>
      <Card title={t("daysTitle")} subtitle={t("daysHint")}>
        {DAYS.map((d) => {
          const name = t(`days.d${d}`);
          const on = w.days.includes(d);
          return (
            <div key={d} className={`w-full max-w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center ${d < 7 ? "border-b border-line-2 -mb-[0.5px]" : ""}`}>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{name}</div>
              </div>
              <Toggle label={name} checked={on} disabled={ro} onChange={(v) => toggleDay(d, v)} />
              {on ? (
                <>
                  {time("start", t("startOf", { day: name }))}
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{tu("until")}</div>
                  {time("end", t("endOf", { day: name }))}
                </>
              ) : (
                <>
                  <div className={OFF_BOX}>
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">—</div>
                  </div>
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{tu("until")}</div>
                  <div className={OFF_BOX}>
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">—</div>
                  </div>
                </>
              )}
            </div>
          );
        })}
        {!valid && <div className="pt-[8px] text-[12px] text-primary">{t("invalid")}</div>}
      </Card>
      <Card title={t("timezone")}>
        <div className="w-full h-fit shrink-0 flex gap-[16px] py-[14px] items-center">
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{t("systemTimezone")}</div>
            <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">{t("systemTimezoneHint")}</div>
          </div>
          <StaticBox width={260}>WIB (UTC+7) · Asia/Jakarta</StaticBox>
        </div>
      </Card>
      <SaveBar canSave={canUpdate} dirty={f.dirty} pending={f.pending} disabled={!valid} onReset={f.reset} onSave={() => f.save()} />
    </>
  );
}

// ---------------------------------------------------------------------------

export type Holiday = { date: string; name: string };

const isCutiBersama = (name: string) => /cuti bersama|collective leave/i.test(name);

export function HolidayList({ holidays, canUpdate }: { holidays: Holiday[]; canUpdate: boolean }) {
  const t = useTranslations("admin.holidays");
  const tu = useTranslations("admin.ui");
  const del = useAction(deleteHolidayAction, { success: t("deletedToast"), description: tu("auditLogged") });
  return (
    <UiCard as="div" id="hari-libur" className="h-fit shrink-0 gap-0 px-[24px] py-[16px] scroll-mt-[90px]">
      <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
          <div className="text-[15px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">{t("hint")}</div>
        </div>
        {canUpdate && <HolidayDialog />}
      </div>
      {holidays.length === 0 && <div className="py-[14px] text-[13px] text-ink-3">{t("empty")}</div>}
      {holidays.map((h, i) => {
        const cb = isCutiBersama(h.name);
        return (
          <div key={h.date} className={`w-full max-w-[720px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] items-center ${i < holidays.length - 1 ? "border-b border-line-2 -mb-[0.5px]" : ""}`}>
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{fmtDate(h.date)}</div>
              <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal truncate">{h.name}</div>
            </div>
            <Badge tone={cb ? "yellow" : "blue"} size="sm" dot>
              {cb ? t("collective") : t("national")}
            </Badge>
            {canUpdate && (
              <>
                <HolidayDialog holiday={h} />
                <ConfirmButton
                  className="size-[32px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[8px] text-left hover:brightness-95"
                  spec={{ icon: Trash2Icon, tone: "danger", title: t("deleteTitle", { date: fmtDate(h.date) }), description: t("deleteDesc", { name: h.name }), confirm: tu("delete"), confirmIcon: Trash2Icon }}
                  onConfirm={() => del.call(h.date)}
                >
                  <Trash2Icon aria-label={tu("delete")} className="size-[14px] shrink-0 text-primary-hover" />
                </ConfirmButton>
              </>
            )}
          </div>
        );
      })}
    </UiCard>
  );
}

const FIELD = "h-[40px] w-full rounded-[10px] bg-surface px-[12px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary";

function HolidayDialog({ holiday }: { holiday?: Holiday }) {
  const t = useTranslations("admin.holidays");
  const tu = useTranslations("admin.ui");
  const tc = useTranslations("common");
  const fmt = useFmt();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(holiday?.date ?? "");
  const [name, setName] = useState(holiday?.name ?? "");
  const save = useAction(saveHolidayAction, { success: holiday ? t("updatedToast") : t("addedToast"), description: tu("auditLogged") });
  const remove = useAction(deleteHolidayAction, { refresh: false });
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && name.trim().length >= 3;
  return (
    <>
      {holiday ? (
        <button type="button" aria-label={tu("edit")} onClick={() => setOpen(true)} className="size-[32px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px] text-left hover:brightness-95">
          <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
        </button>
      ) : (
        <Button
          size="sm"
          icon={PlusIcon}
          onClick={() => {
            setDate("");
            setName("");
            setOpen(true);
          }}
        >
          {tu("add")}
        </Button>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} label={holiday ? t("editTitle") : t("addTitle")}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!valid) return;
            // Tanggal adalah kunci: bila tanggal diganti, simpan yang baru lalu hapus yang lama.
            const res = await save.call({ date, name: name.trim() });
            if (res.ok && holiday && holiday.date !== date) await remove.call(holiday.date);
            if (res.ok) setOpen(false);
          }}
          className="flex w-full max-w-[420px] flex-col gap-[14px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]"
        >
          <h2 className="text-[17px] font-bold text-ink">{holiday ? t("editTitle") : t("addTitle")}</h2>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("date")}
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={FIELD} />
            {date && <span className="text-[12px] font-normal text-ink-2">{fmt.longDate(date)}</span>}
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("name")}
            <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} placeholder={t("namePlaceholder")} className={FIELD} />
            <span className="text-[12px] font-normal text-ink-2">{t("nameHint")}</span>
          </label>
          <div className="flex justify-end gap-[10px]">
            <DialogClose className={buttonClass("secondary", "md")}>{tc("cancel")}</DialogClose>
            <Button type="submit" disabled={!valid || save.pending} className="disabled:opacity-50">
              {tc("save")}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
