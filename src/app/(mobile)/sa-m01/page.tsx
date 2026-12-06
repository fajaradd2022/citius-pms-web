import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import { wahaStatus } from "@/server/services/integrations";
import { masterDataCounts } from "@/server/services/sa-extra";
import Screen, { type MasterDataSummary } from "@/screens/superadmin-mobile/SAM01MasterDataSubmenu";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M01");

export default async function Page() {
  const v = await requireScreen("SA-M01");
  const [c, waha] = await Promise.all([masterDataCounts(v), can(v, "settings", "view") ? wahaStatus(v) : null]);
  const summary: MasterDataSummary = {
    users: can(v, "md_users", "view") ? { total: c.users, active: c.activeUsers, roles: c.roles } : undefined,
    roles: can(v, "roles", "view") ? c.roles : undefined,
    modules: can(v, "md_modules", "view") ? { total: c.modules, active: c.activeModules } : undefined,
    templates: can(v, "md_modules", "view") ? { total: c.templates, waha: waha?.state ?? null } : undefined,
    holidays: can(v, "settings", "view") ? c.upcomingHolidays : undefined,
  };
  return <Screen summary={summary} />;
}
