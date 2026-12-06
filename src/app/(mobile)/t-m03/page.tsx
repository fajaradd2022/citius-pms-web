import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { getBoard } from "@/server/services/board";
import Screen from "@/screens/tim-mobile/TM03BoardGeserPerKolom";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M03");

/** `/t-m03?col=3&mine=1&q=…` */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M03");
  const sp = await searchParams;
  const mine = one(sp.mine) === "1";
  const q = one(sp.q)?.trim() ?? "";
  const board = await getBoard(v, { mine, q: q || undefined });
  const col = Number(one(sp.col)) || undefined;
  return <Screen board={board} columnId={col} mine={mine} q={q} />;
}
