"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CopyIcon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import { deleteHolidayAction, saveHolidayAction, updateSettingAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useLabels } from "@/i18n/labels";
import type { Duration, Settings, SettingsKey } from "@/lib/settings-schema";
import { Banner, CONTENT_CLASS } from "./SAHeader";
import { BTN_PRIMARY, BTN_SECONDARY, FieldLabel, Group, NumberBox, Row, SelectBox, SheetPanel, StickySave, TextBox, Toggle, parseNumberList } from "./ui";

/**
 * Form halaman edit Pengaturan SA-M07 … SA-M14 (PRD §11.7). Setiap form menyimpan satu grup lewat
 * `updateSettingAction(key, value)` - server memvalidasi (zod) & mencatat Audit Log (nilai lama → baru).
 */

function useSaveSetting<K extends SettingsKey>(key: K) {
  const t = useTranslations("sa");
  const a = useAction(updateSettingAction, { success: t("settingSaved"), description: t("auditNoted") });
  return { save: (value: Settings[K]) => a.call(key, value), pending: a.pending };
}

const pos = (n: number | "") => typeof n === "number" && Number.isFinite(n) && n > 0;
const num = (n: number | "") => (n === "" ? 0 : n);

/** Pesan galat kecil di bawah kontrol. */
function Invalid({ show, children }: { show: boolean; children?: React.ReactNode }) {
  const t = useTranslations("sa");
  return show ? <div className="w-full text-[12px] text-primary">{children ?? t("invalidPositive")}</div> : null;
}

// ---------------------------------------------------------------------------
// SA-M07 · SLA
// ---------------------------------------------------------------------------

type DurationDraft = { value: number | ""; unit: Duration["unit"] };

export function SlaForm({ initial }: { initial: Settings["sla"] }) {
  const t = useTranslations("SAM07");
  const L = useLabels();
  const UNIT_OPTIONS = [
    { value: "hours" as const, label: t("unit.hours") },
    { value: "days" as const, label: t("unit.days") },
  ];
  const MIN_UNIT_OPTIONS = [
    { value: "minutes" as const, label: t("unit.minutes") },
    { value: "hours" as const, label: t("unit.hours") },
  ];
  const { save, pending } = useSaveSetting("sla");
  const hoursFirst = initial.responseMinutes % 60 === 0;
  const [resp, setResp] = useState<{ value: number | ""; unit: "minutes" | "hours" }>({ value: hoursFirst ? initial.responseMinutes / 60 : initial.responseMinutes, unit: hoursFirst ? "hours" : "minutes" });
  const [reminder, setReminder] = useState<number | "">(initial.responseReminderMinutes);
  const [classify, setClassify] = useState<number | "">(initial.classifyDays);
  const [draft, setDraft] = useState<number | "">(initial.mouDraftDays);
  const [sign, setSign] = useState<number | "">(initial.mouSignDays);
  const [uat, setUat] = useState<number | "">(initial.uatDays);
  const [confirm, setConfirm] = useState<number | "">(initial.confirmDays);
  const [signRem, setSignRem] = useState(initial.mouSignReminders.join(", "));
  const [uatRem, setUatRem] = useState(initial.uatReminders.join(", "));
  const [bug, setBug] = useState<Record<"CRITICAL" | "HIGH" | "NORMAL", DurationDraft>>({ CRITICAL: initial.bugFix.CRITICAL, HIGH: initial.bugFix.HIGH, NORMAL: initial.bugFix.NORMAL });
  const [configured, setConfigured] = useState(initial.bugFix.configured);

  const respMinutes = resp.unit === "hours" ? num(resp.value) * 60 : num(resp.value);
  const reminderOk = pos(reminder) && Number.isInteger(reminder) && num(reminder) < respMinutes;
  const valid =
    pos(resp.value) && Number.isInteger(respMinutes) && reminderOk && [classify, draft, sign, uat, confirm].every(pos) && Object.values(bug).every((d) => pos(d.value));

  const submit = () =>
    save({
      responseMinutes: respMinutes,
      responseReminderMinutes: num(reminder),
      classifyDays: num(classify),
      bugFix: {
        CRITICAL: { value: num(bug.CRITICAL.value), unit: bug.CRITICAL.unit },
        HIGH: { value: num(bug.HIGH.value), unit: bug.HIGH.unit },
        NORMAL: { value: num(bug.NORMAL.value), unit: bug.NORMAL.unit },
        configured,
      },
      mouDraftDays: num(draft),
      mouSignDays: num(sign),
      mouSignAction: initial.mouSignAction,
      uatDays: num(uat),
      uatAction: initial.uatAction,
      confirmDays: num(confirm),
      mouSignReminders: parseNumberList(signRem),
      uatReminders: parseNumberList(uatRem),
    });

  const dayRow = (title: string, hint: string | undefined, v: number | "", set: (n: number | "") => void) => (
    <Row title={title} hint={hint}>
      <NumberBox label={title} value={v} onChange={set} step={0.5} className="w-[110px] shrink-0" />
      <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
        <div className="text-[14px] text-ink-2 font-normal whitespace-nowrap">{t("unit.days")}</div>
      </div>
      <Invalid show={!pos(v)} />
    </Row>
  );

  return (
    <>
      <div className={CONTENT_CLASS}>
        <Banner>{t("banner")}</Banner>
        <Group title={t("stages")}>
          <Row title={t("response")} hint={t("responseHint")}>
            <NumberBox label={t("response")} value={resp.value} onChange={(value) => setResp({ ...resp, value })} className="w-[110px] shrink-0" />
            <SelectBox label={t("responseUnit")} value={resp.unit} onChange={(unit) => setResp({ ...resp, unit })} options={MIN_UNIT_OPTIONS} />
            <Invalid show={!pos(resp.value) || !Number.isInteger(respMinutes)} />
          </Row>
          <Row title={t("reminder")} hint={t("reminderHint")}>
            <NumberBox label={t("reminder")} value={reminder} onChange={setReminder} suffix={t("unit.minutesShort")} />
            <Invalid show={!reminderOk}>{t("reminderInvalid", { minutes: respMinutes })}</Invalid>
          </Row>
          {dayRow(t("classify"), undefined, classify, setClassify)}
          {dayRow(t("mouDraft"), undefined, draft, setDraft)}
          {dayRow(t("mouSign"), t("mouSignHint"), sign, setSign)}
          {dayRow(t("uat"), t("uatHint"), uat, setUat)}
          {dayRow(t("confirm"), t("confirmHint"), confirm, setConfirm)}
        </Group>
        <Group title={t("reminders")}>
          <Row title={t("signReminder")} hint={t("signReminderHint")}>
            <TextBox label={t("signReminder")} value={signRem} onChange={setSignRem} icon={<span className="text-[13px] text-ink-3">{t("dayPrefix")}</span>} />
          </Row>
          <Row title={t("uatReminder")} hint={t("uatReminderHint")}>
            <TextBox label={t("uatReminder")} value={uatRem} onChange={setUatRem} icon={<span className="text-[13px] text-ink-3">{t("dayPrefix")}</span>} />
          </Row>
        </Group>
        <Group title={t("bugFix")}>
          {!configured && (
            <div className="w-full px-[14px] pt-[12px]">
              <Banner tone="warning">{t("bugFixWarn")}</Banner>
            </div>
          )}
          {(["CRITICAL", "HIGH", "NORMAL"] as const).map((k) => [k, L.priority(k)] as const).map(([k, label]) => (
            <Row key={k} title={label}>
              <NumberBox label={t("bugTarget", { priority: label })} value={bug[k].value} onChange={(value) => setBug({ ...bug, [k]: { ...bug[k], value } })} step={0.5} className="w-[110px] shrink-0" />
              <SelectBox label={t("bugUnit", { priority: label })} value={bug[k].unit} onChange={(unit) => setBug({ ...bug, [k]: { ...bug[k], unit } })} options={UNIT_OPTIONS} />
              <Invalid show={!pos(bug[k].value)} />
            </Row>
          ))}
          <Row title={t("configured")} hint={t("configuredHint")} end={<Toggle label={t("configured")} checked={configured} onChange={setConfigured} />} />
        </Group>
      </div>
      <StickySave onClick={submit} pending={pending} disabled={!valid} />
    </>
  );
}

// ---------------------------------------------------------------------------
// SA-M08 · Jam Kerja + hari libur
// ---------------------------------------------------------------------------

export type Holiday = { date: string; name: string };

const fmtHoliday = (iso: string) => iso.split("-").reverse().join("-");

export function WorkHoursForm({ initial, holidays, today }: { initial: Settings["workHours"]; holidays: Holiday[]; today: string }) {
  const t = useTranslations("SAM08");
  const ts = useTranslations("sa");
  const { save, pending } = useSaveSetting("workHours");
  const [days, setDays] = useState<number[]>(initial.days);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);
  const weekdays = [1, 2, 3, 4, 5];
  const allWeekdays = weekdays.every((d) => days.includes(d));
  const toggle = (list: number[], on: boolean) => setDays((cur) => [...new Set(on ? [...cur, ...list] : cur.filter((d) => !list.includes(d)))].sort((a, b) => a - b));
  const timeOk = /^\d{2}:\d{2}$/.test(start) && /^\d{2}:\d{2}$/.test(end) && start < end;
  const valid = days.length > 0 && timeOk;

  return (
    <>
      <div className={CONTENT_CLASS}>
        <Banner>{t("banner")}</Banner>
        <Group title={t("workdays")}>
          <Row title={t("monFri")} hint={!allWeekdays && weekdays.some((d) => days.includes(d)) ? t("partial") : undefined} end={<Toggle label={t("monFri")} checked={allWeekdays} onChange={(v) => toggle(weekdays, v)} />}>
            <label className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <input type="time" aria-label={t("start")} value={start} onChange={(e) => setStart(e.target.value)} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none" />
            </label>
            <label className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <input type="time" aria-label={t("end")} value={end} onChange={(e) => setEnd(e.target.value)} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none" />
            </label>
            <Invalid show={!timeOk}>{ts("timeOrder")}</Invalid>
          </Row>
          <Row title={t("sat")} end={<Toggle label={t("sat")} checked={days.includes(6)} onChange={(v) => toggle([6], v)} />} />
          <Row title={t("sun")} end={<Toggle label={t("sun")} checked={days.includes(7)} onChange={(v) => toggle([7], v)} />} />
        </Group>
        <HolidayList holidays={holidays} today={today} />
      </div>
      <StickySave onClick={() => save({ days, start, end, timezone: initial.timezone })} pending={pending} disabled={!valid} />
    </>
  );
}

function HolidayList({ holidays, today }: { holidays: Holiday[]; today: string }) {
  const t = useTranslations("SAM08");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [showPast, setShowPast] = useState(false);
  const add = useAction(saveHolidayAction, { success: t("holiday.saved"), onSuccess: () => setOpen(false) });
  const del = useAction(deleteHolidayAction, { success: t("holiday.deleted") });
  const upcoming = holidays.filter((h) => h.date >= today);
  const past = holidays.filter((h) => h.date < today);
  const shown = showPast ? [...past, ...upcoming] : upcoming;
  return (
    <>
      <Group
        title={t("holiday.group", { count: upcoming.length })}
        aside={
          past.length > 0 && (
            <button type="button" onClick={() => setShowPast((v) => !v)} className="text-[12px] font-semibold text-primary">
              {showPast ? t("holiday.hidePast") : t("holiday.showPast", { count: past.length })}
            </button>
          )
        }
      >
        {shown.length === 0 && <div className="w-full px-[14px] py-[12px] text-[13px] text-ink-2">{t("holiday.empty")}</div>}
        {shown.map((h) => (
          <div key={h.date} className={`w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center ${h.date < today ? "opacity-60" : ""}`}>
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{fmtHoliday(h.date)}</div>
              <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{h.name}</div>
            </div>
            <Badge tone={/cuti/i.test(h.name) ? "yellow" : "blue"} size="sm" dot>
              {/cuti/i.test(h.name) ? t("holiday.collective") : t("holiday.holiday")}
            </Badge>
            <ConfirmButton
              className="shrink-0 rounded-[8px] p-[6px] text-ink-3 hover:bg-canvas hover:text-primary"
              spec={{ icon: Trash2Icon, tone: "danger", title: t("holiday.deleteTitle", { date: fmtHoliday(h.date) }), description: t("holiday.deleteDesc", { name: h.name }), confirm: tc("delete") }}
              onConfirm={() => del.call(h.date)}
            >
              <Trash2Icon aria-label={t("holiday.deleteLabel", { name: h.name })} className="size-[15px]" />
            </ConfirmButton>
          </div>
        ))}
        <div className="w-full h-fit shrink-0 flex py-[12px] px-[14px]">
          <button
            type="button"
            className={BTN_SECONDARY}
            onClick={() => {
              setDate("");
              setName("");
              setOpen(true);
            }}
          >
            <PlusIcon className="size-[14px] shrink-0 text-ink" /> {t("holiday.add")}
          </button>
        </div>
      </Group>
      <Dialog open={open} onClose={() => setOpen(false)} variant="sheet" label={t("holiday.addTitle")}>
        <SheetPanel
          title={t("holiday.addTitle")}
          subtitle={t("holiday.addHint")}
          footer={
            <button type="button" className={BTN_PRIMARY} disabled={!/^\d{4}-\d{2}-\d{2}$/.test(date) || name.trim().length < 3 || add.pending} onClick={() => add.call({ date, name })}>
              {tc("save")}
            </button>
          }
        >
          <div className="flex flex-col gap-[6px]">
            <FieldLabel required>{t("holiday.date")}</FieldLabel>
            <TextBox label={t("holiday.date")} type="date" value={date} onChange={setDate} className="w-full" />
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel required>{t("holiday.name")}</FieldLabel>
            <TextBox label={t("holiday.name")} placeholder={t("holiday.namePlaceholder")} value={name} onChange={setName} className="w-full" maxLength={100} />
          </div>
        </SheetPanel>
      </Dialog>
    </>
  );
}

// ---------------------------------------------------------------------------
// SA-M09 · MoU
// ---------------------------------------------------------------------------

export function MouForm({ initial }: { initial: Settings["mou"] }) {
  const t = useTranslations("SAM09");
  const { save, pending } = useSaveSetting("mou");
  const [max, setMax] = useState<number | "">(initial.picMaxMandays);
  const [terms, setTerms] = useState(initial.terms);
  return (
    <>
      <div className={CONTENT_CLASS}>
        <Banner>{t("banner")}</Banner>
        <Group title={t("signer")}>
          <Row title={t("picMax")} hint={t("picMaxHint")}>
            <NumberBox label={t("picMax")} value={max} onChange={setMax} step={0.5} suffix="md" />
            <Invalid show={!pos(max)} />
          </Row>
        </Group>
        <Group title={t("document")}>
          <Row title={t("numberFormat")} hint={t("numberFormatHint")} end={<span className="text-[13px] font-semibold text-ink-2">MOU-YYMM-NNNN</span>} />
          <Row title={t("terms")} hint={t("termsHint")}>
            <textarea
              aria-label={t("terms")}
              rows={7}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className="w-full resize-y rounded-[10px] bg-surface p-[12px] text-[13px] leading-[19px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary"
            />
          </Row>
        </Group>
      </div>
      <StickySave onClick={() => save({ picMaxMandays: num(max), terms })} pending={pending} disabled={!pos(max)} />
    </>
  );
}

// ---------------------------------------------------------------------------
// SA-M10 · Kredit
// ---------------------------------------------------------------------------

export function CreditForm({ initial }: { initial: Settings["credit"] }) {
  const t = useTranslations("SAM10");
  const { save, pending } = useSaveSetting("credit");
  const [initialMd, setInitialMd] = useState<number | "">(initial.initialMandays);
  const [period, setPeriod] = useState(initial.period);
  const [startDate, setStartDate] = useState(initial.startDate);
  const [remainder, setRemainder] = useState(initial.remainder);
  const [carryMax, setCarryMax] = useState<number | "">(initial.carryMax);
  const valid = initialMd !== "" && initialMd >= 0 && /^\d{4}-\d{2}-\d{2}$/.test(startDate) && carryMax !== "" && carryMax >= 0;
  return (
    <>
      <div className={CONTENT_CLASS}>
        <Banner>{t("banner")}</Banner>
        <Group title={t("group")}>
          <Row title={t("initial")}>
            <NumberBox label={t("initial")} value={initialMd} onChange={setInitialMd} step={0.5} suffix="md" />
          </Row>
          <Row title={t("period")} hint={t("periodHint")}>
            <SelectBox
              label={t("period")}
              value={period}
              onChange={setPeriod}
              options={[
                { value: "monthly", label: t("monthly") },
                { value: "yearly", label: t("yearly") },
              ]}
            />
            <TextBox label={t("startDate")} type="date" value={startDate} onChange={setStartDate} />
          </Row>
          <Row title={t("remainder")}>
            <SelectBox
              label={t("remainder")}
              value={remainder}
              onChange={setRemainder}
              options={[
                { value: "carry", label: t("carry") },
                { value: "expire", label: t("expire") },
              ]}
            />
          </Row>
          <Row title={t("carryMax")} hint={remainder === "expire" ? t("carryMaxHint") : undefined}>
            <NumberBox label={t("carryMax")} value={carryMax} onChange={setCarryMax} step={0.5} suffix="md" disabled={remainder === "expire"} />
          </Row>
        </Group>
      </div>
      <StickySave onClick={() => save({ initialMandays: num(initialMd), period, startDate, remainder, carryMax: num(carryMax) })} pending={pending} disabled={!valid} />
    </>
  );
}

// ---------------------------------------------------------------------------
// SA-M11 · Tiket (kata kunci jenis permintaan + sinonim)
// ---------------------------------------------------------------------------

function ChipEditor({ label, values, onChange }: { label: string; values: string[]; onChange: (v: string[]) => void }) {
  const t = useTranslations("SAM11");
  const tc = useTranslations("common");
  const [text, setText] = useState("");
  const add = () => {
    const parts = text
      .split(/[,;]/)
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean);
    if (parts.length) onChange([...new Set([...values, ...parts])]);
    setText("");
  };
  return (
    <>
      <div className="w-full h-fit shrink-0 flex gap-[6px] items-start flex-wrap">
        {values.length === 0 && <span className="text-[12px] text-ink-3">{t("noKeywords")}</span>}
        {values.map((v) => (
          <span key={v} className="w-fit shrink-0 h-fit flex gap-[4px] py-[5px] pl-[10px] pr-[6px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full">
            <span className="text-[12px] text-ink font-normal whitespace-nowrap">{v}</span>
            <button type="button" aria-label={t("removeKeyword", { keyword: v })} onClick={() => onChange(values.filter((x) => x !== v))} className="rounded-full p-[1px] text-ink-3 hover:text-primary">
              <XIcon className="size-[12px]" />
            </button>
          </span>
        ))}
      </div>
      <div className="w-full flex gap-[8px]">
        <label className="flex-1 h-[38px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
          <input
            aria-label={t("addKeywordLabel", { type: label })}
            placeholder={t("addKeyword")}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            className="text-[13px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3"
          />
        </label>
        <button type="button" onClick={add} disabled={!text.trim()} className={BTN_SECONDARY}>
          <PlusIcon className="size-[14px]" /> {tc("add")}
        </button>
      </div>
    </>
  );
}

export function TicketForm({ initial }: { initial: Settings["ticket"] }) {
  const t = useTranslations("SAM11");
  const { save, pending } = useSaveSetting("ticket");
  const [kw, setKw] = useState(initial.typeKeywords);
  const [syn, setSyn] = useState<[string, string][]>(Object.entries(initial.synonyms));
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [draftDays, setDraftDays] = useState<number | "">(initial.draftExpiryDays);
  const addSyn = () => {
    const f = from.trim().toLowerCase();
    const t = to.trim().toLowerCase();
    if (!f || !t) return;
    setSyn([...syn.filter(([k]) => k !== f), [f, t]]);
    setFrom("");
    setTo("");
  };
  const valid = pos(draftDays) && Number.isInteger(draftDays);
  return (
    <>
      <div className={CONTENT_CLASS}>
        <Banner>{t("banner")}</Banner>
        <Group title={t("keywords")}>
          {(["BUG", "CR", "QUESTION"] as const).map((k) => [k, t(`type.${k}`)] as const).map(([k, label]) => (
            <Row key={k} title={label} hint={t("keywordCount", { count: kw[k].length })}>
              <ChipEditor label={label} values={kw[k]} onChange={(v) => setKw({ ...kw, [k]: v })} />
            </Row>
          ))}
        </Group>
        <Group title={t("synonyms")}>
          <Row title={t("synonymRow")} hint={t("synonymHint")}>
            <div className="w-full flex flex-col gap-[6px]">
              {syn.map(([f, to]) => (
                <div key={f} className="w-full flex items-center gap-[8px] text-[13px]">
                  <span className="rounded-full bg-canvas px-[10px] py-[4px] outline outline-line outline-offset-[-0.5px]">{f}</span>
                  <span className="text-ink-3">→</span>
                  <span className="rounded-full bg-primary-tint px-[10px] py-[4px] font-semibold text-primary-hover">{to}</span>
                  <div className="flex-1" />
                  <button type="button" aria-label={t("removeSynonym", { word: f })} onClick={() => setSyn(syn.filter(([k]) => k !== f))} className="rounded-[8px] p-[4px] text-ink-3 hover:text-primary">
                    <XIcon className="size-[14px]" />
                  </button>
                </div>
              ))}
            </div>
            <div className="w-full flex gap-[8px] items-center">
              <TextBox label={t("from")} placeholder={t("fromPlaceholder")} value={from} onChange={setFrom} />
              <span className="text-ink-3">→</span>
              <TextBox label={t("to")} placeholder={t("toPlaceholder")} value={to} onChange={setTo} />
              <button type="button" aria-label={t("addSynonym")} onClick={addSyn} disabled={!from.trim() || !to.trim()} className="size-[44px] shrink-0 flex items-center justify-center rounded-[10px] bg-surface outline outline-line outline-offset-[-0.5px] disabled:opacity-50">
                <PlusIcon className="size-[16px] text-ink" />
              </button>
            </div>
          </Row>
        </Group>
        <Group title={t("draft")}>
          <Row title={t("draftExpiry")} hint={t("draftExpiryHint")}>
            <NumberBox label={t("draftExpiry")} value={draftDays} onChange={setDraftDays} suffix={t("days")} />
            <Invalid show={!valid}>{t("draftInvalid")}</Invalid>
          </Row>
        </Group>
      </div>
      <StickySave onClick={() => save({ typeKeywords: kw, synonyms: Object.fromEntries(syn), draftExpiryDays: num(draftDays) })} pending={pending} disabled={!valid} />
    </>
  );
}

// ---------------------------------------------------------------------------
// SA-M12 · WhatsApp
// ---------------------------------------------------------------------------

export function WhatsappForm({ initial, status, testButton }: { initial: Settings["whatsapp"]; status: React.ReactNode; testButton?: React.ReactNode }) {
  const t = useTranslations("SAM12");
  const ts = useTranslations("sa");
  const { save, pending } = useSaveSetting("whatsapp");
  const [group, setGroup] = useState(initial.groupChatId);
  const [start, setStart] = useState(initial.reminderStart);
  const [end, setEnd] = useState(initial.reminderEnd);
  const [rate, setRate] = useState<number | "">(initial.rateSeconds);
  const [digest, setDigest] = useState<number | "">(initial.replyDigestMinutes);
  const groupOk = !group.trim() || /@g\.us$/.test(group.trim());
  const timeOk = start < end;
  const valid = groupOk && timeOk && pos(rate) && pos(digest) && Number.isInteger(digest);
  return (
    <>
      <div className={CONTENT_CLASS}>
        <Banner>{t("banner")}</Banner>
        <Group title={t("connection")}>
          <Row title={t("wahaStatus")} end={status} />
          <Row title={t("groupId")} hint={t("groupIdHint")}>
            <TextBox label={t("groupId")} placeholder="1203630xxxxxxxx@g.us" value={group} onChange={setGroup} />
            {testButton}
            <Invalid show={!groupOk}>{t("groupIdInvalid")}</Invalid>
          </Row>
        </Group>
        <Group title={t("schedule")}>
          <Row title={t("reminderHours")} hint={t("reminderHoursHint")}>
            <TextBox label={t("reminderStart")} type="time" value={start} onChange={setStart} />
            <TextBox label={t("reminderEnd")} type="time" value={end} onChange={setEnd} />
            <Invalid show={!timeOk}>{ts("timeOrder")}</Invalid>
          </Row>
          <Row title={t("digest")} hint={t("digestHint")}>
            <NumberBox label={t("digest")} value={digest} onChange={setDigest} suffix={t("minutes")} />
          </Row>
          <Row title={t("rate")} hint={t("rateHint")}>
            <NumberBox label={t("rate")} value={rate} onChange={setRate} step={0.5} suffix={t("rateUnit")} />
          </Row>
        </Group>
      </div>
      <StickySave onClick={() => save({ groupChatId: group.trim(), reminderStart: start, reminderEnd: end, rateSeconds: num(rate), replyDigestMinutes: num(digest) })} pending={pending} disabled={!valid} />
    </>
  );
}

// ---------------------------------------------------------------------------
// SA-M13 · Umum
// ---------------------------------------------------------------------------

export function GeneralForm({ initial, sessionDays }: { initial: Settings["general"]; sessionDays: number }) {
  const t = useTranslations("SAM13");
  const ts = useTranslations("sa");
  const { save, pending } = useSaveSetting("general");
  const [lang, setLang] = useState(initial.defaultLanguage);
  const [version, setVersion] = useState(initial.apkVersion);
  const [url, setUrl] = useState(initial.apkUrl);
  const copy = () => {
    const full = url.startsWith("/") ? `${window.location.origin}${url}` : url;
    navigator.clipboard?.writeText(full).then(
      () => toast(ts("copied"), { tone: "success" }),
      () => toast(ts("copyFailed"), { tone: "error" }),
    );
  };
  const valid = version.trim().length > 0 && url.trim().length > 0;
  return (
    <>
      <div className={CONTENT_CLASS}>
        <Group title={t("language")}>
          <Row title={t("defaultLanguage")} hint={t("defaultLanguageHint")}>
            <SelectBox
              label={t("defaultLanguage")}
              value={lang}
              onChange={setLang}
              options={[
                { value: "id", label: t("lang.id") },
                { value: "en", label: t("lang.en") },
              ]}
            />
          </Row>
        </Group>
        <Group title={t("android")}>
          <Row title={t("apkVersion")}>
            <TextBox label={t("apkVersion")} value={version} onChange={setVersion} maxLength={40} />
          </Row>
          <Row title={t("apkUrl")}>
            <TextBox label={t("apkUrl")} value={url} onChange={setUrl} />
            <button type="button" onClick={copy} className={BTN_SECONDARY}>
              <CopyIcon className="size-[14px] shrink-0 text-ink" /> {t("copy")}
            </button>
          </Row>
        </Group>
        <Group title={t("session")}>
          <Row title={t("sessionLength")} hint={t("sessionHint")} end={<span className="text-[14px] font-semibold text-ink">{t("sessionDays", { count: sessionDays })}</span>} />
        </Group>
      </div>
      <StickySave onClick={() => save({ defaultLanguage: lang, apkVersion: version.trim(), apkUrl: url.trim() })} pending={pending} disabled={!valid} />
    </>
  );
}

// ---------------------------------------------------------------------------
// SA-M14 · AI (opsional)
// ---------------------------------------------------------------------------

export function AiForm({ initial }: { initial: Settings["ai"] }) {
  const t = useTranslations("SAM14");
  const { save, pending } = useSaveSetting("ai");
  const [enabled, setEnabled] = useState(initial.enabled);
  const [model, setModel] = useState(initial.model);
  return (
    <>
      <div className={CONTENT_CLASS}>
        <Banner>{t("banner")}</Banner>
        <Group title={t("group")}>
          <Row title={t("enable")} hint={t("enableHint")} end={<Toggle label={t("enable")} checked={enabled} onChange={setEnabled} />} />
          <Row title={t("model")} hint="Anthropic">
            <TextBox label={t("modelLabel")} value={model} onChange={setModel} />
          </Row>
          <Row title={t("apiKey")} hint={t("apiKeyHint")} />
        </Group>
      </div>
      <StickySave onClick={() => save({ enabled, model: model.trim() })} pending={pending} disabled={!model.trim()} />
    </>
  );
}
