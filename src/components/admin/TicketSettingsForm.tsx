"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/labels";
import { ArrowRightIcon, PlusIcon, XIcon } from "lucide-react";
import { Card, ChipEditor, NumberBox, Row, SaveBar, StaticBox, useSettingForm } from "@/components/admin/settings-ui";
import { Card as UiCard } from "@/components/ui/card";
import type { Settings } from "@/lib/settings-schema";

/** Tab Tiket (T-D11e): kata kunci jenis permintaan (PRD §8.2), sinonim normalisasi (§8.6), masa simpan draf. */
type TypeKey = keyof Settings["ticket"]["typeKeywords"];
const TYPES: { key: TypeKey; badge: string; dot: string; text: string }[] = [
  { key: "BUG", badge: "bg-primary-tint", dot: "bg-danger-dark", text: "text-danger-dark" },
  { key: "CR", badge: "bg-info-tint", dot: "bg-info-dark", text: "text-info-dark" },
  { key: "QUESTION", badge: "bg-[#CCFBF1]", dot: "bg-[#115E59]", text: "text-[#115E59]" },
];

export function TicketSettingsForm({ initial, canUpdate }: { initial: Settings["ticket"]; canUpdate: boolean }) {
  const tr = useTranslations("admin.ticket");
  const tu = useTranslations("admin.ui");
  const L = useLabels();
  const f = useSettingForm("ticket", initial);
  const t = f.value;
  const ro = !canUpdate;
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const valid = Number.isInteger(t.draftExpiryDays) && t.draftExpiryDays > 0;
  const addSynonym = () => {
    const a = from.trim().toLowerCase();
    const b = to.trim().toLowerCase();
    if (!a || !b || a === b) return;
    f.patch({ synonyms: { ...t.synonyms, [a]: b } });
    setFrom("");
    setTo("");
  };
  const synonyms = Object.entries(t.synonyms);
  return (
    <>
      <UiCard as="div" className="h-fit shrink-0 gap-[12px] px-[24px] py-[16px]">
        <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">{tr("typeKeywords")}</div>
            <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">{tr("typeKeywordsHint")}</div>
          </div>
        </div>
        {TYPES.map((ty, i) => (
          <div key={ty.key} className={`w-full max-w-[720px] h-fit shrink-0 flex flex-col gap-[8px] py-[10px] items-start ${i < TYPES.length - 1 ? "border-b border-line-2 -mb-[0.5px]" : ""}`}>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${ty.badge}`}>
                <div className={`size-[6px] shrink-0 rounded-[50%] ${ty.dot}`} />
                <div className={`text-[11px] font-semibold whitespace-nowrap ${ty.text}`}>{`${L.requestType(ty.key)} → ${L.classification(ty.key)}`}</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{tr("keywordCount", { count: t.typeKeywords[ty.key].length })}</div>
            </div>
            <ChipEditor label={tr("keywordsOf", { type: ty.key })} items={t.typeKeywords[ty.key]} disabled={ro} onChange={(items) => f.patch({ typeKeywords: { ...t.typeKeywords, [ty.key]: items } })} />
          </div>
        ))}
      </UiCard>

      <Card title={tr("synonyms")} subtitle={tr("synonymsHint")}>
        <div className="w-full h-fit shrink-0 flex flex-wrap gap-[6px] py-[10px] items-center">
          {synonyms.map(([a, b]) => (
            <span key={a} className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full">
              <span className="text-[12px] text-ink font-normal whitespace-nowrap">{a}</span>
              <ArrowRightIcon className="size-[11px] shrink-0 text-ink-3" />
              <span className="text-[12px] text-ink font-semibold whitespace-nowrap">{b}</span>
              {!ro && (
                <button
                  type="button"
                  aria-label={tr("removeSynonym", { word: a })}
                  onClick={() => {
                    const next = { ...t.synonyms };
                    delete next[a];
                    f.patch({ synonyms: next });
                  }}
                  className="text-ink-3 hover:text-primary"
                >
                  <XIcon className="size-[12px] shrink-0" />
                </button>
              )}
            </span>
          ))}
          {synonyms.length === 0 && <span className="text-[13px] text-ink-3">{tr("noSynonyms")}</span>}
        </div>
        {!ro && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addSynonym();
            }}
            className="w-full h-fit shrink-0 flex flex-wrap gap-[8px] pb-[6px] items-center"
          >
            <input aria-label={tr("from")} value={from} onChange={(e) => setFrom(e.target.value)} placeholder={tr("fromPlaceholder")} className="h-[36px] w-[170px] rounded-[8px] bg-surface px-[10px] text-[13px] text-ink outline outline-line outline-offset-[-0.5px] focus:outline-primary" />
            <ArrowRightIcon className="size-[14px] shrink-0 text-ink-3" />
            <input aria-label={tr("to")} value={to} onChange={(e) => setTo(e.target.value)} placeholder={tr("toPlaceholder")} className="h-[36px] w-[170px] rounded-[8px] bg-surface px-[10px] text-[13px] text-ink outline outline-line outline-offset-[-0.5px] focus:outline-primary" />
            <button type="submit" disabled={!from.trim() || !to.trim()} className="w-fit shrink-0 h-fit flex gap-[4px] py-[7px] px-[12px] items-center outline outline-primary outline-offset-[-0.5px] rounded-full hover:bg-primary-tint disabled:opacity-50">
              <PlusIcon className="size-[12px] shrink-0 text-primary" />
              <span className="text-[12px] text-primary font-semibold whitespace-nowrap">{tu("add")}</span>
            </button>
          </form>
        )}
      </Card>

      <Card title={tr("numberDraft")}>
        <Row label={tr("numberFormat")} hint={tr("numberFormatHint")}>
          <StaticBox width={200}>C-YYMM/NNNN</StaticBox>
        </Row>
        <Row label={tr("draftExpiry")} hint={tr("draftExpiryHint")} last>
          <NumberBox label={tr("draftExpiryInput")} unit={tr("days")} value={t.draftExpiryDays} onChange={(n) => f.patch({ draftExpiryDays: Math.round(n) })} disabled={ro} invalid={!valid} />
        </Row>
      </Card>
      <SaveBar canSave={canUpdate} dirty={f.dirty} pending={f.pending} disabled={!valid} onReset={f.reset} onSave={() => f.save()} />
    </>
  );
}
