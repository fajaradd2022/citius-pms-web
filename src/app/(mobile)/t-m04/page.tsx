import { notFound, redirect } from "next/navigation";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { getBoard } from "@/server/services/board";
import Screen from "@/screens/tim-mobile/TM04BoardSheetPindahKe";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M04");

/** `/t-m04?card=12` – board dengan sheet "Pindah ke…" terbuka untuk kartu tersebut. */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M04");
  const cardId = Number(one((await searchParams).card));
  if (!cardId) redirect("/t-m03");
  const board = await getBoard(v);
  const col = board.columns.find((c) => c.cards.some((k) => k.id === cardId));
  if (!col) notFound();
  // Tanpa izin Ubah board, sheet tidak berguna – tampilkan detail kartu saja.
  if (!board.canUpdate) redirect(`/t-m05?card=${cardId}`);
  return <Screen board={board} cardId={cardId} columnId={col.id} />;
}
