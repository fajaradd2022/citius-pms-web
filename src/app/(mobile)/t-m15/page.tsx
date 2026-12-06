import { notFound, redirect } from "next/navigation";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { getMou } from "@/server/services/mou";
import Screen from "@/screens/tim-mobile/TM15DetailMoUIsiMandays";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M15");

/** `/t-m15?no=MOU-2612-0007` (juga lewat link WA `/mou/MOU-2612-0007`). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M15");
  const no = one((await searchParams).no);
  if (!no) redirect("/t-m09");
  const mou = await getMou(v, no).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  return <Screen mou={mou} />;
}
