/**
 * Status tiket - PRD §7.3 (internal vs tampilan customer) & §7.4 (aturan transisi).
 * Satu sumber kebenaran untuk label, warna, dan aturan aksi di UI.
 */
export type TicketStatus =
  | "NEW"
  | "TRIAGE"
  | "NEED_INFO"
  | "ANALYSIS"
  | "SCOPE_DRAFTING"
  | "SCOPE_WAITING_APPROVAL"
  | "SCOPE_APPROVED"
  | "DISPUTE"
  | "WAITING_CREDIT"
  | "IN_DEVELOPMENT"
  | "UAT"
  | "READY_RELEASE"
  | "CLOSED"
  | "CANCELLED"
  | "TERMINATED";

export type StatusTone = "gray" | "blue" | "yellow" | "purple" | "navy" | "lime" | "green" | "dark";

type StatusDef = {
  /** Label sederhana yang dilihat customer. */
  customerLabel: string;
  tone: StatusTone;
  /** Status menunggu aksi customer (⚠️) - tampil paling atas & disorot. */
  awaitsCustomer?: boolean;
};

export const TICKET_STATUS: Record<TicketStatus, StatusDef> = {
  NEW: { customerLabel: "Diterima", tone: "gray" },
  TRIAGE: { customerLabel: "Sedang Ditinjau", tone: "blue" },
  NEED_INFO: { customerLabel: "Butuh Info Anda", tone: "yellow", awaitsCustomer: true },
  ANALYSIS: { customerLabel: "Sedang Ditinjau", tone: "blue" },
  SCOPE_DRAFTING: { customerLabel: "Menyiapkan Ruang Lingkup", tone: "blue" },
  SCOPE_WAITING_APPROVAL: { customerLabel: "Menunggu Persetujuan Anda", tone: "yellow", awaitsCustomer: true },
  SCOPE_APPROVED: { customerLabel: "Ruang Lingkup Disetujui", tone: "blue" },
  DISPUTE: { customerLabel: "Sedang Ditinjau Manajemen", tone: "purple" },
  WAITING_CREDIT: { customerLabel: "Menunggu Kredit / Antre", tone: "gray" },
  IN_DEVELOPMENT: { customerLabel: "Under Development", tone: "navy" },
  UAT: { customerLabel: "Siap Dicek (UAT)", tone: "yellow", awaitsCustomer: true },
  READY_RELEASE: { customerLabel: "Menunggu Rilis", tone: "lime" },
  CLOSED: { customerLabel: "Selesai", tone: "green" },
  CANCELLED: { customerLabel: "Dibatalkan", tone: "gray" },
  TERMINATED: { customerLabel: "Dihentikan", tone: "dark" },
};

/** Kelas Tailwind per warna status (badge pill + titik). */
export const STATUS_TONE_CLASS: Record<StatusTone, { pill: string; dot: string }> = {
  gray: { pill: "bg-line-2 text-ink-soft", dot: "bg-ink-soft" },
  blue: { pill: "bg-info-tint text-info-dark", dot: "bg-info-dark" },
  yellow: { pill: "bg-warning-tint text-warning-dark", dot: "bg-warning-dark" },
  purple: { pill: "bg-purple-tint text-[#5B21B6]", dot: "bg-purple" },
  navy: { pill: "bg-[#E0E7FF] text-navy", dot: "bg-navy" },
  lime: { pill: "bg-[#ECFCCB] text-[#3F6212]", dot: "bg-[#3F6212]" },
  green: { pill: "bg-success-tint text-success-dark", dot: "bg-success-dark" },
  dark: { pill: "bg-ink-soft text-white", dot: "bg-white" },
};

/** Pelapor boleh mengubah tiket selama Diterima / Butuh Info (PRD §7.6, §12.6c). */
export function reporterCanEdit(status: TicketStatus): boolean {
  return status === "NEW" || status === "NEED_INFO";
}

/**
 * Urutan default tabel tiket (PRD §12.6b): status yang menunggu tindakan di atas,
 * lalu Tgl/Jam Lapor terbaru. `reportedAt` berformat ISO agar bisa dibandingkan sebagai string.
 */
export function compareTicketsDefault(
  a: { status: TicketStatus; reportedAt: string },
  b: { status: TicketStatus; reportedAt: string },
): number {
  const act = Number(!!TICKET_STATUS[b.status].awaitsCustomer) - Number(!!TICKET_STATUS[a.status].awaitsCustomer);
  return act !== 0 ? act : b.reportedAt.localeCompare(a.reportedAt);
}
