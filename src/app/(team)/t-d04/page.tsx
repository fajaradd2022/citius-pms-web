import type { SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { boardScreenData } from "@/server/services/team-extra";
import Screen from "@/screens/tim-desktop/TD04BoardKanban";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D04");

/** `/t-d04` (+ filter `mine`, `assignee`, `label`, `priority`, `module`, `q`, `view=list`); `?card=<id>` membuka modal kartu (link WA `/board?card=`). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D04");
  const data = await boardScreenData(v, await searchParams, "/t-d04");
  return <Screen {...data} />;
}
