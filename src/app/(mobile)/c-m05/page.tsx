import { notFound, redirect } from "next/navigation";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { getTicketDetail } from "@/server/services/ticket-query";
import Screen from "@/screens/customer-mobile/CM05TiketBerhasilDibuat";
import { ticketFromSlug } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M05");

/** `/c-m05?no=C-2612/0031` - dibuka setelah Konfirmasi & Kirim di C-M04. */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-M05");
  const no = one((await searchParams).no);
  if (!no) redirect("/c-m03");
  const detail = await getTicketDetail(v, ticketFromSlug(no)).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  return <Screen detail={detail} />;
}
