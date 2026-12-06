"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/labels";
import { Card, Check, NumberBox, Row, SaveBar, SelectBox, TextBox, okNum, useSettingForm } from "@/components/admin/settings-ui";
import { Badge } from "@/components/ui/badge";
import { Card as UiCard } from "@/components/ui/card";
import type { Duration, Settings } from "@/lib/settings-schema";

/** Tab SLA (T-D11, PRD §11.7): tahap tiket, jadwal reminder, target perbaikan Bug per prioritas. */
const PRIORITIES = [{ key: "CRITICAL" }, { key: "HIGH" }, { key: "NORMAL" }] as const;

const parseList = (s: string) =>
  s
    .split(/[,;\s]+/)
    .map((x) => x.replace(/^H\+?/i, "").trim())
    .filter(Boolean)
    .map(Number);
const listOk = (s: string) => {
  const l = parseList(s);
  return l.length > 0 && l.every((n) => Number.isInteger(n) && n > 0);
};

export function SlaForm({ initial, canUpdate }: { initial: Settings["sla"]; canUpdate: boolean }) {
  const t = useTranslations("admin.sla");
  const L = useLabels();
  const f = useSettingForm("sla", initial);
  const s = f.value;
  const HK = [{ value: "days" as const, label: t("unitWd") }];
  const DUR_UNITS: { value: Duration["unit"]; label: string }[] = [
    { value: "hours", label: t("unitWorkHours") },
    { value: "days", label: t("unitWd") },
  ];
  const remList = (l: number[]) => l.map((d) => t("dayOffset", { n: d })).join(", ");
  const [respUnit, setRespUnit] = useState<"h" | "m">(initial.responseMinutes % 60 === 0 ? "h" : "m");
  const [signRem, setSignRem] = useState(initial.mouSignReminders.join(", "));
  const [uatRem, setUatRem] = useState(initial.uatReminders.join(", "));
  const ro = !canUpdate;

  const remDirty = signRem !== s.mouSignReminders.join(", ") || uatRem !== s.uatReminders.join(", ");
  const bugOk = PRIORITIES.every((p) => okNum(s.bugFix[p.key].value));
  const valid =
    Number.isInteger(s.responseMinutes) &&
    s.responseMinutes > 0 &&
    Number.isInteger(s.responseReminderMinutes) &&
    s.responseReminderMinutes > 0 &&
    [s.classifyDays, s.mouDraftDays, s.mouSignDays, s.uatDays, s.confirmDays].every((n) => okNum(n)) &&
    bugOk &&
    listOk(signRem) &&
    listOk(uatRem);

  const setBug = (k: (typeof PRIORITIES)[number]["key"], d: Partial<Duration>) => f.patch({ bugFix: { ...s.bugFix, [k]: { ...s.bugFix[k], ...d } } });

  return (
    <>
      <UiCard as="div" className="h-fit shrink-0 gap-0 px-[24px] py-[8px]">
        <div className="pt-[8px] text-[15px] text-ink font-bold whitespace-nowrap">{t("stages")}</div>
        <Row label={t("response")} hint={t("responseHint", { n: s.responseReminderMinutes })}>
          <NumberBox
            label={t("response")}
            width={90}
            step={respUnit === "h" ? 0.5 : 1}
            value={respUnit === "h" ? s.responseMinutes / 60 : s.responseMinutes}
            onChange={(n) => f.patch({ responseMinutes: Number.isFinite(n) ? Math.round(respUnit === "h" ? n * 60 : n) : Number.NaN })}
            disabled={ro}
            invalid={!(s.responseMinutes > 0)}
          />
          <SelectBox
            label={t("responseUnit")}
            value={respUnit}
            onChange={setRespUnit}
            disabled={ro}
            options={[
              { value: "h", label: t("unitWorkHours") },
              { value: "m", label: t("unitWorkMinutes") },
            ]}
          />
          <NumberBox label={t("responseReminder")} width={190} unit={t("responseReminderUnit")} value={s.responseReminderMinutes} onChange={(n) => f.patch({ responseReminderMinutes: Math.round(n) })} disabled={ro} invalid={!(s.responseReminderMinutes > 0)} />
        </Row>
        <Row label={t("classify")} hint={t("classifyHint")}>
          <NumberBox label={t("classifyInput")} width={90} step={0.5} value={s.classifyDays} onChange={(n) => f.patch({ classifyDays: n })} disabled={ro} invalid={!okNum(s.classifyDays)} />
          <SelectBox label={t("classifyUnit")} value="days" onChange={() => {}} options={HK} />
          <div className="w-[190px] shrink-0 h-[40px] hidden 2xl:block" />
        </Row>
        <Row label={t("mouDraft")} hint={t("mouDraftHint")}>
          <NumberBox label={t("mouDraftInput")} width={90} step={0.5} value={s.mouDraftDays} onChange={(n) => f.patch({ mouDraftDays: n })} disabled={ro} invalid={!okNum(s.mouDraftDays)} />
          <SelectBox label={t("mouDraftUnit")} value="days" onChange={() => {}} options={HK} />
          <div className="w-[190px] shrink-0 h-[40px] hidden 2xl:block" />
        </Row>
        <Row label={t("mouSign")} hint={t("reminderHint", { list: remList(s.mouSignReminders) })}>
          <NumberBox label={t("mouSignInput")} width={90} step={0.5} value={s.mouSignDays} onChange={(n) => f.patch({ mouSignDays: n })} disabled={ro} invalid={!okNum(s.mouSignDays)} />
          <SelectBox label={t("mouSignUnit")} value="days" onChange={() => {}} options={HK} />
          <SelectBox label={t("mouSignAction")} width={190} value={s.mouSignAction} onChange={() => {}} options={[{ value: "close", label: t("actionClose") }]} />
        </Row>
        <Row label={t("uat")} hint={t("reminderHint", { list: remList(s.uatReminders) })}>
          <NumberBox label={t("uatInput")} width={90} step={0.5} value={s.uatDays} onChange={(n) => f.patch({ uatDays: n })} disabled={ro} invalid={!okNum(s.uatDays)} />
          <SelectBox label={t("uatUnit")} value="days" onChange={() => {}} options={HK} />
          <SelectBox label={t("uatAction")} width={190} value={s.uatAction} onChange={() => {}} options={[{ value: "accept", label: t("actionAccept") }]} />
        </Row>
        <Row label={t("confirm")} last>
          <NumberBox label={t("confirmInput")} width={90} step={0.5} value={s.confirmDays} onChange={(n) => f.patch({ confirmDays: n })} disabled={ro} invalid={!okNum(s.confirmDays)} />
          <SelectBox label={t("confirmUnit")} value="days" onChange={() => {}} options={HK} />
          <SelectBox label={t("confirmAction")} width={190} value="close" onChange={() => {}} options={[{ value: "close", label: t("actionClose") }]} />
        </Row>
      </UiCard>

      <Card title={t("reminders")} subtitle={t("remindersHint")}>
        <Row label={t("mouSignReminders")} hint={t("mouSignRemindersHint")}>
          <TextBox label={t("mouSignReminders")} width={160} value={signRem} onChange={setSignRem} placeholder="3, 4" disabled={ro} />
        </Row>
        <Row label={t("uatReminders")} hint={t("uatRemindersHint")} last>
          <TextBox label={t("uatReminders")} width={160} value={uatRem} onChange={setUatRem} placeholder="3" disabled={ro} />
        </Row>
      </Card>

      <UiCard as="div" id="target-bug" className="h-fit shrink-0 gap-0 px-[24px] py-[8px] max-w-full scroll-mt-[90px]">
        <div className="w-full h-fit shrink-0 flex gap-[8px] pt-[8px] items-center max-w-full flex-wrap">
          <div className="text-[15px] text-ink font-bold">{t("bugFix")}</div>
          {!s.bugFix.configured ? (
            <Badge tone="red" size="sm" className="text-danger-dark">
              {t("requiredGoLive")}
            </Badge>
          ) : (
            <Badge tone="green" size="sm" dot>
              {t("perContract")}
            </Badge>
          )}
        </div>
        {PRIORITIES.map((p) => (
          <Row key={p.key} label={L.priority(p.key)} hint={t(`priorityHint.${p.key}`)}>
            <NumberBox label={t("bugTarget", { priority: L.priority(p.key) })} width={90} step={0.5} value={s.bugFix[p.key].value} onChange={(n) => setBug(p.key, { value: n })} disabled={ro} invalid={!okNum(s.bugFix[p.key].value)} />
            <SelectBox label={t("bugTargetUnit", { priority: L.priority(p.key) })} value={s.bugFix[p.key].unit} onChange={(u) => setBug(p.key, { unit: u })} options={DUR_UNITS} disabled={ro} />
            <div className="w-[190px] shrink-0 h-[40px] hidden 2xl:block" />
          </Row>
        ))}
        <div className="w-full h-fit shrink-0 flex gap-[10px] py-[14px] items-center">
          <Check label={t("configuredLabel")} checked={s.bugFix.configured} disabled={ro} onChange={(c) => f.patch({ bugFix: { ...s.bugFix, configured: c } })} />
          <div className="text-[13px] text-ink font-medium">{t("configured")}</div>
        </div>
        {!s.bugFix.configured && <div className="pb-[8px] text-[12px] text-primary font-normal">{t("fillPerContract")}</div>}
      </UiCard>

      <SaveBar
        canSave={canUpdate}
        dirty={f.dirty || remDirty}
        pending={f.pending}
        disabled={!valid}
        onReset={() => {
          f.reset();
          setSignRem(f.base.mouSignReminders.join(", "));
          setUatRem(f.base.uatReminders.join(", "));
        }}
        onSave={() => f.save({ ...s, mouSignReminders: parseList(signRem), uatReminders: parseList(uatRem) })}
      />
    </>
  );
}
