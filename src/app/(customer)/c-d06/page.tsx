import { notFound, redirect } from "next/navigation";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { uatInfo } from "@/server/services/customer-extra";
import { getTicketDetail } from "@/server/services/ticket-query";
import Screen from "@/screens/customer-desktop/CD06UATCekHasil";
import { ticketFromSlug } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D06");

/** `/c-d06?no=C-2612/0025` - tiket berstatus Siap Dicek (UAT). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D06");
  const no = one((await searchParams).no);
  if (!no) redirect("/c-d12");
  const detail = await getTicketDetail(v, ticketFromSlug(no)).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const uat = (await uatInfo(v, [detail.id]))[detail.id] ?? null;
  return <Screen detail={detail} uat={uat} />;
}
