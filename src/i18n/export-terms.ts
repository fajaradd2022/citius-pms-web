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
  "Daftar Release": "Release List",
  "Master Data – User": "Master Data – Users",
  "Laporan Tim – SLA & Respon": "Team Report – SLA & Response",
  "Tugas Saya": "My Tasks",
  "Board Kanban": "Kanban Board",
  "Judul Kartu": "Card Title",
  "Kolom": "Column",
  "Internal": "Internal",
  "Master Data – Modul & Kata Kunci": "Master Data – Modules & Keywords",
  "API Key": "API Keys",
  // Header kolom
  "Tugas": "Task",
  "Sumber": "Source",
  "Tenggat": "Due",
  "Kata Kunci": "Keywords",
  "Jumlah Tiket": "Tickets",
  "Prefix": "Prefix",
  "Organisasi": "Organisation",
  "Scope": "Scopes",
  "Kedaluwarsa": "Expires",
  "Terakhir dipakai": "Last used",
  // Nilai sel
  "Kartu Kanban": "Kanban card",
  "Tindakan tiket": "Ticket action",
  "Dalam batas": "On track",
  "Hampir lewat": "Due soon",
  "Lewat": "Overdue",
  "Dijeda": "Paused",
  "Dicabut": "Revoked",
  // Header kolom (umum)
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
  "Tiket": "Tickets",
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
};

/** Teks sumber Indonesia → bahasa tujuan (tetap teks asli bila tidak ada di kamus). */
export function term(text: string, locale: Locale): string {
  return locale === "en" ? (TERMS[text] ?? text) : text;
}

/** Subjudul dinamis export. */
const SUBTITLES: [RegExp, (...g: string[]) => string][] = [
  [/^(\d+) tiket( · cari "(.*)")?$/, (n, _x, q) => `${n} tickets${q ? ` · search "${q}"` : ""}`],
  [/^(\d+) entri$/, (n) => `${n} entries`],
  [/^(\d+) tugas$/, (n) => `${n} tasks`],
  [/^(\d+) kartu$/, (n) => `${n} cards`],
  [/^(\d+) modul$/, (n) => `${n} modules`],
  [/^(\d+) key$/, (n) => `${n} keys`],
  [/^Total ([\d.,-]+) · Terpakai ([\d.,-]+) · Tersedia ([\d.,-]+) md$/, (a, b, c) => `Total ${a} · Used ${b} · Available ${c} md`],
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
