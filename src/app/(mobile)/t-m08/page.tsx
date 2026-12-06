import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import { myTasks } from "@/server/services/reports";
import Screen from "@/screens/tim-mobile/TM08MenuTimCitius";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M08");

export default async function Page() {
  const v = await requireScreen("T-M08");
  const tasks = can(v, "my_tasks", "view") ? await myTasks(v) : [];
  return <Screen tasks={tasks} userName={v.name} />;
}
