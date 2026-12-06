import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import { organizationsList } from "@/server/services/admin";
import { getWebhook, listApiKeys } from "@/server/services/integrations";
import Screen from "@/screens/superadmin-mobile/SAM15PengaturanAPI";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M15");

const iso = (d: Date | null) => (d ? d.toISOString() : null);

export default async function Page() {
  const v = await requireScreen("SA-M15");
  const [keys, hook, api, orgs] = await Promise.all([listApiKeys(v), getWebhook(v), getSetting("api"), organizationsList()]);
  return (
    <Screen
      keys={keys.map((k) => ({
        id: k.id,
        name: k.name,
        description: k.description,
        prefix: k.prefix,
        scopes: k.scopes,
        orgName: k.orgName,
        expiresAt: iso(k.expiresAt),
        lastUsedAt: iso(k.lastUsedAt),
        revokedAt: iso(k.revokedAt),
        createdAt: k.createdAt.toISOString(),
      }))}
      webhook={hook.webhook ? { url: hook.webhook.url, events: hook.webhook.events, isActive: hook.webhook.isActive, updatedAt: hook.webhook.updatedAt.toISOString() } : null}
      events={[...hook.events]}
      orgs={orgs.filter((o) => o.type === "customer").concat(orgs.filter((o) => o.type !== "customer")).map((o) => ({ id: o.id, name: o.name }))}
      rateLimit={api.rateLimitPerMinute}
      canUpdate={can(v, "settings", "update")}
      now={Date.now()}
    />
  );
}
