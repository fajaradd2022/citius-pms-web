import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { myTasks } from "@/server/services/reports";
import Screen, { type TasksTab } from "@/screens/tim-mobile/TM01TugasSayaDeveloper";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M01");

/** `/t-m01?tab=card|ticket` */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M01");
  const t = one((await searchParams).tab);
  const tab: TasksTab = t === "card" || t === "ticket" ? t : "all";
  const tasks = await myTasks(v);
  return <Screen tasks={tasks} userName={v.name} tab={tab} />;
}
