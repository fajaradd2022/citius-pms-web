import type { Locale } from "./config";

/**
 * Judul & header kolom export Excel/PDF dan teks dokumen PDF (ditulis Indonesia sebagai teks sumber).
 * Header seperti "No. Tiket" mengandung titik sehingga tidak dipakai sebagai kunci next-intl.
 */
const TERMS: Record<string, string> = {
  // Judul tabel
  "Daftar Tiket": "Ticket List",
  "Inbox Tiket": "Ticket Inbox",
  "Audit Log": "Audit Log",
  "Kredit Mandays": "Mandays Credit",
  "Daftar MoU": "MoU List",
  "Daftar Release": "Release List",
  "Master Data – User": "Master Data – Users",
  "Laporan Tim – SLA & Respon": "Team Report – SLA & Response",
  // Header kolom
  "No. Tiket": "Ticket No.",
  "Tgl Lapor": "Report Date",
  "Jam Lapor": "Report Time",
  "Modul": "Module",
  "Judul Tiket": "Ticket Title",
  "Deskripsi Masalah": "Problem Description",
  "Hasil yang Diharapkan": "Expected Result",
  "Acuan Baseline / CR": "Baseline / CR Reference",
  "Lampiran": "Attachments",
  "Status Respon": "Response Status",
  "Status Tiket": "Ticket Status",
  "Catatan Tindak Lanjut": "Follow-up Note",
  "Update Terakhir": "Last Update",
  "Klasifikasi": "Classification",
  "Analisis Developer": "Developer Analysis",
  "Prioritas": "Priority",
  "Urgensi": "Urgency",
  "Penanggung Jawab": "Owner",
  "No. MoU": "MoU No.",
  "No. Release": "Release No.",
  "Mandays": "Mandays",
  "Pelapor": "Reporter",
  "No. Tiket Lama": "Legacy Ticket No.",
  "Waktu": "Time",
  "Pengguna": "User",
  "Aksi": "Action",
  "Objek": "Object",
  "Sebelum": "Before",
  "Sesudah": "After",
  "IP / Perangkat": "IP / Device",
  "Tanggal": "Date",
  "Jenis": "Type",
  "Referensi": "Reference",
  "Keterangan": "Description",
  "Saldo Tersedia": "Available Balance",
  "Oleh": "By",
  "Status": "Status",
  "Jumlah CR": "CR Count",
  "Tiket": "Tickets",
  "Total md": "Total md",
  "Jadwal": "Schedule",
  "Dikirim": "Sent",
  "Versi": "Version",
  "CR": "CR",
  "Bug": "Bug",
  "Ringkasan": "Summary",
  "Nama": "Name",
  "Username": "Username",
  "Pihak": "Party",
  "Role": "Role",
  "Layer": "Layer",
  "No. WA": "WhatsApp No.",
  "SLA": "SLA",
  "Selesai": "Completed",
  "Tepat waktu": "On time",
  "Kepatuhan %": "Compliance %",
  "Judul": "Title",
  // Nilai
  "Aktif": "Active",
  "Nonaktif": "Inactive",
  "Draft": "Draft",
  "Dipublish": "Published",
  "Sistem": "System",
  "s.d.": "to",
  // Dokumen PDF
  "Dicetak": "Printed",
  "Hal.": "Page",
  "Tanggal rilis": "Release date",
  "Jumlah tiket": "Ticket count",
  "Daftar Perubahan": "Changes",
  "Catatan perubahan": "Change note",
  "Md": "Md",
  "Dokumen Version Release": "Version Release Document",
  "Dipublish oleh": "Published by",
  "Revisi ke-": "Revision ",
  "Penandatangan": "Signatory",
  "Jadwal keseluruhan": "Overall schedule",
  "Item Change Request": "Change Request Items",
  "Judul / Modul": "Title / Module",
  "Ruang lingkup": "Scope",
  "Di luar lingkup": "Out of scope",
  "Total & Kredit": "Total & Credit",
  "Total mandays": "Total mandays",
  "Saldo tersedia sebelum": "Available balance before",
  "Perkiraan saldo sesudah rilis": "Estimated balance after release",
  "Syarat & Ketentuan": "Terms & Conditions",
  "Disetujui secara elektronik oleh": "Electronically approved by",
  "pada": "on",
  "Hash dokumen": "Document hash",
  "belum dikirim": "not sent yet",
};

/** Teks sumber Indonesia → bahasa tujuan (tetap teks asli bila tidak ada di kamus). */
export function term(text: string, locale: Locale): string {
  return locale === "en" ? (TERMS[text] ?? text) : text;
}

/** Subjudul dinamis export. */
const SUBTITLES: [RegExp, (...g: string[]) => string][] = [
  [/^(\d+) tiket( · cari "(.*)")?$/, (n, _x, q) => `${n} tickets${q ? ` · search "${q}"` : ""}`],
  [/^(\d+) entri$/, (n) => `${n} entries`],
  [/^Total ([\d.,-]+) · Terpakai ([\d.,-]+) · Tersedia ([\d.,-]+) md$/, (a, b, c) => `Total ${a} · Used ${b} · Available ${c} md`],
  [/^(\d+) MoU$/, (n) => `${n} MoUs`],
  [/^(\d+) release$/, (n) => `${n} releases`],
  [/^(\d+) user$/, (n) => `${n} users`],
  [/^(\S+) s\.d\. (\S+) · (\d+) tiket masuk · respon tepat waktu (\S+)%$/, (a, b, n, p) => `${a} to ${b} · ${n} incoming tickets · on-time response ${p}%`],
  [/^(\d+) tiket · (\d+) selesai · kredit terpakai ([\d.,-]+) md · tersedia ([\d.,-]+) md$/, (a, b, c, d) => `${a} tickets · ${b} completed · credit used ${c} md · available ${d} md`],
  [/^Laporan Bulanan (\S+)$/, (m) => `Monthly Report ${m}`],
];

export function subtitle(text: string, locale: Locale): string {
  if (locale !== "en") return text;
  for (const [re, fn] of SUBTITLES) {
    const m = re.exec(text);
    if (m) return fn(...m.slice(1));
  }
  return term(text, locale);
}
