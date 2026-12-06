import { notFound } from "next/navigation";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { releasePublisher } from "@/server/services/customer-extra";
import { getRelease, listReleases } from "@/server/services/release";
import Screen from "@/screens/customer-desktop/CD07RiwayatRilis";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D07");

/** `/c-d07` (rilis terbaru terbuka) atau `/c-d07?v=v1.1`. */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D07");
  const want = one((await searchParams).v);
  const releases = await listReleases(v);
  const version = want ?? releases[0]?.version;
  const selected = version
    ? await getRelease(v, version).catch((e) => {
        if (e instanceof NotFoundError) notFound();
        throw e;
      })
    : null;
  const publisher = selected ? await releasePublisher(v, selected.publishedBy) : null;
  return <Screen releases={releases} selected={selected} publisher={publisher} />;
}
