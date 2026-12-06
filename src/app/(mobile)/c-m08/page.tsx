import { notFound, redirect } from "next/navigation";
import { can } from "@/server/access";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { mouExtras } from "@/server/services/customer-extra";
import { getMou } from "@/server/services/mou";
import Screen from "@/screens/customer-mobile/CM08MoUTinjauSetujui";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M08");

/** `/c-m08?no=MOU-2612-0007` - data & aksi sama dengan C-D05. */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-M08");
  const no = one((await searchParams).no);
  if (!no) redirect("/c-m14");
  const mou = await getMou(v, no).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const extras = await mouExtras(v, mou);
  return <Screen mou={mou} extras={extras} showCredit={can(v, "credit", "view")} />;
}
