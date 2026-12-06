"use client";

import { useTranslations } from "next-intl";
import { ArrowRightIcon, Clock3Icon } from "lucide-react";
import { Card, NumberBox, Row, SaveBar, StaticBox, TextBox, okNum, useSettingForm } from "@/components/admin/settings-ui";
import { Button } from "@/components/ui/button";
import type { Settings } from "@/lib/settings-schema";

/** Tab WhatsApp (T-D11f): grup WA Support, jam kirim reminder, batas laju kirim, ringkasan balasan. */
export type WahaInfo = { state: "connected" | "scan_qr" | "disconnected" | "dry-run" | "error"; session: string; detail: string };

/** Warna badge status WAHA; label di katalog `admin.waha.<state>`. */
export const WAHA_BADGE: Record<WahaInfo["state"], { bg: string; dot: string; text: string }> = {
  connected: { bg: "bg-success-tint", dot: "bg-success-dark", text: "text-success-dark" },
  scan_qr: { bg: "bg-warning-tint", dot: "bg-warning-dark", text: "text-warning-dark" },
  disconnected: { bg: "bg-primary-tint", dot: "bg-danger-dark", text: "text-danger-dark" },
  error: { bg: "bg-primary-tint", dot: "bg-danger-dark", text: "text-danger-dark" },
  "dry-run": { bg: "bg-line-2", dot: "bg-ink-soft", text: "text-ink-soft" },
};

/** Keterangan status WAHA dalam bahasa aktif (teks dry-run dari server diganti katalog). */
export function useWahaDetail() {
  const t = useTranslations("admin.waha");
  return (w: WahaInfo) => (w.state === "dry-run" ? t("dryRunDetail") : w.state === "scan_qr" ? t("scanQrDetail") : w.detail);
}

export function WahaBadge({ state, size = "sm" }: { state: WahaInfo["state"]; size?: "sm" | "md" }) {
  const t = useTranslations("admin.waha");
  const b = WAHA_BADGE[state];
  return (
    <div className={`w-fit shrink-0 h-fit flex gap-[6px] items-center rounded-full ${b.bg} ${size === "md" ? "py-[4px] px-[10px]" : "py-[2px] px-[8px]"}`}>
      <div className={`size-[6px] shrink-0 rounded-[50%] ${b.dot}`} />
      <div className={`font-semibold whitespace-nowrap ${b.text} ${size === "md" ? "text-[12px]" : "text-[11px]"}`}>{t(state)}</div>
    </div>
  );
}

const HHMM = /^\d{2}:\d{2}$/;

export function WhatsAppForm({ initial, canUpdate, waha }: { initial: Settings["whatsapp"]; canUpdate: boolean; waha: WahaInfo }) {
  const t = useTranslations("admin.whatsapp");
  const tu = useTranslations("admin.ui");
  const detail = useWahaDetail();
  const f = useSettingForm("whatsapp", initial);
  const w = f.value;
  const ro = !canUpdate;
  const valid = HHMM.test(w.reminderStart) && HHMM.test(w.reminderEnd) && w.reminderStart < w.reminderEnd && okNum(w.rateSeconds) && Number.isInteger(w.replyDigestMinutes) && w.replyDigestMinutes > 0;
  const clock = <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />;
  return (
    <>
      <Card title={t("connection")} right={<WahaBadge state={waha.state} />}>
        <Row label={t("sender")} hint={`${t("session", { session: waha.session })}${waha.state === "dry-run" || waha.state === "error" ? ` · ${detail(waha)}` : ""}`}>
          <StaticBox width={260}>{waha.state === "connected" ? waha.detail || "—" : "—"}</StaticBox>
        </Row>
        <Row label={t("groupId")} hint={t("groupIdHint")} last>
          <TextBox label={t("groupId")} width={260} mono value={w.groupChatId} onChange={(s) => f.patch({ groupChatId: s.trim() })} placeholder="1203630xxxxxxxx@g.us" disabled={ro} />
        </Row>
      </Card>
      <Card title={t("schedule")}>
        <Row label={t("reminderHours")} hint={t("reminderHoursHint")}>
          <TextBox label={t("reminderStart")} type="time" width={120} value={w.reminderStart} onChange={(s) => f.patch({ reminderStart: s })} icon={clock} disabled={ro} />
          <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{tu("until")}</div>
          <TextBox label={t("reminderEnd")} type="time" width={120} value={w.reminderEnd} onChange={(s) => f.patch({ reminderEnd: s })} icon={clock} disabled={ro} />
        </Row>
        <Row label={t("rate")} hint={t("rateHint")}>
          <NumberBox label={t("rateInput")} width={160} step={0.5} unit={t("rateUnit")} value={w.rateSeconds} onChange={(n) => f.patch({ rateSeconds: n })} disabled={ro} invalid={!okNum(w.rateSeconds)} />
        </Row>
        <Row label={t("digest")} hint={t("digestHint")} last>
          <NumberBox label={t("digestInput")} width={160} unit={t("minutes")} value={w.replyDigestMinutes} onChange={(n) => f.patch({ replyDigestMinutes: Math.round(n) })} disabled={ro} invalid={!(w.replyDigestMinutes > 0)} />
        </Row>
        {!valid && <div className="pt-[8px] text-[12px] text-primary">{t("invalid")}</div>}
      </Card>
      <Card
        title={t("templates")}
        subtitle={t("templatesHint")}
        right={
          <Button href="/t-d10c" variant="secondary" size="sm">
            {t("manageTemplates")}
            <ArrowRightIcon className="size-[16px] shrink-0" />
          </Button>
        }
      >
        <Row label={t("templateLanguage")} hint={t("templateLanguageHint")} last>
          <StaticBox width={200}>{t("followUser")}</StaticBox>
        </Row>
      </Card>
      <SaveBar canSave={canUpdate} dirty={f.dirty} pending={f.pending} disabled={!valid} onReset={f.reset} onSave={() => f.save()} />
    </>
  );
}
