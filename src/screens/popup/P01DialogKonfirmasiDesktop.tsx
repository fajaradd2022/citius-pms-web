import { BanIcon, CheckIcon, CircleCheckIcon, CircleStopIcon, CircleXIcon, ClipboardCheckIcon, LinkIcon, PaperclipIcon, PencilIcon, RocketIcon, RotateCcwIcon, SendIcon, Trash2Icon, TriangleAlertIcon, XIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { Checkbox, ChoiceGroup } from "@/components/ui/controls";

/**
 * P-01 · Dialog Konfirmasi (Desktop)
 * Sumber: design-mockup-dssp.pen › 05 Pop-up (node ej6Xw), 1500x1497 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function P01DialogKonfirmasiDesktop() {
  return (
    <div className="w-[1500px] h-fit flex flex-col gap-[32px] p-[48px] items-start bg-canvas rounded-[24px] min-h-screen">
      {/* Section Head */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
        <div className="text-[28px] text-ink font-bold whitespace-nowrap">Dialog Konfirmasi</div>
        <div className="text-[15px] leading-[23px] w-full text-ink-2 font-normal">{"Semua aksi penting memakai dialog konfirmasi. Aksi yang berdampak kredit/hapus memakai tombol merah & wajib alasan."}</div>
      </div>
      {/* Row 1 */}
      <div className="w-full h-fit shrink-0 flex gap-[32px] items-start">
        {/* Dialog Setujui Ruang Lingkup (kartu Ruang Lingkup di Diskusi tiket CR) */}
        <div className="w-[440px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-success-tint rounded-full">
              <CheckIcon className="size-[22px] shrink-0 text-success-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Setujui ruang lingkup v2?</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">Developer lalu menentukan mandays & jadwal dan pengerjaan dimulai otomatis. Sebelum Under Development Anda masih bisa membatalkan persetujuan.</div>
            </div>
            <XIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-canvas rounded-[12px]">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Termasuk</div>
            <div className="text-[13px] text-ink font-normal">✓ Tambah step approval HR Manager setelah Dept Head</div>
            <div className="text-[13px] text-ink font-normal">✓ Notifikasi WA ke approver berikutnya</div>
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap pt-[4px]">Tidak termasuk</div>
            <div className="text-[13px] text-ink-2 font-normal">✕ Perubahan format laporan SLP</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
            </BackButton>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-success rounded-[10px] text-left">
              <CheckIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Ya, Setujui</div>
            </button>
          </div>
        </div>
        {/* Dialog Minta Revisi Ruang Lingkup */}
        <div className="w-[440px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-[#FFEDD5] rounded-full">
              <RotateCcwIcon className="size-[22px] shrink-0 text-[#9A3412]" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Minta revisi ruang lingkup v2?</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">Ruang lingkup kembali ke Tim Citius untuk diperbaiki sesuai alasan Anda.</div>
            </div>
            <XIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Bagian yang perlu direvisi</div>
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
            </div>
            <div className="w-full h-[84px] shrink-0 flex p-[12px] items-start bg-surface outline-[1.5px] outline-primary outline-offset-[-0.75px] rounded-[10px]">
              <div className="text-[14px] leading-[21px] flex-1 text-ink font-normal">Mohon tambahkan export ke Excel; notifikasi WA tidak diperlukan.</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
            </BackButton>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
              <SendIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Kirim Permintaan Revisi</div>
            </button>
          </div>
        </div>
        {/* Dialog Tutup CR */}
        <div className="w-[440px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-primary-tint rounded-full">
              <CircleStopIcon className="size-[22px] shrink-0 text-danger-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Tutup CR C-2612/0014?</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">Pekerjaan dihentikan. CR sudah masuk tahap developer, jadi kredit dipotong penuh sesuai mandays dari developer. Tidak ada yang dikembalikan ke saldo.</div>
            </div>
            <XIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-canvas rounded-[12px]">
            <div className="w-full h-fit shrink-0 flex justify-between items-start">
              <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Mandays (developer)</div>
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">2 md</div>
            </div>
            <div className="w-full h-fit shrink-0 flex justify-between items-start">
              <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Dipotong dari saldo</div>
              <div className="text-[13px] text-danger-dark font-bold whitespace-nowrap">2 md</div>
            </div>
            <div className="w-full h-fit shrink-0 flex justify-between items-start">
              <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Dikembalikan ke saldo</div>
              <div className="text-[13px] text-ink-3 font-bold whitespace-nowrap">0 md</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Alasan penutupan</div>
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
            </div>
            <div className="w-full h-[84px] shrink-0 flex p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <div className="text-[14px] leading-[21px] flex-1 text-ink-3 font-normal">Contoh: kebutuhan bisnis berubah</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
            </BackButton>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary-tint rounded-[10px] text-left">
              <div className="text-[14px] text-danger-dark font-semibold whitespace-nowrap">Tutup CR</div>
            </button>
          </div>
        </div>
      </div>
      {/* Row 2 */}
      <div className="w-full h-fit shrink-0 flex gap-[32px] items-start">
        {/* Dialog Ubah Permintaan */}
        <div className="w-[440px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-info-tint rounded-full">
              <PencilIcon className="size-[22px] shrink-0 text-info-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Ubah permintaan C-2612/0014?</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">{"CR yang sudah masuk tahap developer tidak bisa diubah langsung – perubahan dibuat sebagai CR baru."}</div>
            </div>
            <XIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ringkasan perubahan (menjadi CR baru)</div>
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
            </div>
            <div className="w-full h-[96px] shrink-0 flex p-[12px] items-start bg-surface outline-[1.5px] outline-primary outline-offset-[-0.75px] rounded-[10px]">
              <div className="text-[14px] leading-[21px] flex-1 text-ink font-normal">Tambahkan step approval HR Manager setelah Dept Head.</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] p-[12px] items-center bg-warning-tint rounded-[10px]">
            <TriangleAlertIcon className="size-[16px] shrink-0 text-warning-dark" />
            <div className="text-[12px] leading-[18px] flex-1 text-warning-dark font-normal">CR C-2612/0014 akan ditutup (Dihentikan) dan kredit 2 md (dari developer) dipotong penuh. Perubahan Anda dibuat sebagai CR baru lewat halaman Buat Tiket.</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
            </BackButton>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Lanjutkan</div>
            </button>
          </div>
        </div>
        {/* Dialog Batalkan Tiket */}
        <div className="w-[440px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-primary-tint rounded-full">
              <BanIcon className="size-[22px] shrink-0 text-danger-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Batalkan tiket C-2612/0031?</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">Tiket yang dibatalkan tidak diproses tim dan tidak memotong kredit (Pertanyaan/Data Master selama ditinjau, Bug sebelum Under Development).</div>
            </div>
            <XIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Alasan pembatalan</div>
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
            </div>
            <ChoiceGroup defaultIndex={-1} className="w-full h-fit shrink-0 flex flex-wrap gap-[8px] items-start">
              {["Sudah normal kembali", "Duplikat", "Salah lapor", "Tidak diperlukan lagi"].map((chip) => (
                <button key={chip} type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                  <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">{chip}</div>
                </button>
              ))}
            </ChoiceGroup>
            <div className="w-full h-[84px] shrink-0 flex p-[12px] items-start bg-surface outline-[1.5px] outline-primary outline-offset-[-0.75px] rounded-[10px]">
              <div className="text-[14px] leading-[21px] flex-1 text-ink-3 font-normal">Tulis alasan…</div>
            </div>
            <div className="text-[12px] text-primary font-normal whitespace-nowrap">Alasan wajib diisi (min. 10 karakter)</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Kembali</div>
            </BackButton>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary-tint rounded-[10px] text-left">
              <div className="text-[14px] text-danger-dark font-semibold whitespace-nowrap">Batalkan Tiket</div>
            </button>
          </div>
        </div>
        {/* Dialog Hapus (Soft Delete) */}
        <div className="w-[440px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-primary-tint rounded-full">
              <Trash2Icon className="size-[22px] shrink-0 text-danger-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Hapus 3 data terpilih?</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">Data dipindah ke Arsip (soft delete) dan dapat dipulihkan oleh Super Admin dalam 30 hari.</div>
            </div>
            <XIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[12px] items-start bg-canvas rounded-[10px]">
            <div className="text-[13px] text-ink font-normal whitespace-nowrap">• C-2612/0003 · Test tiket</div>
            <div className="text-[13px] text-ink font-normal whitespace-nowrap">• C-2612/0004 · Duplikat</div>
            <div className="text-[13px] text-ink font-normal whitespace-nowrap">• C-2612/0006 · Spam</div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Alasan</div>
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
            </div>
            <div className="w-full h-[64px] shrink-0 flex p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <div className="text-[14px] leading-[21px] flex-1 text-ink font-normal">Data uji coba / duplikat</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
            </BackButton>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary-tint rounded-[10px] text-left">
              <Trash2Icon className="size-[16px] shrink-0 text-danger-dark" />
              <div className="text-[14px] text-danger-dark font-semibold whitespace-nowrap">Hapus</div>
            </button>
          </div>
        </div>
      </div>
      {/* Row 3 */}
      <div className="w-full h-fit shrink-0 flex gap-[32px] items-start">
        {/* Dialog UAT Belum Sesuai */}
        <div className="w-[440px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-[#FFEDD5] rounded-full">
              <CircleXIcon className="size-[22px] shrink-0 text-[#9A3412]" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Hasil belum sesuai</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">Jelaskan bagian yang belum sesuai. Tiket kembali ke developer.</div>
            </div>
            <XIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Catatan</div>
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
            </div>
            <div className="w-full h-[96px] shrink-0 flex p-[12px] items-start bg-surface outline-[1.5px] outline-primary outline-offset-[-0.75px] rounded-[10px]">
              <div className="text-[14px] leading-[21px] flex-1 text-ink font-normal">Export belum ada filter tanggal masuk karyawan.</div>
            </div>
          </div>
          <div className="w-full h-[52px] shrink-0 flex gap-[8px] justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[10px]">
            <PaperclipIcon className="size-[16px] shrink-0 text-ink-2" />
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Lampirkan screenshot (opsional)</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
            </BackButton>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Kirim ke Developer</div>
            </button>
          </div>
        </div>
        {/* Dialog Catatan UAT Wajib */}
        <div className="w-[440px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-warning-tint rounded-full">
              <ClipboardCheckIcon className="size-[22px] shrink-0 text-warning-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Pindah ke Siap UAT</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">Catatan UAT akan dikirim ke customer via WhatsApp beserta link server UAT.</div>
            </div>
            <XIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Catatan UAT untuk customer</div>
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
            </div>
            <div className="w-full h-[96px] shrink-0 flex p-[12px] items-start bg-surface outline-[1.5px] outline-primary outline-offset-[-0.75px] rounded-[10px]">
              <div className="text-[14px] leading-[21px] flex-1 text-ink font-normal">Menu: HR › Karyawan › Export. Pilih divisi lalu klik Export Excel.</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Link server UAT</div>
            </div>
            <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <LinkIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[14px] text-ink font-normal whitespace-nowrap">uat.intraweb-dssp.co.id/hr/export</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
            </BackButton>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
              <SendIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">{"Pindah & Kirim WA"}</div>
            </button>
          </div>
        </div>
        {/* Dialog Publish Release */}
        <div className="w-[440px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-purple-tint rounded-full">
              <RocketIcon className="size-[22px] shrink-0 text-[#5B21B6]" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Publish Baseline v1.2 ke produksi?</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">3 tiket akan ditandai Selesai, kredit CR dipotong final (CONSUME), dan customer diberi tahu via WhatsApp.</div>
            </div>
            <XIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[12px] items-start bg-canvas rounded-[10px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <CircleCheckIcon className="size-[14px] shrink-0 text-success" />
              <div className="text-[12px] text-ink font-semibold whitespace-nowrap">C-2612/0009</div>
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Helpdesk IT – Notifikasi email</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <CircleCheckIcon className="size-[14px] shrink-0 text-success" />
              <div className="text-[12px] text-ink font-semibold whitespace-nowrap">C-2612/0014</div>
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Car Request – Driver per lokasi</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <CircleCheckIcon className="size-[14px] shrink-0 text-success" />
              <div className="text-[12px] text-ink font-semibold whitespace-nowrap">C-2612/0008</div>
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Website – Halaman pengumuman HR</div>
            </div>
          </div>
          <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
            <Checkbox defaultChecked size={18} label="Website – Halaman pengumuman HR" />
            <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sudah di-deploy ke server produksi</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
            </BackButton>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
              <RocketIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Publish</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
