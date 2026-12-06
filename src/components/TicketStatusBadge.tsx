import { useLabels } from "@/i18n/labels";
import { STATUS_TONE_CLASS, TICKET_STATUS, type TicketStatus } from "@/lib/ticket-status";

/**
 * Badge status tiket (PRD §7.3). Customer melihat label sederhana (sesuai bahasa), Tim melihat status internal.
 * Status selalu tampil dengan teks + warna (bukan warna saja - PRD §12.1 #3).
 */
export function TicketStatusBadge({ status, audience }: { status: TicketStatus; audience: "customer" | "team" }) {
  const L = useLabels();
  const tone = STATUS_TONE_CLASS[TICKET_STATUS[status].tone];
  return (
    <span className={`flex w-fit shrink-0 items-center gap-[6px] rounded-full px-[8px] py-[2px] ${tone.pill}`}>
      <span className={`size-[6px] shrink-0 rounded-full ${tone.dot}`} />
      <span className="whitespace-nowrap text-[11px] font-semibold">{L.status(status, audience)}</span>
    </span>
  );
}
