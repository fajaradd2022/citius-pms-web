import { useCallback } from "react";
import { useLocale } from "next-intl";
import type { Locale } from "./config";

/**
 * Teks bawaan sistem yang disimpan service di database (catatan event timeline, pesan sistem di thread,
 * nilai default Catatan Tindak Lanjut, alasan penutupan) - ditulis Indonesia, diterjemahkan saat ditampilkan.
 * Teks yang ditulis manusia (catatan L1, alasan customer) tidak cocok dengan pola & tampil apa adanya.
 */
const EXACT: Record<string, string> = {
  "Tiket dibuat": "Ticket created",
  "CR pengganti": "Replacement CR",
  "Tiket diterima, menunggu ditinjau": "Ticket received, awaiting review",
  "Menunggu analisis tim": "Awaiting team analysis",
  "Tiket hasil import": "Imported ticket",
  "Tiket diterima (import)": "Ticket received (import)",
  "Eskalasi ke L2": "Escalated to L2",
  "Customer membalas permintaan info": "Customer replied to the info request",
  "Dikonfirmasi selesai oleh pelapor": "Confirmed resolved by the reporter",
  "Pelapor mengonfirmasi tiket selesai.": "The reporter confirmed the ticket is resolved.",
  "Ditetapkan Bug": "Set as Bug",
  "Ditetapkan CR – penyusunan ruang lingkup": "Set as CR – scope drafting",
  "Eskalasi sengketa ke Manajemen": "Dispute escalated to management",
  "Hasil UAT belum sesuai – diperbaiki developer": "UAT result not right yet – being fixed by the developer",
  "Kartu ditarik kembali dari Siap UAT oleh tim": "Card pulled back from Ready for UAT by the team",
  "Lolos UAT, masuk rilis berikutnya": "Passed UAT, in the next release",
  "Menunggu kredit / antre periode berikut": "Awaiting credit / queued for the next period",
  // Ruang lingkup CR di tiket (scope.ts) - Catatan Tindak Lanjut & catatan ledger
  "Menyiapkan ruang lingkup CR": "Preparing the CR scope",
  "Ruang lingkup diajukan – mohon tinjau & setujui di Diskusi": "Scope submitted – please review & approve in the Discussion",
  "Ruang lingkup diedit – mohon setujui ulang di Diskusi": "Scope edited – please re-approve in the Discussion",
  "Ruang lingkup diminta revisi – sedang ditinjau tim": "Scope revision requested – under team review",
  "Ruang lingkup disetujui – developer menentukan mandays & jadwal": "Scope approved – the developer sets the mandays & schedule",
  "Ruang lingkup diputuskan manajemen – developer menentukan mandays & jadwal": "Scope decided by management – the developer sets the mandays & schedule",
  "Ruang lingkup direvisi sesuai keputusan manajemen": "Scope being revised per the management decision",
  "Persetujuan ruang lingkup dibatalkan customer": "Scope approval withdrawn by the customer",
  "Tiket dibatalkan": "Ticket cancelled",
  "ruang lingkup diedit – menunggu persetujuan ulang": "scope edited – awaiting re-approval",
  "ruang lingkup diminta revisi": "scope revision requested",
  "persetujuan ruang lingkup dibatalkan": "scope approval withdrawn",
  // Variabel template WA (keputusan ruang lingkup, tindakan)
  "DISETUJUI": "APPROVED",
  "DIMINTA REVISI": "REVISION REQUESTED",
  "PERSETUJUAN DIBATALKAN": "APPROVAL WITHDRAWN",
  "DISETUJUI MANAJEMEN": "APPROVED BY MANAGEMENT",
  "DIKEMBALIKAN UNTUK REVISI (MANAJEMEN)": "RETURNED FOR REVISION (MANAGEMENT)",
  "\nMohon tinjau & setujui versi terbaru.": "\nPlease review & approve the latest version.",
  "Sedang dikerjakan developer": "Being worked on by the developer",
  "Sedang diperbaiki developer": "Being fixed by the developer",
  "Sedang ditinjau manajemen": "Under management review",
  "Siap dicek (UAT)": "Ready to check (UAT)",
  "Sudah dijawab – mohon konfirmasi": "Answered – please confirm",
  "CR dibatalkan": "CR cancelled",
  "UAT sesuai": "UAT accepted",
  "UAT tidak direspon sampai batas waktu – otomatis dianggap sesuai": "No UAT response by the deadline – automatically accepted",
  "UAT otomatis dianggap sesuai (tidak ada respon sampai batas waktu).": "UAT automatically accepted (no response by the deadline).",
  "Hasil UAT: Sesuai ✅": "UAT result: Accepted ✅",
  "Gangguan di sisi DSSP – SLA dihentikan sementara.": "Issue on the DSSP side – SLA paused.",
  "Akses pulih – SLA dilanjutkan.": "Access restored – SLA resumed.",
  "Perlu analisis SPV": "Needs SPV analysis",
  // Catatan ledger kredit (credit.ts)
  "Saldo awal periode": "Opening balance",
  "Tutup periode": "Period closed",
  // Keterangan kartu jatuh tempo (jobs.ts)
  "sudah lewat tenggat": "is past its due date",
  "jatuh tempo besok": "is due tomorrow",
};

const PATTERNS: [RegExp, (...g: string[]) => string][] = [
  [/^Respon awal · prioritas (\w+)$/, (p) => `First response · priority ${p}`],
  [/^Ruang lingkup v(\d+) diajukan$/, (n) => `Scope v${n} submitted`],
  [/^Ruang lingkup v(\d+) disetujui ([\s\S]+)$/, (n, who) => `Scope v${n} approved by ${who}`],
  [/^Ruang lingkup diedit \(v(\d+)\) – wajib disetujui ulang$/, (n) => `Scope edited (v${n}) – re-approval required`],
  [/^Minta revisi ruang lingkup v(\d+): ([\s\S]+)$/, (n, x) => `Scope v${n} revision requested: ${x}`],
  [/^Persetujuan ruang lingkup v(\d+) dibatalkan: ([\s\S]+)$/, (n, x) => `Scope v${n} approval withdrawn: ${x}`],
  [/^Eskalasi sengketa ke Manajemen: ([\s\S]+)$/, (x) => `Dispute escalated to management: ${x}`],
  [/^Mandays ([\d.,]+) md dialokasikan – mulai dikerjakan$/, (n) => `${n} md mandays allocated – work started`],
  [/^(\d+) minggu$/, (n) => `${n} week${n === "1" ? "" : "s"}`],
  [/^(\d+) hari kerja$/, (n) => `${n} working day${n === "1" ? "" : "s"}`],
  [/^Keputusan final manajemen: ([\s\S]+)$/, (x) => `Final management decision: ${x}`],
  [/^Keputusan manajemen: ([\s\S]+)$/, (x) => `Management decision: ${x}`],
  [/^Saldo kredit kurang \(tersedia ([\d.,]+) md, perlu ([\d.,]+) md\)$/, (a, b) => `Insufficient credit (available ${a} md, needed ${b} md)`],
  [/^CR dihentikan – kredit ([\d.,]+) md dipotong sesuai mandays dari developer$/, (n) => `CR terminated – ${n} md credit deducted per the developer's mandays`],
  [/^Dirilis di (\S+)$/, (v) => `Released in ${v}`],
  [/^Sudah rilis di (\S+)$/, (v) => `Released in ${v}`],
  [/^Diganti dengan (\S+)$/, (n) => `Replaced by ${n}`],
  [/^Tidak ada konfirmasi pelapor dalam (\d+) hari kerja – ditutup otomatis$/, (d) => `No confirmation from the reporter within ${d} working days – closed automatically`],
  [/^UAT belum sesuai: ([\s\S]+)$/, (x) => `UAT not right yet: ${x}`],
  [/^Hasil UAT: Belum sesuai\.\n([\s\S]+)$/, (x) => `UAT result: Not right yet.\n${x}`],
  [/^Siap dicek \(UAT\)\.\n([\s\S]+)$/, (x) => `Ready to check (UAT).\n${x}`],
  [/^Import batch #(\d+)$/, (n) => `Import batch #${n}`],
  [/^CR dihentikan: ([\s\S]+)$/, (x) => `CR terminated: ${x}`],
  [/^Periode (\S+) s\.d\. (\S+)$/, (a, b) => `Period ${a} to ${b}`],
  [/^(\S+) dialokasikan$/, (n) => `${n} allocated`],
  [/^(\S+) dialokasikan \(mandays developer\)$/, (n) => `${n} allocated (developer mandays)`],
  [/^Sisa ([\d.,]+) md$/, (n) => `${n} md remaining`],
  [/^Rilis (\S+)$/, (v) => `Release ${v}`],
  // "<no. tiket> – <catatan sistem>" (unallocate di ledger)
  [/^(\S+) – ([\s\S]+)$/, (a, b) => `${a} – ${translateSystemText(b, "en")}`],
];

export function translateSystemText(text: string | null | undefined, locale: Locale): string {
  if (!text) return text ?? "";
  if (locale === "id") return text;
  if (EXACT[text]) return EXACT[text];
  for (const [re, fn] of PATTERNS) {
    const m = re.exec(text);
    if (m) return fn(...m.slice(1));
  }
  return text;
}

const MONTH_EN: Record<string, string> = { Mei: "May", Agu: "Aug", Okt: "Oct", Des: "Dec" };

/**
 * Variabel template notifikasi (PRD §10.4) dibentuk service dalam bahasa Indonesia - teks sistem & tanggal
 * `12 Des 2026` dilokalkan untuk penerima berbahasa Inggris. Data (judul tiket, nama) tidak berubah.
 */
export function localizeVar<T>(value: T, locale: Locale): T {
  if (typeof value !== "string" || locale === "id") return value;
  return translateSystemText(value, locale).replace(
    /\b(\d{1,2}) (Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov|Des) (\d{4})\b/g,
    (_, d, m: string, y) => `${d} ${MONTH_EN[m] ?? m} ${y}`,
  ) as T;
}

/** `const sys = useSystemText(); sys(t.followUpNote)` - server & client component. */
export function useSystemText() {
  const locale = useLocale() as Locale;
  return useCallback((text: string | null | undefined) => translateSystemText(text, locale), [locale]);
}
