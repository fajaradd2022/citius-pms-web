import { notFound, redirect } from "next/navigation";
import { can } from "@/server/access";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { getRelease, releasableTickets } from "@/server/services/release";
import { listTickets } from "@/server/services/ticket-query";
import Screen from "@/screens/tim-mobile/TM12BuatReleasePilihTiket";
import { fmtIso } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M12");

/** `/t-m12` = Release baru; `/t-m12?v=v1.2` = lanjutkan draft. */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M12");
  const version = one((await searchParams).v);
  const canCreate = can(v, "release", "create");
  const canUpdate = can(v, "release", "update");
  const canPublish = can(v, "release", "approve");

  const release = version
    ? await getRelease(v, version).catch((e) => {
        if (e instanceof NotFoundError) notFound();
        throw e;
      })
    : null;
  if (release && release.status !== "draft") redirect(`/t-m11?v=${encodeURIComponent(release.version)}`);
  if (release ? !release.can.edit && !release.can.publish : !canCreate) redirect("/t-m11");

  const [available, uat] = await Promise.all([
    canCreate || canUpdate ? releasableTickets(v) : Promise.resolve([]),
    listTickets(v, { status: ["UAT"], size: 20 }),
  ]);

  return (
    <Screen
      draft={
        release
          ? {
              id: release.id,
              version: release.version,
              releaseDate: release.releaseDate,
              summary: release.summary,
              ticketIds: release.items.map((i) => i.ticketId),
              tickets: release.items.map((i) => ({ id: i.ticketId, number: i.number, title: i.title, classification: i.classification })),
            }
          : null
      }
      available={available.map((t) => ({ id: t.id, number: t.number, title: t.title, classification: t.classification }))}
      inUat={uat.rows.map((t) => ({ id: t.id, number: t.number, title: t.title, classification: t.classification }))}
      today={fmtIso(new Date())}
      canSave={release ? release.can.edit : canCreate}
      canPublish={release ? release.can.publish : canCreate && canPublish}
      canDelete={!!release?.can.delete}
    />
  );
}
