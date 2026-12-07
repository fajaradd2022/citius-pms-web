/**
 * Template default pesan WA & notifikasi in-app per event (PRD §10.2–10.3), Indonesia & Inggris.
 * Di-seed ke tabel `wa_templates`; Super Admin bisa mengubahnya. Variabel ditulis `{nama}`.
 * Baris pertama = judul notifikasi in-app.
 */
export type TemplateDef = { name: string; optional?: boolean; reminder?: boolean; id: string; en: string };

export const NOTIFY_EVENTS = {
  ticket_created: {
    name: "Tiket dibuat (grup)",
    id: "🎫 *Tiket Baru* {no_tiket}\nModul : {modul}\nJudul : {judul}\nDari  : {pelapor} ({organisasi})\nUrgensi: {urgensi}\n\nLihat: {link}",
    en: "🎫 *New Ticket* {no_tiket}\nModule : {modul}\nTitle  : {judul}\nFrom   : {pelapor} ({organisasi})\nUrgency: {urgensi}\n\nView: {link}",
  },
  l1_queue: {
    name: "Tiket baru masuk antrian L1",
    id: "📥 Tiket baru menunggu respon awal\n{no_tiket} · {judul} ({modul})\nTarget respon: {batas}\n\n{link}",
    en: "📥 New ticket awaiting first response\n{no_tiket} · {judul} ({modul})\nResponse due: {batas}\n\n{link}",
  },
  ticket_classified: {
    name: "Tiket diklasifikasi",
    id: "Halo {nama},\nTiket {no_tiket} – {judul} diklasifikasikan sebagai *{klasifikasi}*.\n\n{link}",
    en: "Hello {nama},\nTicket {no_tiket} – {judul} has been classified as *{klasifikasi}*.\n\n{link}",
  },
  need_info: {
    name: "Tim butuh info",
    id: "Halo {nama},\nKami butuh info tambahan untuk tiket {no_tiket} – {judul}:\n\"{pertanyaan}\"\n\nBalas di sini: {link}",
    en: "Hello {nama},\nWe need more information for ticket {no_tiket} – {judul}:\n\"{pertanyaan}\"\n\nReply here: {link}",
  },
  ticket_reply: {
    name: "Balasan baru di tiket",
    id: "💬 Ada balasan baru di tiket {no_tiket} – {judul} dari {pengirim}.\n\n{link}",
    en: "💬 New reply on ticket {no_tiket} – {judul} from {pengirim}.\n\n{link}",
  },
  ticket_mention: {
    name: "Disebut (mention) di diskusi tiket",
    optional: true,
    id: "📣 {pengirim} menyebut Anda di tiket {no_tiket}\n{judul}\n\"{cuplikan}\"\n\nBuka: {link}",
    en: "📣 {pengirim} mentioned you on ticket {no_tiket}\n{judul}\n\"{cuplikan}\"\n\nOpen: {link}",
  },
  ticket_confirm: {
    name: "Tiket dijawab, mohon konfirmasi",
    id: "Halo {nama},\nTiket {no_tiket} – {judul} sudah dijawab tim kami. Mohon konfirmasi apakah sudah selesai (otomatis ditutup dalam {batas_hari} hari kerja).\n\n{link}",
    en: "Hello {nama},\nTicket {no_tiket} – {judul} has been answered. Please confirm it is resolved (auto-closed in {batas_hari} working days).\n\n{link}",
  },
  escalate_l2: {
    name: "Eskalasi ke L2",
    id: "⬆️ Eskalasi ke SPV\n{no_tiket} · {judul} ({modul})\nCatatan L1: {catatan}\n\n{link}",
    en: "⬆️ Escalated to SPV\n{no_tiket} · {judul} ({modul})\nL1 note: {catatan}\n\n{link}",
  },
  scope_submitted: {
    name: "Ruang lingkup CR menunggu persetujuan",
    id: "Halo {nama},\nRuang lingkup CR *{no_tiket}* – {judul} sudah diajukan (v{versi}):\n{daftar_item}\nMandays & jadwal ditentukan developer setelah disetujui.\n\nMohon tinjau & setujui di diskusi tiket:\n{link}",
    en: "Hello {nama},\nThe scope of CR *{no_tiket}* – {judul} has been submitted (v{versi}):\n{daftar_item}\nMandays & schedule are set by the developer after approval.\n\nPlease review & approve in the ticket discussion:\n{link}",
  },
  scope_reminder: {
    name: "Pengingat mingguan ruang lingkup",
    reminder: true,
    id: "Halo {nama},\nRuang lingkup CR *{no_tiket}* – {judul}\nbelum disepakati (diajukan {tgl_diajukan}, sudah {lama}).\nCR baru dikerjakan setelah ruang lingkup disetujui.\n\nTinjau & setujui / minta revisi di diskusi tiket:\n{link}",
    en: "Hello {nama},\nThe scope of CR *{no_tiket}* – {judul}\nhas not been agreed yet (submitted {tgl_diajukan}, {lama} ago).\nThe CR is only worked on after the scope is approved.\n\nReview & approve / request a revision in the ticket discussion:\n{link}",
  },
  scope_decided: {
    name: "Ruang lingkup disetujui / minta revisi / persetujuan dibatalkan",
    id: "📝 Ruang lingkup v{versi} CR {no_tiket} – {judul} *{keputusan}* oleh {oleh}.{alasan}\n\n{link}",
    en: "📝 Scope v{versi} of CR {no_tiket} – {judul} *{keputusan}* by {oleh}.{alasan}\n\n{link}",
  },
  scope_edited: {
    name: "Ruang lingkup diedit tim Citius",
    id: "✏️ Ruang lingkup CR {no_tiket} – {judul} diedit tim Citius (v{versi}).\nCatatan perubahan: {catatan}{tindakan}\n\n{link}",
    en: "✏️ The scope of CR {no_tiket} – {judul} was edited by the Citius team (v{versi}).\nChange note: {catatan}{tindakan}\n\n{link}",
  },
  scope_mandays_request: {
    name: "Ruang lingkup disetujui → tentukan mandays & jadwal",
    id: "🧮 Ruang lingkup CR {no_tiket} – {judul} disetujui {oleh}.\nMohon tentukan mandays & jadwal.\n\n{link}",
    en: "🧮 The scope of CR {no_tiket} – {judul} was approved by {oleh}.\nPlease set the mandays & schedule.\n\n{link}",
  },
  scope_dispute: {
    name: "Sengketa ruang lingkup / klasifikasi",
    id: "⚖️ Sengketa ruang lingkup CR {no_tiket} – {judul} perlu keputusan Manajemen.\nAlasan customer: {alasan}\n\n{link}",
    en: "⚖️ Scope dispute on CR {no_tiket} – {judul} needs a management decision.\nCustomer reason: {alasan}\n\n{link}",
  },
  card_assigned: {
    name: "Kartu di-assign ke developer",
    optional: true,
    id: "🛠 Tugas baru untuk Anda\n{judul_kartu}\nDue: {due}\n\nBuka board: {link}",
    en: "🛠 New task for you\n{judul_kartu}\nDue: {due}\n\nOpen board: {link}",
  },
  card_comment: {
    name: "Komentar pada kartu",
    optional: true,
    id: "💬 {pengirim} berkomentar di kartu {judul_kartu}:\n\"{komentar}\"\n\n{link}",
    en: "💬 {pengirim} commented on card {judul_kartu}:\n\"{komentar}\"\n\n{link}",
  },
  card_due: {
    name: "Due date kartu H-1 / lewat",
    optional: true,
    reminder: true,
    id: "⏰ Kartu {judul_kartu} {keterangan} (due {due}).\n\n{link}",
    en: "⏰ Card {judul_kartu} {keterangan} (due {due}).\n\n{link}",
  },
  ticket_in_dev: {
    name: "Tiket Under Development",
    id: "Halo {nama},\nTiket {no_tiket} – {judul} sedang dikerjakan (*Under Development*).{detail_cr}\n\n{link}",
    en: "Hello {nama},\nTicket {no_tiket} – {judul} is now *Under Development*.{detail_cr}\n\n{link}",
  },
  ticket_uat: {
    name: "Siap UAT",
    id: "✅ Halo {nama},\nTiket {no_tiket} – {judul} *siap dicek (UAT)*.\nYang berubah: {catatan_uat}\n\nMohon cek maks. {batas}:\n{link}",
    en: "✅ Hello {nama},\nTicket {no_tiket} – {judul} is *ready for UAT*.\nWhat changed: {catatan_uat}\n\nPlease check by {batas}:\n{link}",
  },
  uat_reminder: {
    name: "Reminder UAT",
    reminder: true,
    id: "⏰ Pengingat UAT tiket {no_tiket} – {judul}. Tanpa respon sampai {batas}, hasil dianggap sesuai.\n\n{link}",
    en: "⏰ UAT reminder for {no_tiket} – {judul}. Without a response by {batas}, it will be accepted automatically.\n\n{link}",
  },
  ticket_closed: {
    name: "Tiket selesai di luar Release",
    id: "Halo {nama},\nTiket {no_tiket} – {judul} sudah *selesai*. Terima kasih.\n\n{link}",
    en: "Hello {nama},\nTicket {no_tiket} – {judul} is now *closed*. Thank you.\n\n{link}",
  },
  sla_warning: {
    name: "SLA hampir/lewat",
    optional: true,
    id: "🚨 SLA {jenis_sla} tiket {no_tiket} {keterangan}.\n{judul}\n\n{link}",
    en: "🚨 {jenis_sla} SLA for ticket {no_tiket} {keterangan}.\n{judul}\n\n{link}",
  },
  daily_digest: {
    name: "Ringkasan harian tugas (08.00)",
    optional: true,
    id: "☀️ Selamat pagi {nama}, tugas Anda hari ini:\n{daftar}\n\n{link}",
    en: "☀️ Good morning {nama}, your tasks today:\n{daftar}\n\n{link}",
  },
  release_published: {
    name: "Release dipublish",
    id: "🚀 *Rilis {versi}* — {jumlah_tiket} tiket\n{daftar}\n\n{link}",
    en: "🚀 *Release {versi}* — {jumlah_tiket} tickets\n{daftar}\n\n{link}",
  },
  import_done: {
    name: "Import tiket selesai",
    id: "📦 {jumlah} tiket berhasil diimport oleh {pengimport}.\n\n{link}",
    en: "📦 {jumlah} tickets were imported by {pengimport}.\n\n{link}",
  },
  cr_changed: {
    name: "CR dibatalkan / dihentikan / diganti",
    id: "⚠️ CR {no_tiket} – {judul} *{keterangan}*.\nAlasan: {alasan}\n\n{link}",
    en: "⚠️ CR {no_tiket} – {judul} *{keterangan}*.\nReason: {alasan}\n\n{link}",
  },
  ticket_cancelled: {
    name: "Tiket dibatalkan (Pertanyaan / Data Master / Bug)",
    id: "⚠️ Tiket {no_tiket} – {judul} *dibatalkan* oleh {oleh}.\nAlasan: {alasan}\n\n{link}",
    en: "⚠️ Ticket {no_tiket} – {judul} was *cancelled* by {oleh}.\nReason: {alasan}\n\n{link}",
  },
  wa_test: {
    name: "Kirim tes nomor WA",
    id: "Halo {nama} 👋 Ini pesan tes dari Citius PMS. Nomor WhatsApp Anda sudah terhubung.",
    en: "Hello {nama} 👋 This is a test message from Citius PMS. Your WhatsApp number is connected.",
  },
} satisfies Record<string, TemplateDef>;

export type NotifyEvent = keyof typeof NOTIFY_EVENTS;

/** Jenis notifikasi pribadi yang bisa dimatikan user di halaman Akun (PRD §9.5, §11.6). */
export const OPTIONAL_EVENTS = (Object.keys(NOTIFY_EVENTS) as NotifyEvent[]).filter(
  (e) => (NOTIFY_EVENTS[e] as TemplateDef).optional,
);

export function renderTemplate(body: string, vars: Record<string, string | number | null | undefined>): string {
  return body.replace(/\{(\w+)\}/g, (m, k: string) => (vars[k] == null ? m : String(vars[k])));
}
