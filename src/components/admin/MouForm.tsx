"use client";

import { useTranslations } from "next-intl";
import { Card, NumberBox, Row, SaveBar, StaticBox, okNum, useSettingForm } from "@/components/admin/settings-ui";
import type { Settings } from "@/lib/settings-schema";

/** Tab MoU (T-D11c): batas mandays tanda tangan PIC vs Approver + syarat default MoU baru. */
export function MouForm({ initial, canUpdate }: { initial: Settings["mou"]; canUpdate: boolean }) {
  const t = useTranslations("admin.mou");
  const f = useSettingForm("mou", initial);
  const m = f.value;
  const ro = !canUpdate;
  const valid = okNum(m.picMaxMandays) && m.terms.trim().length > 0;
  return (
    <>
      <Card title={t("signers")}>
        <Row label={t("picMax")} hint={t("picMaxHint")}>
          <NumberBox label={t("picMax")} unit="md" step={0.5} value={m.picMaxMandays} onChange={(n) => f.patch({ picMaxMandays: n })} disabled={ro} invalid={!okNum(m.picMaxMandays)} />
        </Row>
        <Row label={t("aboveLimit")} hint={t("aboveLimitHint")} last>
          <StaticBox width={220}>{t("approver")}</StaticBox>
        </Row>
      </Card>
      <Card title={t("document")}>
        <Row label={t("numberFormat")} hint={t("numberFormatHint")} last>
          <StaticBox width={220}>MOU-YYMM-NNNN</StaticBox>
        </Row>
      </Card>
      <Card title={t("terms")} subtitle={t("termsHint")}>
        <label className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <span className="text-[13px] text-ink font-semibold whitespace-nowrap">{t("termsBody")}</span>
          <textarea
            aria-label={t("termsBody")}
            rows={5}
            value={m.terms}
            disabled={ro}
            onChange={(e) => f.patch({ terms: e.target.value })}
            className="w-full min-h-[110px] resize-y p-[12px] bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-[14px] leading-[21px] text-ink focus:outline-primary focus:outline-[1.5px] disabled:bg-line-2"
          />
        </label>
      </Card>
      <SaveBar canSave={canUpdate} dirty={f.dirty} pending={f.pending} disabled={!valid} onReset={f.reset} onSave={() => f.save()} />
    </>
  );
}
