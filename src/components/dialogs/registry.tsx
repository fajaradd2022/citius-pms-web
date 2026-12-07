"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BanIcon,
  CalendarClockIcon,
  CheckIcon,
  CircleStopIcon,
  ClipboardCheckIcon,
  CopyIcon,
  EyeIcon,
  MessageSquareIcon,
  PencilIcon,
  RocketIcon,
  RotateCcwIcon,
  SaveIcon,
  SendIcon,
  Share2Icon,
  ThumbsDownIcon,
  Trash2Icon,
  TriangleAlertIcon,
  Undo2Icon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { ChoiceGroup } from "@/components/ui/controls";
import { DialogClose } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";

/**
 * Semua dialog konfirmasi (PRD P-01) & sheet aksi mobile (P-05) di satu tempat.
 * Aksi yang berdampak kredit/hapus memakai tombol merah & wajib alasan (min. 10 karakter).
 * TODO (API): ganti toast hasil dengan pemanggilan endpoint transisi status (PRD §7.4).
 */
type Tone = "success" | "danger" | "warning" | "info";
const TONE: Record<Tone, { icon: string; button: string }> = {
  success: { icon: "bg-success-tint text-success-dark", button: "bg-success hover:bg-success-dark" },
  danger: { icon: "bg-primary-tint text-primary-hover", button: "bg-primary hover:bg-primary-hover" },
  warning: { icon: "bg-[#FFEDD5] text-[#9A3412]", button: "bg-primary hover:bg-primary-hover" },
  info: { icon: "bg-info-tint text-info-dark", button: "bg-primary hover:bg-primary-hover" },
};

type ConfirmSpec = {
  icon: LucideIcon;
  tone: Tone;
  title: string;
  description: string;
  confirm: string;
  confirmIcon?: LucideIcon;
  toast: string;
  toastDescription?: string;
  /**
   * Wajib isi teks (alasan/catatan) sebelum tombol konfirmasi aktif. Preset boleh berlabel lebih pendek
   * dari teks yang diisikan (mis. chip "Duplikat" → "Duplikat dengan tiket lain", agar lolos min. 10 karakter).
   */
  reason?: { label: string; placeholder: string; presets?: (string | { label: string; text: string })[] };
  /** Checklist yang wajib dicentang (mis. "Sudah di-deploy ke production"). */
  ack?: string;
  body?: React.ReactNode;
  /** Pindah halaman setelah konfirmasi (mis. Ubah Permintaan -> Buat Tiket). */
  next?: { desktop: string; mobile: string };
};

function InfoRow({ label, value, tone = "text-ink" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-center justify-between gap-[12px] text-[13px]">
      <span className="text-ink-2">{label}</span>
      <span className={`font-bold ${tone}`}>{value}</span>
    </div>
  );
}

const SPECS: Record<string, ConfirmSpec> = {
  // --- Ruang lingkup CR di Diskusi tiket (PRD v1.7 §11.1–11.2) ---
  "setujui-ruang-lingkup": {
    icon: CheckIcon,
    tone: "success",
    title: "Setujui ruang lingkup v2?",
    description: "Developer lalu menentukan mandays & jadwal dan pengerjaan dimulai otomatis. Sebelum Under Development Anda masih bisa membatalkan persetujuan.",
    body: (
      <div className="flex flex-col gap-[6px] rounded-[12px] bg-canvas p-[14px] text-[13px] text-ink">
        <div className="text-[12px] font-semibold text-ink-2">Termasuk</div>
        <div>✓ Tambah step approval HR Manager setelah Dept Head</div>
        <div>✓ Notifikasi WA ke approver berikutnya</div>
        <div className="pt-[4px] text-[12px] font-semibold text-ink-2">Tidak termasuk</div>
        <div className="text-ink-2">✕ Perubahan format laporan SLP</div>
      </div>
    ),
    confirm: "Ya, Setujui",
    confirmIcon: CheckIcon,
    toast: "Ruang lingkup disetujui",
    toastDescription: "Developer akan mengisi mandays & jadwal.",
  },
  "minta-revisi-ruang-lingkup": {
    icon: RotateCcwIcon,
    tone: "warning",
    title: "Minta revisi ruang lingkup v2?",
    description: "Ruang lingkup kembali ke Tim Citius untuk diperbaiki sesuai alasan Anda.",
    reason: { label: "Bagian yang perlu direvisi", placeholder: "Contoh: tambahkan export ke Excel, filter tanggal tidak diperlukan" },
    confirm: "Kirim Permintaan Revisi",
    confirmIcon: SendIcon,
    toast: "Permintaan revisi terkirim",
    toastDescription: "Tim Citius akan mengajukan versi baru.",
  },
  "batalkan-persetujuan": {
    icon: Undo2Icon,
    tone: "danger",
    title: "Batalkan persetujuan ruang lingkup v2?",
    description: "Ruang lingkup kembali menunggu persetujuan Anda dan alokasi mandays (bila ada) dilepas. Hanya bisa sebelum Under Development.",
    reason: { label: "Alasan membatalkan persetujuan", placeholder: "Contoh: masih perlu dikonfirmasi ke kepala divisi" },
    confirm: "Batalkan Persetujuan",
    confirmIcon: Undo2Icon,
    toast: "Persetujuan dibatalkan",
    toastDescription: "Ruang lingkup kembali menunggu persetujuan Anda.",
  },
  "edit-ruang-lingkup": {
    icon: PencilIcon,
    tone: "info",
    title: "Edit Ruang Lingkup",
    description: "Perubahan disimpan sebagai versi baru (v3) dan tampil di Diskusi dengan tanda \"diedit\".",
    body: (
      <div className="flex items-start gap-[8px] rounded-[10px] bg-warning-tint p-[12px] text-[12px] leading-[18px] text-warning-dark">
        <TriangleAlertIcon className="mt-[1px] size-[16px] shrink-0" />
        Ruang lingkup ini sudah disetujui DSSP. Setelah diedit, statusnya kembali ke &quot;Menunggu Persetujuan Anda&quot; dan DSSP wajib menyetujui ulang.
      </div>
    ),
    reason: { label: "Catatan perubahan", placeholder: "Mis. Item export Excel ditambahkan sesuai diskusi 04-12" },
    confirm: "Simpan Versi Baru",
    confirmIcon: SaveIcon,
    toast: "Ruang lingkup diperbarui",
    toastDescription: "Menunggu persetujuan ulang DSSP.",
  },
  "isi-mandays": {
    icon: CalendarClockIcon,
    tone: "info",
    title: "Isi Mandays & Jadwal",
    description: "Ditentukan developer tanpa persetujuan customer. Setelah disimpan saldo kredit dicek: cukup → Under Development, kurang → Menunggu Kredit.",
    body: (
      <div className="flex flex-col gap-[8px] rounded-[12px] bg-canvas p-[14px]">
        <InfoRow label="Mandays" value="2,5 md" />
        <InfoRow label="Tanggal mulai" value="7 Des 2026" />
        <InfoRow label="Tanggal selesai" value="10 Des 2026" />
        <div className="text-[12px] text-ink-2">Mandays terkunci setelah tiket masuk Under Development.</div>
      </div>
    ),
    confirm: "Simpan & Mulai",
    confirmIcon: CheckIcon,
    toast: "Under Development dimulai",
    toastDescription: "Mandays dialokasikan & kartu Kanban dibuat.",
  },
  "tutup-cr": {
    icon: CircleStopIcon,
    tone: "danger",
    title: "Tutup CR C-2612/0014?",
    description: "Pekerjaan dihentikan. CR sudah masuk tahap developer, jadi kredit dipotong penuh sesuai mandays dari developer. Tidak ada yang dikembalikan ke saldo.",
    body: (
      <div className="flex flex-col gap-[8px] rounded-[12px] bg-canvas p-[14px]">
        <InfoRow label="Mandays (developer)" value="2 md" />
        <InfoRow label="Dipotong dari saldo" value="2 md" tone="text-primary-hover" />
        <InfoRow label="Dikembalikan ke saldo" value="0 md" />
      </div>
    ),
    reason: { label: "Alasan penutupan", placeholder: "Contoh: kebutuhan bisnis berubah" },
    confirm: "Tutup CR",
    confirmIcon: CircleStopIcon,
    toast: "CR C-2612/0014 dihentikan",
    toastDescription: "Kredit 2 md dipotong sesuai mandays dari developer · kartu dipindah ke Done.",
  },
  "ubah-permintaan": {
    icon: PencilIcon,
    tone: "warning",
    title: "Ubah permintaan C-2612/0014?",
    description: "CR ini akan ditutup (Dihentikan) dan kredit 2 md (dari developer) dipotong penuh. Perubahan Anda dibuat sebagai CR baru.",
    confirm: "Lanjutkan",
    toast: "CR C-2612/0014 dihentikan",
    toastDescription: "Lengkapi perubahan sebagai CR baru (Pengganti dari C-2612/0014).",
    next: { desktop: "/c-d02", mobile: "/c-m03" },
  },
  "batalkan-tiket": {
    icon: BanIcon,
    tone: "danger",
    title: "Batalkan tiket C-2612/0031?",
    description: "Tiket yang dibatalkan tidak diproses tim dan tidak memotong kredit (Pertanyaan/Data Master selama ditinjau, Bug sebelum Under Development).",
    reason: {
      label: "Alasan pembatalan",
      placeholder: "Contoh: masalah sudah teratasi sendiri",
      presets: [
        "Sudah normal kembali",
        { label: "Duplikat", text: "Duplikat dengan tiket lain" },
        "Salah lapor",
        "Tidak diperlukan lagi",
      ],
    },
    confirm: "Batalkan Tiket",
    confirmIcon: BanIcon,
    toast: "Tiket C-2612/0031 dibatalkan",
  },
  hapus: {
    icon: Trash2Icon,
    tone: "danger",
    title: "Hapus data ini?",
    description: "Data dipindah ke Arsip (soft delete), tercatat di Audit Log, dan dapat dipulihkan Super Admin dalam 30 hari.",
    reason: { label: "Alasan", placeholder: "Contoh: data uji coba / duplikat" },
    confirm: "Hapus",
    confirmIcon: Trash2Icon,
    toast: "Data dihapus",
    toastDescription: "Tercatat di Audit Log.",
  },
  "uat-belum-sesuai": {
    icon: ThumbsDownIcon,
    tone: "warning",
    title: "Hasil belum sesuai",
    description: "Jelaskan bagian yang belum sesuai. Tiket kembali ke developer (kartu ke To Do).",
    reason: { label: "Catatan", placeholder: "Contoh: export belum ada filter tanggal masuk karyawan." },
    confirm: "Kirim ke Developer",
    confirmIcon: SendIcon,
    toast: "Catatan UAT terkirim",
    toastDescription: "Tiket kembali ke Under Development.",
  },
  "uat-sesuai": {
    icon: ClipboardCheckIcon,
    tone: "success",
    title: "Hasil sudah sesuai?",
    description: "Tiket masuk antrean rilis (Menunggu Rilis) dan akan selesai saat Release dipublish.",
    confirm: "Ya, Sesuai",
    confirmIcon: CheckIcon,
    toast: "Terima kasih! Hasil UAT tersimpan",
    toastDescription: "Tiket masuk Menunggu Rilis.",
  },
  "catatan-uat": {
    icon: ClipboardCheckIcon,
    tone: "info",
    title: "Pindah ke Siap UAT",
    description: "Catatan UAT dikirim ke customer via WhatsApp beserta link server UAT.",
    reason: { label: "Catatan UAT untuk customer", placeholder: "Apa yang berubah & cara mengeceknya…" },
    confirm: "Pindah ke Siap UAT",
    toast: "Kartu dipindah ke Siap UAT",
    toastDescription: "Status tiket: Siap Dicek (UAT) · WA terkirim ke pelapor.",
  },
  "publish-release": {
    icon: RocketIcon,
    tone: "success",
    title: "Publish Baseline v1.2 ke produksi?",
    description: "3 tiket ditandai Selesai, kredit CR dipotong final (CONSUME), PDF Release Doc terbit, dan customer diberi tahu via WhatsApp.",
    body: (
      <ul className="flex flex-col gap-[6px] rounded-[12px] bg-canvas p-[12px] text-[13px]">
        {[
          ["C-2612/0009", "Helpdesk IT – Notifikasi email", "Bug"],
          ["C-2612/0019", "Car Request – Driver per lokasi", "Bug"],
          ["C-2612/0006", "Website – Halaman pengumuman HR", "CR · 2 md"],
        ].map(([no, title, kind]) => (
          <li key={no} className="flex items-center gap-[8px]">
            <span className="font-semibold text-primary">{no}</span>
            <span className="min-w-0 flex-1 truncate text-ink">{title}</span>
            <span className="text-[11px] text-ink-2">{kind}</span>
          </li>
        ))}
      </ul>
    ),
    ack: "Sudah di-deploy ke server produksi",
    confirm: "Publish",
    confirmIcon: RocketIcon,
    toast: "Baseline v1.2 dipublish",
    toastDescription: "3 tiket Selesai · kredit 2 md dipotong · WA terkirim.",
  },
  "butuh-info": {
    icon: MessageSquareIcon,
    tone: "info",
    title: "Tandai Butuh Info Anda",
    description: "Pertanyaan dikirim ke pelapor (thread tiket + WA japri). SLA berhenti sampai customer membalas.",
    reason: { label: "Pertanyaan ke pelapor", placeholder: "Contoh: mohon kirim screenshot error-nya." },
    confirm: "Kirim Pertanyaan",
    confirmIcon: SendIcon,
    toast: "Status: Butuh Info Anda",
    toastDescription: "SLA dihentikan sementara.",
  },
  "jawab-tutup": {
    icon: CheckIcon,
    tone: "success",
    title: "Jawab & tutup tiket?",
    description: "Jawaban dikirim ke pelapor. Tiket Pertanyaan/Data Master (atau Bug yang sudah normal saat Under Development/UAT) tertutup otomatis bila PIC tidak konfirmasi dalam 3 HK.",
    reason: { label: "Jawaban / panduan untuk customer", placeholder: "Tulis jawaban atau langkah panduan…" },
    confirm: "Kirim & Tutup",
    confirmIcon: SendIcon,
    toast: "Jawaban terkirim",
    toastDescription: "Menunggu konfirmasi PIC (maks. 3 HK).",
  },
};

function ConfirmPanel({ spec, onDone }: { spec: ConfirmSpec; onDone: () => void }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [ack, setAck] = useState(false);
  const reasonId = useId();
  const tone = TONE[spec.tone];
  const reasonOk = !spec.reason || text.trim().length >= 10;
  const ready = reasonOk && (!spec.ack || ack);
  const Icon = spec.icon;
  const ConfirmIcon = spec.confirmIcon;
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-[18px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]">
      <div className="flex items-start gap-[14px]">
        <div className={`flex size-[44px] shrink-0 items-center justify-center rounded-full ${tone.icon}`}>
          <Icon className="size-[22px]" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
          <h2 className="text-[17px] font-bold leading-[23px] text-ink">{spec.title}</h2>
          <p className="text-[14px] leading-[21px] text-ink-2">{spec.description}</p>
        </div>
        <DialogClose aria-label="Tutup" className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
          <XIcon className="size-[18px]" />
        </DialogClose>
      </div>
      {spec.body}
      {spec.reason && (
        <div className="flex flex-col gap-[8px]">
          <label htmlFor={reasonId} className="text-[13px] font-semibold text-ink">
            {spec.reason.label} <span className="text-primary">*</span>
          </label>
          {spec.reason.presets && (
            <ChoiceGroup defaultIndex={-1} className="flex flex-wrap gap-[8px]">
              {spec.reason.presets.map((p) => {
                const preset = typeof p === "string" ? { label: p, text: p } : p;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    data-choice
                    onClickCapture={() => setText(preset.text)}
                    className="rounded-full px-[10px] py-[5px] text-[13px] font-medium text-ink outline outline-offset-[-0.5px] outline-line aria-pressed:bg-primary-tint aria-pressed:text-primary-hover aria-pressed:outline-primary"
                  >
                    {preset.label}
                  </button>
                );
              })}
            </ChoiceGroup>
          )}
          <textarea
            id={reasonId}
            required
            aria-invalid={text.length > 0 && !reasonOk}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={spec.reason.placeholder}
            rows={3}
            className="w-full resize-none rounded-[10px] bg-surface p-[12px] text-[14px] leading-[21px] text-ink outline outline-offset-[-0.5px] outline-line placeholder:text-ink-3 focus:outline-primary"
          />
          {text.length > 0 && !reasonOk && <span className="text-[12px] text-primary">Wajib diisi (min. 10 karakter).</span>}
        </div>
      )}
      {spec.ack && (
        <label className="flex cursor-pointer items-center gap-[10px] text-[13px] text-ink" onClick={() => setAck((v) => !v)}>
          <span className={`flex size-[18px] items-center justify-center rounded-[5px] transition-colors ${ack ? "bg-primary" : "outline-[1.5px] outline-offset-[-0.75px] outline-line-strong"}`}>
            {ack && <CheckIcon className="size-[12px] text-white" strokeWidth={3} />}
          </span>
          {spec.ack}
        </label>
      )}
      <div className="flex justify-end gap-[10px]">
        <DialogClose className="rounded-[10px] bg-surface px-[16px] py-[10px] text-[14px] font-semibold text-ink outline outline-offset-[-0.5px] outline-line hover:bg-canvas">
          Batal
        </DialogClose>
        <button
          type="button"
          disabled={!ready}
          onClick={() => {
            onDone();
            toast(spec.toast, { description: spec.toastDescription, tone: spec.tone === "danger" ? "info" : "success" });
            if (spec.next) router.push(document.querySelector("[data-scroll-root]") ? spec.next.mobile : spec.next.desktop);
          }}
          className={`flex items-center gap-[8px] rounded-[10px] px-[16px] py-[10px] text-[14px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45 ${tone.button}`}
        >
          {ConfirmIcon && <ConfirmIcon className="size-[16px]" />}
          {spec.confirm}
        </button>
      </div>
    </div>
  );
}

/** Sheet aksi tiket (mobile, P-05). */
function TicketActionsSheet({ onDone, open }: { onDone: () => void; open: (key: DialogKey) => void }) {
  const router = useRouter();
  const items: { icon: LucideIcon; label: string; run: () => void; danger?: boolean }[] = [
    { icon: EyeIcon, label: "Lihat detail", run: () => router.push("/c-m07") },
    { icon: MessageSquareIcon, label: "Balas / tambah info", run: () => document.querySelector<HTMLInputElement>("[data-reply]")?.focus() },
    { icon: PencilIcon, label: "Ubah permintaan", run: () => open("ubah-permintaan") },
    {
      icon: CopyIcon,
      label: "Salin nomor tiket",
      run: () => {
        navigator.clipboard?.writeText("C-2612/0014").catch(() => {});
        toast("Nomor tiket disalin", { description: "C-2612/0014", tone: "info", duration: 2000 });
      },
    },
    {
      icon: Share2Icon,
      label: "Bagikan link",
      run: () => {
        navigator.clipboard?.writeText("https://pms.citius.id/t/C-2612-0014").catch(() => {});
        toast("Link tiket disalin", { description: "pms.citius.id/t/C-2612-0014", tone: "info", duration: 2000 });
      },
    },
    { icon: BanIcon, label: "Batalkan tiket", run: () => open("batalkan-tiket"), danger: true },
  ];
  return (
    <div className="w-full rounded-t-[24px] bg-surface px-[12px] pb-[28px] pt-[10px] shadow-[0_-12px_40px_#11182733]">
      <div className="mx-auto mb-[10px] h-[5px] w-[40px] rounded-full bg-line-strong" />
      <div className="px-[8px] pb-[10px]">
        <div className="text-[12px] font-semibold text-ink-2">C-2612/0014</div>
        <div className="text-[15px] font-bold text-ink">SLP – Ubah flow approval SLP</div>
      </div>
      <ul className="flex flex-col">
        {items.map(({ icon: Icon, label, run, danger }) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => {
                onDone();
                run();
              }}
              className={`flex w-full items-center gap-[14px] rounded-[12px] px-[10px] py-[13px] text-left text-[15px] font-medium hover:bg-canvas ${danger ? "text-primary" : "text-ink"}`}
            >
              <Icon className="size-[19px]" />
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export type DialogKey = keyof typeof SPECS | "ticket-actions";
export const DIALOG_KEYS = Object.keys(SPECS) as DialogKey[];

export function DialogContent({ dialog, onDone, open }: { dialog: DialogKey; onDone: () => void; open: (key: DialogKey) => void }) {
  if (dialog === "ticket-actions") return <TicketActionsSheet onDone={onDone} open={open} />;
  return <ConfirmPanel spec={SPECS[dialog]} onDone={onDone} />;
}

export const dialogLabel = (key: DialogKey) => (key === "ticket-actions" ? "Aksi tiket" : SPECS[key].title);
