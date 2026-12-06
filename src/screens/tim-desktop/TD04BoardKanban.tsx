import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import { CardModal, type CardDetail, type CardExtras } from "@/components/board/CardModal";
import type { BoardData } from "@/components/board/BoardCard";

/**
 * T-D04 · Board Kanban
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node SukZm), 1920x854 px.
 * Data: `getBoard` (kolom + kartu, filter URL) - drag & drop → `moveCardAction`. `?card=<id>` membuka T-D05 sebagai modal.
 */
export type TD04Props = {
  board: BoardData;
  boardName: string;
  members: { id: string; name: string; level: string | null }[];
  modules: { id: number; name: string }[];
  card: { detail: CardDetail; extras: CardExtras } | null;
  closeHref: string;
};

export default function TD04BoardKanban({ board, boardName, members, modules, card, closeHref }: TD04Props) {
  const t = useTranslations("TD04");
  const total = board.columns.reduce((s, c) => s + c.cards.length, 0);
  const linked = board.columns.reduce((s, c) => s + c.cards.filter((x) => x.ticketNumber).length, 0);
  return (
    <>
      <DesktopTopbar title={t("title", { name: boardName })} subtitle={t("subtitle", { total, linked })} />
      <KanbanBoard board={board} members={members} modules={modules} modalOpen={!!card} />
  
      {card && (
        <CardModal
          card={card.detail}
          extras={card.extras}
          columns={board.columns.map((c) => ({ id: c.id, name: c.name, systemKey: c.systemKey }))}
          members={members}
          canUpdate={board.canUpdate}
          canDelete={board.canDelete}
          closeHref={closeHref}
        />
      )}
    </>
  );
}
