"use client";

import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { CalendarIcon, PlusIcon } from "lucide-react";
import { Card, NumberBox, Row, SaveBar, SelectBox, TextBox, okNum, useSettingForm } from "@/components/admin/settings-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fmtDate } from "@/lib/labels";
import type { Settings } from "@/lib/settings-schema";

/** Tab Kredit (T-D11d): saldo awal per periode, periode + tanggal mulai, sisa dibawa/hangus, maks. dibawa. */
export type TopUpRow = { id: number; reference: string | null; mandays: number | string; createdAt: Date | string; by: string | null };

export function CreditForm({ initial, canUpdate, topUps, canTopUp }: { initial: Settings["credit"]; canUpdate: boolean; topUps: TopUpRow[] | null; canTopUp: boolean }) {
  const t = useTranslations("admin.credit");
  const fmt = useFmt();
  const f = useSettingForm("credit", initial);
  const c = f.value;
  const ro = !canUpdate;
  const valid = okNum(c.initialMandays, 0, false) && okNum(c.carryMax, 0, false) && /^\d{4}-\d{2}-\d{2}$/.test(c.startDate);
  return (
    <>
      <Card title={t("balance")}>
        <Row label={t("initial")} hint={t("initialHint")}>
          <NumberBox label={t("initial")} unit="md" step={0.5} value={c.initialMandays} onChange={(n) => f.patch({ initialMandays: n })} disabled={ro} invalid={!okNum(c.initialMandays, 0, false)} />
        </Row>
        <Row label={t("period")} hint={t("periodHint")}>
          <SelectBox
            label={t("period")}
            value={c.period}
            onChange={(p) => f.patch({ period: p })}
            disabled={ro}
            options={[
              { value: "monthly", label: t("monthly") },
              { value: "yearly", label: t("yearly") },
            ]}
          />
          <TextBox label={t("startDate")} type="date" width={170} value={c.startDate} onChange={(s) => f.patch({ startDate: s })} disabled={ro} icon={<CalendarIcon className="size-[15px] shrink-0 text-ink-3" />} />
        </Row>
        <Row label={t("remainder")}>
          <SelectBox
            label={t("remainder")}
            width={260}
            value={c.remainder}
            onChange={(r) => f.patch({ remainder: r })}
            disabled={ro}
            options={[
              { value: "carry", label: t("carry") },
              { value: "expire", label: t("expire") },
            ]}
          />
        </Row>
        <Row label={t("carryMax")} hint={c.remainder === "carry" ? t("carryMaxHint") : t("carryMaxUnused")} last>
          <NumberBox label={t("carryMax")} unit="md" step={0.5} value={c.carryMax} onChange={(n) => f.patch({ carryMax: n })} disabled={ro || c.remainder !== "carry"} invalid={!okNum(c.carryMax, 0, false)} />
        </Row>
      </Card>
      {topUps && (
        <Card
          title={t("topUps")}
          subtitle={t("topUpsHint")}
          right={
            canTopUp && (
              <Button href="/t-d08" size="sm" icon={PlusIcon}>
                {t("addTopUp")}
              </Button>
            )
          }
        >
          {topUps.length === 0 && <div className="py-[14px] text-[13px] text-ink-3">{t("noTopUps")}</div>}
          {topUps.map((u, i) => (
            <div key={u.id} className={`w-full h-fit shrink-0 flex gap-[16px] py-[14px] items-center ${i < topUps.length - 1 ? "border-b border-line-2 -mb-[0.5px]" : ""}`}>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{u.reference || t("topUp")}</div>
                <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">
                  +{fmt.mandays(u.mandays)} · {fmtDate(u.createdAt)}
                  {u.by ? ` · ${t("by", { name: u.by })}` : ""}
                </div>
              </div>
              <Badge tone="green" size="sm" dot>
                {t("recorded")}
              </Badge>
            </div>
          ))}
        </Card>
      )}
      <SaveBar canSave={canUpdate} dirty={f.dirty} pending={f.pending} disabled={!valid} onReset={f.reset} onSave={() => f.save()} />
    </>
  );
}
