import { CardDetailMobile, type CardDetail } from "@/components/team-mobile/CardDetailMobile";
import type { MoveColumn } from "@/components/team-mobile/BoardMoveSheet";

/**
 * T-M05 · Detail Kartu
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node GkBXm), 390x844 px.
 * Data: `getCardDetail` + kolom board (sheet "Pindah ke…") + anggota tim (PIC).
 * Aksi: updateCard (tenggat), checklist, komentar internal, PIC, pindah kolom (work.ts).
 */
export default function TM05DetailKartu(props: { card: CardDetail; columns: MoveColumn[]; members: { id: string; name: string; level: string | null; jobTitle: string }[]; canUpdate: boolean }) {
  return <CardDetailMobile {...props} />;
}
