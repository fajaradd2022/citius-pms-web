import TM17DetailTiketDiskusiProgres from "@/screens/tim-mobile/TM17DetailTiketDiskusiProgres";
import type { Member } from "@/components/team-mobile/TicketTeamActions";
import type { TicketDetail } from "@/server/services/ticket-query";
import type { SlaProgress } from "@/server/services/team-mobile-extra";

/**
 * T-M17b · Detail Tiket – Sheet Tindakan L1
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node S1INXU), 390x1098 px.
 * Layar T-M17 dengan bottom sheet tindakan terbuka: prioritas, klasifikasi awal, penanggung jawab,
 * catatan tindak lanjut, Respon Awal / Eskalasi L2, Butuh Info, Jawab & Tutup, jeda SLA (gangguan sisi DSSP).
 */
export default function TM17bDetailTiketSheetTindakanL1(props: { detail: TicketDetail; members: Member[]; sla: SlaProgress[] }) {
  return <TM17DetailTiketDiskusiProgres {...props} sheetOpen />;
}
