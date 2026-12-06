import { notFound, redirect } from "next/navigation";
import { can } from "@/server/access";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { describeAgent } from "@/server/services/account";
import { customerOrgs, draftableForOrg, mouEditorExtra } from "@/server/services/docs-extra";
import { draftableTickets, getMou } from "@/server/services/mou";
import Screen from "@/screens/tim-desktop/TD07EditorMoUMultiCR";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D07");

/** `/t-d07?no=MOU-2612-0008` (editor) · `/t-d07` atau `/t-d07?tickets=12,15` (Buat MoU). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D07");
  const sp = await searchParams;
  const no = one(sp.no);
  const orgs = await customerOrgs();
  const shortOf = (id: number) => orgs.find((o) => o.id === id)?.shortName ?? "customer";

  if (!no) {
    if (!can(v, "mou", "create")) redirect("/t-d07a");
    const tickets = await draftableTickets(v);
    const preselect = (one(sp.tickets) ?? "")
      .split(",")
      .map(Number)
      .filter((n) => Number.isInteger(n) && n > 0);
    return (
      <Screen
        mode="create"
        preselect={preselect}
        tickets={tickets.map((t) => ({ id: t.id, number: t.number, title: t.title, module: t.module, orgId: t.orgId, orgName: orgs.find((o) => o.id === t.orgId)?.name ?? "" }))}
      />
    );
  }

  const mou = await getMou(v, no).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const [extra, addable] = await Promise.all([
    mouEditorExtra(v, mou, mou.items),
    mou.can.editScope ? draftableForOrg(v, mou.orgId) : Promise.resolve([]),
  ]);
  return (
    <Screen
      mode="edit"
      mou={mou}
      extra={extra}
      orgShort={shortOf(mou.orgId)}
      addable={addable.map((t) => ({ id: t.id, number: t.number, title: t.title, module: t.module }))}
      signatures={mou.signatures.map((s) => ({ ...s, device: describeAgent(s.userAgent) }))}
    />
  );
}
