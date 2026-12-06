import { requireScreen } from "@/server/screen";
import { myTasks } from "@/server/services/reports";
import { myDoneThisWeek } from "@/server/services/team-extra";
import Screen from "@/screens/tim-desktop/TD06TugasSaya";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D06");

export default async function Page() {
  const v = await requireScreen("T-D06");
  const [items, doneThisWeek] = await Promise.all([myTasks(v), myDoneThisWeek(v)]);
  const first = v.name.split(/\s+/)[0];
  return <Screen items={items} doneThisWeek={doneThisWeek} userLabel={`${first}${v.level ? ` (${v.level})` : ""}`} now={new Date().toISOString()} />;
}
