import { TimTabBar } from "@/components/layout/MobileTabBar";
import { BoardMobile, type BoardData } from "@/components/team-mobile/BoardMobile";

/**
 * T-M03 · Board (geser per kolom)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node EjgWy), 390x844 px.
 * Data: `getBoard` – satu kolom per layar (geser / ketuk tab), ketuk kartu → T-M05, tombol ⇄ → sheet "Pindah ke…".
 */
export default function TM03BoardGeserPerKolom({ board, columnId, mine, q }: { board: BoardData; columnId?: number; mine: boolean; q: string }) {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <BoardMobile board={board} initialColumnId={columnId} mine={mine} q={q} />
      <TimTabBar active="Board" />
    </div>
  );
}
