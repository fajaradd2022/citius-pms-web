import { notFound, redirect } from "next/navigation";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { getTicketDetail } from "@/server/services/ticket-query";
import { uatDeadlines } from "@/server/services/customer-mobile-extra";
import Screen from "@/screens/customer-mobile/CM09UATCekHasil";
import { ticketFromSlug } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M09");

/** `/c-m09?no=C-2612/0025` - dibuka dari Daftar UAT / Beranda. */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-M09");
  const no = one((await searchParams).no);
  if (!no) redirect("/c-m15");
  const detail = await getTicketDetail(v, ticketFromSlug(no)).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const deadlines = detail.status === "UAT" ? await uatDeadlines(v, [detail.id]) : {};
  return <Screen detail={detail} deadline={deadlines[detail.id] ?? null} />;
}
