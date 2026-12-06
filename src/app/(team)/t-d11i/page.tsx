import { requireScreen } from "@/server/screen";
import { organizationsList } from "@/server/services/admin";
import { settingsPageData } from "@/server/services/admin-extra";
import { API_SCOPES, getWebhook, listApiKeys } from "@/server/services/integrations";
import Screen from "@/screens/tim-desktop/TD11iPengaturanAPI";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D11i");

export default async function Page() {
  const v = await requireScreen("T-D11i");
  const [{ settings, canUpdate, side }, keys, hook, orgs] = await Promise.all([settingsPageData(v), listApiKeys(v), getWebhook(v), organizationsList()]);
  return (
    <Screen
      keys={keys}
      orgs={orgs.map((o) => ({ id: o.id, name: o.name, type: o.type }))}
      scopes={[...API_SCOPES]}
      webhook={hook.webhook}
      events={[...hook.events]}
      deliveries={hook.deliveries.map((d) => ({ id: d.id, event: d.event, status: d.status, createdAt: d.createdAt }))}
      rateLimit={settings.api.rateLimitPerMinute}
      canUpdate={canUpdate}
      side={side}
    />
  );
}
