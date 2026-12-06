import { notFound, redirect } from "next/navigation";
import { can } from "@/server/access";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { teamMembers } from "@/server/services/admin";
import { getCardDetail } from "@/server/services/board";
import { boardColumns } from "@/server/services/team-mobile-extra";
import Screen from "@/screens/tim-mobile/TM05DetailKartu";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M05");

/** `/t-m05?card=12` (juga lewat link WA `/board?card=12`). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M05");
  const cardId = Number(one((await searchParams).card));
  if (!cardId) redirect("/t-m03");
  const canUpdate = can(v, "board", "update");
  const [card, columns, members] = await Promise.all([
    getCardDetail(v, cardId).catch((e) => {
      if (e instanceof NotFoundError) notFound();
      throw e;
    }),
    boardColumns(v),
    canUpdate ? teamMembers(v) : Promise.resolve([]),
  ]);
  return <Screen card={card} columns={columns} members={members} canUpdate={canUpdate} />;
}
