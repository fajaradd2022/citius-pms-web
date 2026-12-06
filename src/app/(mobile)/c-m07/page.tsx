import { notFound, redirect } from "next/navigation";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { getTicketDetail } from "@/server/services/ticket-query";
import Screen from "@/screens/customer-mobile/CM07DetailTiket";
import { ticketFromSlug } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M07");

/** `/c-m07?no=C-2612/0014` (juga lewat link WA `/t/C-2612-0014`). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-M07");
  const no = one((await searchParams).no);
  if (!no) redirect("/c-m06");
  const detail = await getTicketDetail(v, ticketFromSlug(no)).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  return <Screen detail={detail} />;
}
