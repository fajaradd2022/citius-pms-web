import { redirect } from "next/navigation";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { boardScreenData } from "@/server/services/team-extra";
import Screen from "@/screens/tim-desktop/TD05DetailKartuModalDiAtasBoard";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D05");

/** `/t-d05?card=<id>` - board T-D04 dengan modal kartu terbuka. */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D05");
  const sp = await searchParams;
  if (!one(sp.card)) redirect("/t-d04");
  const data = await boardScreenData(v, sp, "/t-d05");
  return <Screen {...data} />;
}
