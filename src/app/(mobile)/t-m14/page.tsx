import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import { listNotifications } from "@/server/services/account";
import { teamDashboard } from "@/server/services/reports";
import Screen from "@/screens/tim-mobile/TM14DashboardTimV2Ref";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M14");

export default async function Page() {
  const v = await requireScreen("T-M14");
  const [data, notif] = await Promise.all([teamDashboard(v), listNotifications(v, 1)]);
  const access = {
    tickets: can(v, "tickets", "view"),
    myTasks: can(v, "my_tasks", "view"),
    board: can(v, "board", "view"),
    mou: can(v, "mou", "view"),
    credit: can(v, "credit", "view"),
    release: can(v, "release", "view"),
    reports: can(v, "reports", "view"),
  };
  return <Screen data={data} userName={v.name} roleLabel={`${v.roleName} · ${v.orgName}`} unread={notif.unread} access={access} />;
}
