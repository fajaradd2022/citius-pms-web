import { notFound, redirect } from "next/navigation";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { getTicketDetail } from "@/server/services/ticket-query";
import Screen from "@/screens/customer-desktop/CD04DetailTiketCustomer";
import { ticketFromSlug } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D04");

/** `/c-d04?no=C-2612/0014` (juga lewat link WA `/t/C-2612-0014`). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D04");
  const no = one((await searchParams).no);
  if (!no) redirect("/c-d03");
  const detail = await getTicketDetail(v, ticketFromSlug(no)).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  return <Screen detail={detail} />;
}
