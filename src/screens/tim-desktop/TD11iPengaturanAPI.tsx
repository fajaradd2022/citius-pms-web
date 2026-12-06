import { useTranslations } from "next-intl";
import { ApiKeysTable, WebhookCard, type ApiKeyRow, type WebhookDelivery, type WebhookInfo } from "@/components/admin/ApiSettings";
import { SettingsShell, type SettingsSideData } from "@/components/admin/SettingsShell";

/**
 * T-D11i · Pengaturan – API
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node kfj05), 1440x990 px.
 * Data: `listApiKeys`, `getWebhook`, `settings.api.rateLimitPerMinute` (PRD §11.7, §16).
 */
export type TD11iProps = {
  keys: ApiKeyRow[];
  orgs: { id: number; name: string; type: string }[];
  scopes: string[];
  webhook: WebhookInfo;
  events: string[];
  deliveries: WebhookDelivery[];
  rateLimit: number;
  canUpdate: boolean;
  side: SettingsSideData;
};

export default function TD11iPengaturanAPI(p: TD11iProps) {
  const t = useTranslations("TD11");
  return (
    <SettingsShell wide active="api" side={p.side} info={t("api.info")}>
      <ApiKeysTable keys={p.keys} orgs={p.orgs} scopes={p.scopes} canUpdate={p.canUpdate} />
      <WebhookCard webhook={p.webhook} events={p.events} deliveries={p.deliveries} rateLimit={p.rateLimit} canUpdate={p.canUpdate} />
    </SettingsShell>
  );
}
