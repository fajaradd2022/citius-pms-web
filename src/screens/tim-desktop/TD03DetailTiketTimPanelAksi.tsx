import Link from "next/link";
import { ArrowUpRightIcon, CameraIcon, CheckIcon, ChevronDownIcon, CircleCheckIcon, LockIcon, MessageCircleIcon, PaperclipIcon, SendIcon, TicketIcon, TimerIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { ChoiceGroup, Switch } from "@/components/ui/controls";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D03 · Detail Tiket Tim (panel aksi)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node pNR43), 1440x1150 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD03DetailTiketTimPanelAksi() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Inbox Tiket" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar
          breadcrumb="Inbox Tiket / Detail"
          title="C-2612/0029"
          actions={
            <>
              <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-success rounded-[10px] text-left">
                <MessageCircleIcon className="size-[14px] shrink-0 text-white" />
                <div className="text-[13px] text-white font-semibold whitespace-nowrap">Tanya via WA</div>
              </button>
            </>
          }
        />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[20px] items-start max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] items-start max-w-full">
                <div className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-info-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                    <div className="text-[12px] text-info-dark font-semibold whitespace-nowrap">TRIAGE</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-info-tint rounded-full">
                    <div className="text-[12px] text-info-dark font-semibold whitespace-nowrap">Sedang Ditinjau</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-line-2 rounded-full">
                    <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">Training</div>
                  </div>
                </div>
                <div className="text-[24px] text-ink font-bold tracking-[-0.3px]">Error saat export sertifikat Training ke PDF</div>
                <div className="text-[13px] text-ink-2 font-normal">Rina Oktavia (PIC DSSP) · 05-12-2026 13:05 WIB · 62812-xxxx-4411</div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col py-[20px] px-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex items-start flex-wrap">
                  <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                    <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                      <div className="flex-1 h-[2px] bg-transparent" />
                      <div className="size-[22px] shrink-0 flex justify-center items-center bg-primary outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                        <CheckIcon className="size-[12px] shrink-0 text-white" />
                      </div>
                      <div className="flex-1 h-[2px] bg-primary" />
                    </div>
                    <div className="text-[10px] w-full text-ink font-medium text-center">Diterima</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                    <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                      <div className="flex-1 h-[2px] bg-primary" />
                      <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                        <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
                      </div>
                      <div className="flex-1 h-[2px] bg-line" />
                    </div>
                    <div className="text-[10px] w-full text-primary font-bold text-center">Ditinjau</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                    <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                      <div className="flex-1 h-[2px] bg-line" />
                      <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                      <div className="flex-1 h-[2px] bg-line" />
                    </div>
                    <div className="text-[10px] w-full text-ink-3 font-medium text-center">MoU</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                    <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                      <div className="flex-1 h-[2px] bg-line" />
                      <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                      <div className="flex-1 h-[2px] bg-line" />
                    </div>
                    <div className="text-[10px] w-full text-ink-3 font-medium text-center">Under Development</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                    <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                      <div className="flex-1 h-[2px] bg-line" />
                      <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                      <div className="flex-1 h-[2px] bg-line" />
                    </div>
                    <div className="text-[10px] w-full text-ink-3 font-medium text-center">Cek (UAT)</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                    <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                      <div className="flex-1 h-[2px] bg-line" />
                      <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                      <div className="flex-1 h-[2px] bg-line" />
                    </div>
                    <div className="text-[10px] w-full text-ink-3 font-medium text-center">Menunggu Rilis</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                    <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                      <div className="flex-1 h-[2px] bg-line" />
                      <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                      <div className="flex-1 h-[2px] bg-transparent" />
                    </div>
                    <div className="text-[10px] w-full text-ink-3 font-medium text-center">Selesai</div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Ringkasan Tiket</div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Deskripsi Masalah</div>
                  <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Saat klik “Export PDF” di menu Sertifikat Training, muncul error 500 setelah loading lama.</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Hasil yang Diharapkan</div>
                  <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Sertifikat bisa diunduh dalam format PDF.</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[18px] items-start bg-[#FFFBEB] outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center max-w-full flex-wrap">
                  <LockIcon className="size-[14px] shrink-0 text-warning-dark" />
                  <div className="text-[12px] text-warning-dark font-bold">Analisis Developer · internal, tidak tampil ke customer</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Ubah</div>
                </div>
                <div className="text-[13px] leading-[20px] w-full text-ink font-normal">{"Timeout generate PDF > 30 detik untuk sertifikat dengan logo resolusi besar. Rencana: pindahkan generate PDF ke background job (queue). Estimasi 0,5 md."}</div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <ChoiceGroup defaultIndex={0} className="w-full h-fit shrink-0 flex gap-[12px] items-center flex-wrap">
                  <div className="text-[16px] text-ink font-bold whitespace-nowrap">Diskusi</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua</div>
                  </button>
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Customer</div>
                  </button>
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Internal</div>
                  </button>
                </ChoiceGroup>
                <div className="w-full h-fit shrink-0 flex gap-[10px] pl-[8px] items-center">
                  <div className="size-[26px] shrink-0 flex justify-center items-center bg-line-2 rounded-full">
                    <TicketIcon className="size-[13px] shrink-0 text-ink-2" />
                  </div>
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Tiket dibuat oleh Rina Oktavia</div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">· 05-12 13:05</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                  <div className="size-[34px] shrink-0 flex justify-center items-center bg-[#2563EB] rounded-full">
                    <div className="text-[13px] text-white font-semibold whitespace-nowrap">RZ</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                      <div className="text-[13px] text-ink font-bold whitespace-nowrap">Reza</div>
                      <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                        <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">L1</div>
                      </div>
                      <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">05-12 13:20</div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                      <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Halo Bu Rina, terima kasih. Kami cek dulu ya, mohon info apakah terjadi untuk semua peserta?</div>
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                  <div className="size-[34px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
                    <div className="text-[13px] text-white font-semibold whitespace-nowrap">RO</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                      <div className="text-[13px] text-ink font-bold whitespace-nowrap">Rina Oktavia</div>
                      <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                        <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">PIC DSSP</div>
                      </div>
                      <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">05-12 13:42</div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                      <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Hanya untuk training yang sertifikatnya pakai logo vendor.</div>
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                  <div className="size-[34px] shrink-0 flex justify-center items-center bg-[#2563EB] rounded-full">
                    <div className="text-[13px] text-white font-semibold whitespace-nowrap">RZ</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                      <div className="text-[13px] text-ink font-bold whitespace-nowrap">Reza</div>
                      <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                        <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Internal</div>
                      </div>
                      <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">05-12 13:50</div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-[#FFFBEB] outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[4px_12px_12px_12px]">
                      <div className="text-[14px] leading-[21px] w-full text-ink font-normal">@Sari kemungkinan bug di generator PDF, mohon dianalisis vs Baseline v1.0 – Training §4.</div>
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                  <div className="w-full h-[56px] shrink-0 flex p-[14px] items-start">
                    <textarea data-reply rows={2} placeholder="Tulis balasan…" aria-label="Tulis balasan…" className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 h-full w-full resize-none leading-[21px]" />
                  </div>
                  <div className="w-[684px] h-[48.5px] shrink-0 flex gap-[6px] py-[8px] px-[10px] items-center border-t border-line-2 -mt-[0.5px] max-w-full">
                    <button type="button" aria-label="Lampirkan file" className="size-[32px] shrink-0 flex justify-center items-center rounded-[8px] text-left">
                      <PaperclipIcon className="size-[18px] shrink-0 text-ink-2" />
                    </button>
                    <button type="button" aria-label="Ambil foto" className="size-[32px] shrink-0 flex justify-center items-center rounded-[8px] text-left">
                      <CameraIcon className="size-[18px] shrink-0 text-ink-2" />
                    </button>
                    <div className="w-fit shrink-0 h-fit flex gap-[8px] px-[8px] items-center">
                      <Switch />
                      <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Komentar internal</div>
                    </div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <ToastButton message={"Pesan terkirim"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px] text-left">
                      <div className="text-[13px] text-white font-semibold whitespace-nowrap">Kirim</div>
                      <SendIcon className="size-[16px] shrink-0 text-white" />
                    </ToastButton>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-[380px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[18px] items-start bg-ink rounded-[12px] max-w-full">
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <TimerIcon className="size-[16px] shrink-0 text-[#FBBF24]" />
                  <div className="text-[12px] text-line-strong font-semibold whitespace-nowrap">SLA Klasifikasi (≤ 1 HK)</div>
                </div>
                <div className="text-[26px] text-white font-bold whitespace-nowrap">2 j 48 m tersisa</div>
                <div className="w-full h-[6px] shrink-0 flex items-start bg-ink-soft rounded-full">
                  <div className="w-[220px] shrink-0 h-[6px] bg-[#FBBF24] rounded-full" />
                </div>
                <div className="w-full h-fit shrink-0 flex items-start max-w-full">
                  <div className="text-[12px] text-[#86EFAC] font-normal">Respon awal: 15 mnt ✓ tepat waktu</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Tindakan L1</div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
                  <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Prioritas</div>
                  </div>
                  <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <div className="text-[14px] text-ink font-normal whitespace-nowrap">Tinggi</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
                  <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Klasifikasi awal</div>
                  </div>
                  <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <div className="text-[14px] text-ink font-normal whitespace-nowrap">Bug</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
                  <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Penanggung jawab</div>
                  </div>
                  <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <div className="text-[14px] text-ink font-normal whitespace-nowrap">L1 · Reza</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start max-w-full">
                  <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start max-w-full">
                    <div className="text-[13px] text-ink font-semibold">Catatan Tindak Lanjut (tampil ke customer)</div>
                  </div>
                  <label className="w-full h-[64px] shrink-0 flex gap-[8px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <textarea defaultValue={"Sedang dicek tim, update maks. sore ini"} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
                <Link href="/t-d04" className="w-full h-[44px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
                  <ArrowUpRightIcon className="size-[16px] shrink-0 text-white" />
                  <div className="text-[14px] text-white font-semibold whitespace-nowrap">Eskalasi ke L2 (Analisis)</div>
                </Link>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
                  <DialogTrigger dialog="butuh-info" className="flex-1 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <MessageCircleIcon className="size-[14px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Butuh Info</div>
                  </DialogTrigger>
                  <DialogTrigger dialog="jawab-tutup" className="flex-1 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <CircleCheckIcon className="size-[14px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{"Jawab & Tutup"}</div>
                  </DialogTrigger>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] py-[10px] px-[12px] items-center bg-canvas rounded-[10px] max-w-full">
                  <Switch label="Butuh Info" />
                  <div className="text-[12px] text-ink-2 font-normal">Gangguan sisi DSSP (SLA dihentikan)</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Tautan</div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Kartu Kanban</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink-3 font-semibold whitespace-nowrap">— (belum ada)</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">No. MoU</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink-3 font-semibold whitespace-nowrap">—</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Acuan Baseline</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Training §4</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Audit</div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                  <div className="text-[12px] leading-[18px] flex-1 text-ink-2 font-normal">NEW → TRIAGE · Reza</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12 13:20</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                  <div className="text-[12px] leading-[18px] flex-1 text-ink-2 font-normal">Prioritas: Normal → Tinggi · Reza</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12 13:21</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                  <div className="text-[12px] leading-[18px] flex-1 text-ink-2 font-normal">Respon Awal (tepat waktu) · Reza</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12 13:20</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
