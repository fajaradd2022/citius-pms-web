"use client";

import { CopyIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Card, Row, SaveBar, SelectBox, StaticBox, TextBox, Toggle, useSettingForm } from "@/components/admin/settings-ui";
import type { Settings } from "@/lib/settings-schema";

/** Tab Umum (T-D11g): bahasa default + link & versi APK. */
export function GeneralForm({ initial, canUpdate }: { initial: Settings["general"]; canUpdate: boolean }) {
  const t = useTranslations("admin.general");
  const tu = useTranslations("admin.ui");
  const f = useSettingForm("general", initial);
  const g = f.value;
  const ro = !canUpdate;
  const valid = g.apkUrl.trim().length > 0 && g.apkVersion.trim().length > 0;
  const copy = async () => {
    const url = g.apkUrl.startsWith("/") ? `${location.origin}${g.apkUrl}` : g.apkUrl;
    try {
      await navigator.clipboard.writeText(url);
      toast(tu("copied"), { description: url, tone: "success" });
    } catch {
      toast(tu("copyFailed"), { description: url, tone: "error" });
    }
  };
  return (
    <>
      <Card title={t("language")}>
        <Row label={t("defaultLanguage")} hint={t("defaultLanguageHint")} last>
          <SelectBox
            label={t("defaultLanguage")}
            width={180}
            value={g.defaultLanguage}
            onChange={(l) => f.patch({ defaultLanguage: l })}
            disabled={ro}
            options={[
              { value: "id", label: tu("langId") },
              { value: "en", label: tu("langEn") },
            ]}
          />
        </Row>
      </Card>
      <Card title={t("apk")}>
        <Row label={t("apkVersion")}>
          <TextBox label={t("apkVersion")} width={200} value={g.apkVersion} onChange={(s) => f.patch({ apkVersion: s })} placeholder="1.0.0" disabled={ro} />
        </Row>
        <Row label={t("apkUrl")} hint={t("apkUrlHint")} last>
          <TextBox label={t("apkUrl")} width={320} value={g.apkUrl} onChange={(s) => f.patch({ apkUrl: s.trim() })} placeholder="https://…/pms.apk" disabled={ro} />
          <button type="button" aria-label={t("copyApk")} onClick={copy} className="size-[40px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[8px] hover:bg-canvas">
            <CopyIcon className="size-[18px] shrink-0 text-ink-2" />
          </button>
        </Row>
      </Card>
      <SaveBar canSave={canUpdate} dirty={f.dirty} pending={f.pending} disabled={!valid} onReset={f.reset} onSave={() => f.save()} />
    </>
  );
}

const MODELS = ["claude-haiku-5-5", "claude-sonnet-5-5"];

/** Tab AI (T-D11h, opsional): saklar AI intake + model. API key disimpan di server (variabel lingkungan). */
export function AiForm({ initial, canUpdate }: { initial: Settings["ai"]; canUpdate: boolean }) {
  const t = useTranslations("admin.ai");
  const tu = useTranslations("admin.ui");
  const f = useSettingForm("ai", initial);
  const a = f.value;
  const ro = !canUpdate;
  const models = MODELS.includes(a.model) ? MODELS : [a.model, ...MODELS];
  return (
    <>
      <Card
        title="AI intake"
        right={
          <Badge tone={a.enabled ? "green" : "gray"} size="sm" dot>
            {a.enabled ? tu("active") : tu("inactive")}
          </Badge>
        }
      >
        <Row label={t("enable")} hint={t("enableHint")}>
          <Toggle label={t("enable")} checked={a.enabled} disabled={ro} onChange={(v) => f.patch({ enabled: v })} />
        </Row>
        <Row label={t("provider")}>
          <StaticBox width={220}>Anthropic (Claude)</StaticBox>
        </Row>
        <Row label={t("model")}>
          <SelectBox label={t("modelLabel")} width={220} value={a.model} onChange={(m) => f.patch({ model: m })} disabled={ro} options={models.map((m) => ({ value: m, label: m }))} />
        </Row>
        <Row label={t("apiKey")} hint={t("apiKeyHint")} last>
          <StaticBox width={260}>{t("apiKeyValue")}</StaticBox>
        </Row>
      </Card>
      <SaveBar canSave={canUpdate} dirty={f.dirty} pending={f.pending} onReset={f.reset} onSave={() => f.save()} />
    </>
  );
}
