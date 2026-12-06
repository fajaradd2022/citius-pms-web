import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import { teamDashboard } from "@/server/services/reports";
import { dashboardExtras } from "@/server/services/team-extra";
import Screen from "@/screens/tim-desktop/TD01DashboardTim";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D01");

export default async function Page() {
  const v = await requireScreen("T-D01");
  const [data, extras] = await Promise.all([teamDashboard(v), dashboardExtras(v)]);
  return <Screen data={data} extras={extras} now={new Date().toISOString()} canTickets={can(v, "tickets", "view")} />;
}
