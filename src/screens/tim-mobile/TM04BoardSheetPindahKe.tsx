import { TimTabBar } from "@/components/layout/MobileTabBar";
import { BoardMobile, type BoardData } from "@/components/team-mobile/BoardMobile";

/**
 * T-M04 · Board – Sheet Pindah ke…
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node L9u67s), 390x844 px.
 * Board yang sama dengan T-M03, sheet "Pindah ke…" terbuka untuk `?card=` (PRD §9: mobile tanpa drag).
 * Siap UAT wajib Catatan UAT ≥ 10 karakter; Done terkunci untuk kartu tiket.
 */
export default function TM04BoardSheetPindahKe({ board, cardId, columnId }: { board: BoardData; cardId: number; columnId: number }) {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <BoardMobile board={board} initialColumnId={columnId} sheetCardId={cardId} mine={false} q="" />
      <TimTabBar active="Board" />
    </div>
  );
}
