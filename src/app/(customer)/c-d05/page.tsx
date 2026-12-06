import { notFound, redirect } from "next/navigation";
import { can } from "@/server/access";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { mouExtras } from "@/server/services/customer-extra";
import { getMou } from "@/server/services/mou";
import Screen from "@/screens/customer-desktop/CD05MoUTinjauTandaTangan";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D05");

/** `/c-d05?no=MOU-2612-0007` (juga lewat link WA `/mou/MOU-2612-0007`). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D05");
  const no = one((await searchParams).no);
  if (!no) redirect("/c-d08");
  const mou = await getMou(v, no).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const extras = await mouExtras(v, mou);
  return <Screen mou={mou} extras={extras} showCredit={can(v, "credit", "view")} />;
}
