import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { ApiSettings, type ApiKeyItem, type WebhookInfo } from "@/components/sa/ApiSettings";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";

/**
 * SA-M15 · Pengaturan – API (PRD §11.7): API key (createApiKey / rotateApiKey / revokeApiKey),
 * webhook (saveWebhook / regenerateWebhookSecret), batas permintaan (`updateSettingAction("api")`), link /api/docs.
 */
export default function SAM15PengaturanAPI(props: {
  keys: ApiKeyItem[];
  webhook: WebhookInfo;
  events: string[];
  orgs: { id: number; name: string }[];
  rateLimit: number;
  canUpdate: boolean;
  now: number;
}) {
  const t = useTranslations("SAM15");
  const ts = useTranslations("sa");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader eyebrow={ts("settings")} title={t("title")} back="/sa-m06" />
      <ApiSettings {...props} />
    </div>
  );
}
