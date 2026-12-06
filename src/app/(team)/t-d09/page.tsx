import { notFound, redirect } from "next/navigation";
import { can } from "@/server/access";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { releaseCandidates, releaseVersionById, userName } from "@/server/services/docs-extra";
import { getRelease } from "@/server/services/release";
import Screen from "@/screens/tim-desktop/TD09BuatReleaseMultiTiket";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D09");

/** `/t-d09` (baru) · `/t-d09?tickets=1,2` (pilih dari Inbox) · `/t-d09?id=3` (draft / lihat yang sudah dipublish). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D09");
  const sp = await searchParams;
  const id = Number(one(sp.id));
  const canCreate = can(v, "release", "create");
  const preselectRaw = (one(sp.tickets) ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);

  if (!Number.isInteger(id) || id <= 0) {
    if (!canCreate) redirect("/t-d09a");
    const candidates = await releaseCandidates(v);
    const lines = candidates.map((c) => ({ ticketId: c.id, itemId: null, number: c.number, title: c.title, module: c.module, classification: c.classification, mouNumber: c.mouNumber, mandays: c.mandays, note: c.uatNote }));
    // Tanpa `?tickets=` semua tiket Menunggu Rilis dicentang (bisa dihapus centangnya).
    const preselect = preselectRaw.length ? preselectRaw.filter((t) => lines.some((l) => l.ticketId === t)) : lines.map((l) => l.ticketId);
    return <Screen draft={null} status="new" lines={lines} preselect={preselect} canEdit canPublish={can(v, "release", "approve")} canDelete={false} />;
  }

  const r = await releaseVersionById(v, id)
    .then((version) => getRelease(v, version))
    .catch((e) => {
      if (e instanceof NotFoundError) notFound();
      throw e;
    });
  const existing = r.items.map((i) => ({ ticketId: i.ticketId, itemId: i.id, number: i.number, title: i.title, module: i.module, classification: i.classification, mouNumber: i.mouNumber, mandays: i.mandays, note: i.changeNote }));
  const candidates = r.can.edit && canCreate ? await releaseCandidates(v) : [];
  const lines = [...existing, ...candidates.map((c) => ({ ticketId: c.id, itemId: null, number: c.number, title: c.title, module: c.module, classification: c.classification, mouNumber: c.mouNumber, mandays: c.mandays, note: c.uatNote }))];
  const by = await userName(r.publishedBy);
  return (
    <Screen
      draft={{ id: r.id, version: r.version, releaseDate: r.releaseDate, summary: r.summary }}
      status={r.status === "published" ? "published" : "draft"}
      published={{ at: r.publishedAt, by }}
      lines={lines}
      preselect={preselectRaw.filter((t) => candidates.some((c) => c.id === t))}
      canEdit={r.can.edit}
      canPublish={r.can.publish}
      canDelete={r.can.delete}
    />
  );
}
