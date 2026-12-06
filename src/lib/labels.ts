/** Label tampilan untuk enum database (PRD §7.1, §7.7, §8.3). Aman dipakai di client. */

export const CLASSIFICATION_LABEL = {
  QUESTION: "Pertanyaan",
  DATA_MASTER: "Data Master",
  BUG: "Bug",
  CR: "CR",
} as const;

export const REQUEST_TYPE_LABEL = {
  BUG: "Ada error / tidak jalan",
  CR: "Minta perubahan / tambahan",
  QUESTION: "Tanya / minta panduan",
} as const;

export const PRIORITY_LABEL = { CRITICAL: "Kritis", HIGH: "Tinggi", NORMAL: "Normal" } as const;

export const URGENCY_LABEL = { URGENT: "Mendesak", NORMAL: "Normal", LOW: "Tidak mendesak" } as const;

export const RESPONSE_STATUS_LABEL = {
  PENDING: "Belum Direspon",
  ON_TIME: "Direspon – Tepat Waktu",
  LATE: "Direspon – Terlambat",
} as const;

export const MOU_STATUS_LABEL = {
  draft: "Draft",
  waiting_sign: "Menunggu TTD",
  signed: "Disetujui",
  waiting_credit: "Menunggu Kredit",
  rejected: "Revisi",
  dispute: "Sengketa",
  expired: "Kedaluwarsa",
  cancelled: "Dibatalkan",
} as const;

export const CREDIT_KIND_LABEL = {
  topup: "TOP-UP",
  allocate: "ALOKASI MoU",
  consume: "POTONG",
  unallocate: "LEPAS ALOKASI",
  carry_over: "CARRY OVER",
  expire: "HANGUS",
} as const;

/** Format nomor tiket untuk URL (PRD §7.7: `/` → `-`) dan sebaliknya. */
export const ticketSlug = (number: string) => number.replace("/", "-");
export const ticketFromSlug = (slug: string) => slug.replace(/^(C-\d{4})-(\d+)$/, "$1/$2");

/** Tanggal & jam WIB (PRD §15 zona waktu). */
const WIB = "Asia/Jakarta";
export function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const x = typeof d === "string" ? new Date(d) : d;
  return x.toLocaleDateString("en-GB", { timeZone: WIB, day: "2-digit", month: "2-digit", year: "numeric" }).replaceAll("/", "-");
}
export function fmtTime(d: Date | string | null | undefined): string {
  if (!d) return "";
  const x = typeof d === "string" ? new Date(d) : d;
  return x.toLocaleTimeString("en-GB", { timeZone: WIB, hour: "2-digit", minute: "2-digit" });
}
export const fmtDateTime = (d: Date | string | null | undefined) => (d ? `${fmtDate(d)} ${fmtTime(d)}` : "—");

const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
/** `12 Des 2026` */
export function fmtLongDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const [y, m, day] = fmtIso(d).split("-").map(Number);
  return `${day} ${MONTHS_ID[m - 1]} ${y}`;
}
/** `YYYY-MM-DD` menurut WIB. */
export function fmtIso(d: Date | string): string {
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const x = typeof d === "string" ? new Date(d) : d;
  return new Date(x.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
}

export const fmtMandays = (n: number | string | null | undefined) => {
  if (n == null || n === "") return "—";
  const v = Number(n);
  return `${Number.isInteger(v) ? v : v.toFixed(1).replace(".", ",")} md`;
};

/** Durasi menit kerja → "3 jam 20 mnt" / "2 hari 1 jam" (hari = hari kerja 9 jam tidak dipakai: tampilkan jam). */
export function fmtMinutes(min: number): string {
  const neg = min < 0;
  const m = Math.abs(Math.round(min));
  const h = Math.floor(m / 60);
  const r = m % 60;
  const s = h >= 24 ? `${Math.floor(h / 24)} hari ${h % 24} jam` : h > 0 ? `${h} jam${r ? ` ${r} mnt` : ""}` : `${r} mnt`;
  return neg ? `lewat ${s}` : s;
}
