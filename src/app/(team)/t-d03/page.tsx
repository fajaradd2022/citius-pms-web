import { notFound, redirect } from "next/navigation";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { teamMembers } from "@/server/services/admin";
import { getTicketDetail } from "@/server/services/ticket-query";
import { ticketTimers } from "@/server/services/team-extra";
import Screen from "@/screens/tim-desktop/TD03DetailTiketTimPanelAksi";
import { ticketFromSlug } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D03");

/** `/t-d03?no=C-2612/0029` (juga lewat link WA `/t/C-2612-0029`). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D03");
  const no = one((await searchParams).no);
  if (!no) redirect("/t-d02");
  const detail = await getTicketDetail(v, ticketFromSlug(no)).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const [timers, members] = await Promise.all([ticketTimers(v, detail.id), teamMembers(v)]);
  return <Screen detail={detail} timers={timers} members={members} />;
}
