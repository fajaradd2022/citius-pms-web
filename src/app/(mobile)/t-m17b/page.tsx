import { notFound, redirect } from "next/navigation";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { teamMembers } from "@/server/services/admin";
import { ticketSlaProgress } from "@/server/services/team-mobile-extra";
import { getTicketDetail } from "@/server/services/ticket-query";
import Screen from "@/screens/tim-mobile/TM17bDetailTiketSheetTindakanL1";
import { ticketFromSlug } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M17b");

/** `/t-m17b?no=C-2612/0029` */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M17b");
  const no = one((await searchParams).no);
  if (!no) redirect("/t-m02");
  const detail = await getTicketDetail(v, ticketFromSlug(no)).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  if (!detail.team) notFound();
  const [members, sla] = await Promise.all([detail.team.actions.editFollowUp ? teamMembers(v) : Promise.resolve([]), ticketSlaProgress(v, detail.id)]);
  return <Screen detail={detail} members={members} sla={sla} />;
}
