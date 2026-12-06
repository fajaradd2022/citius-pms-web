import { ArrowLeftIcon, ArrowUpRightIcon, BugIcon, CheckIcon, ChevronDownIcon, ChevronUpIcon, CircleCheckIcon, EllipsisIcon, EyeIcon, FlagIcon, LockIcon, MessageCircleIcon, PaperclipIcon, SendIcon, TicketPlusIcon, TimerIcon, UserIcon, XIcon, ZapIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Switch } from "@/components/ui/controls";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-M17b · Detail Tiket – Sheet Tindakan L1
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node S1INXU), 390x1098 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM17bDetailTiketSheetTindakanL1() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center relative z-1">
        {/* Icon Button arrow-left */}
        <BackButton aria-label="Kembali" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">C-2612/0029</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Inbox Tiket · Training</div>
        </div>
        {/* Header Btn WhatsApp */}
        <button type="button" aria-label="WhatsApp" className="size-[40px] shrink-0 flex justify-center items-center bg-success-tint rounded-full text-left">
          <MessageCircleIcon className="size-[18px] shrink-0 text-success" />
        </button>
        {/* Header Btn ellipsis */}
        <DialogTrigger dialog="ticket-actions" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </DialogTrigger>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[2px] px-[16px] pb-[16px] items-start relative z-2">
        {/* Title Block */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-purple-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-purple rounded-[50%]" />
              <div className="text-[11px] text-purple font-semibold whitespace-nowrap">TRIAGE</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
              <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">Sedang Ditinjau</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-line-2 rounded-full">
              <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">Training</div>
            </div>
          </div>
          <div className="text-[19px] leading-[25px] w-full text-ink font-bold">Error saat export sertifikat Training ke PDF</div>
          <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
            <UserIcon className="size-[13px] shrink-0 text-ink-2" />
            <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Rina Oktavia (PIC DSSP) · 05-12 13:05</div>
          </div>
        </div>
        {/* SLA Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-ink rounded-[14px]">
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[5px] items-center">
                <TimerIcon className="size-[13px] shrink-0 text-warning" />
                <div className="text-[11px] text-line-strong font-medium whitespace-nowrap">SLA klasifikasi (≤ 1 HK)</div>
              </div>
              <div className="text-[20px] text-white font-extrabold tracking-[-0.3px] whitespace-nowrap">2 j 48 m tersisa</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[4px] px-[9px] items-center bg-success/15 rounded-full">
              <CircleCheckIcon className="size-[12px] shrink-0 text-[#4ADE80]" />
              <div className="text-[11px] text-[#4ADE80] font-semibold whitespace-nowrap">Respon 15 mnt</div>
            </div>
          </div>
          <div className="w-full h-[5px] shrink-0 bg-ink-soft rounded-full relative">
            <div className="w-[228px] h-[5px] absolute left-0 top-0 bg-warning rounded-full z-0" />
          </div>
        </div>
        {/* Stepper Card */}
        <div className="w-full h-fit shrink-0 flex py-[14px] px-[4px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <div className="flex-1 h-fit flex items-start min-w-0 flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[8px] items-center min-w-0">
              <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                <div className="flex-1 h-[2px] bg-transparent min-w-0" />
                <div className="size-[22px] shrink-0 flex justify-center items-center bg-primary outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                  <CheckIcon className="size-[12px] shrink-0 text-white" />
                </div>
                <div className="flex-1 h-[2px] bg-primary min-w-0" />
              </div>
              <div className="text-[10px] w-full text-ink font-medium text-center">Diterima</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] items-center min-w-0">
              <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                <div className="flex-1 h-[2px] bg-primary min-w-0" />
                <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                  <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
                </div>
                <div className="flex-1 h-[2px] bg-line min-w-0" />
              </div>
              <div className="text-[10px] w-full text-primary font-bold text-center">Ditinjau</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] items-center min-w-0">
              <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                <div className="flex-1 h-[2px] bg-line min-w-0" />
                <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                <div className="flex-1 h-[2px] bg-line min-w-0" />
              </div>
              <div className="text-[10px] w-full text-ink-3 font-medium text-center">MoU</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] items-center min-w-0">
              <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                <div className="flex-1 h-[2px] bg-line min-w-0" />
                <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                <div className="flex-1 h-[2px] bg-line min-w-0" />
              </div>
              <div className="text-[10px] w-full text-ink-3 font-medium text-center">Develop</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] items-center min-w-0">
              <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                <div className="flex-1 h-[2px] bg-line min-w-0" />
                <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                <div className="flex-1 h-[2px] bg-line min-w-0" />
              </div>
              <div className="text-[10px] w-full text-ink-3 font-medium text-center">UAT</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] items-center min-w-0">
              <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                <div className="flex-1 h-[2px] bg-line min-w-0" />
                <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                <div className="flex-1 h-[2px] bg-line min-w-0" />
              </div>
              <div className="text-[10px] w-full text-ink-3 font-medium text-center">Rilis</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] items-center min-w-0">
              <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                <div className="flex-1 h-[2px] bg-line min-w-0" />
                <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                <div className="flex-1 h-[2px] bg-transparent min-w-0" />
              </div>
              <div className="text-[10px] w-full text-ink-3 font-medium text-center">Selesai</div>
            </div>
          </div>
        </div>
        {/* Ringkasan Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <div className="w-full h-fit shrink-0 flex items-center">
            <div className="text-[14px] flex-1 text-ink font-bold">Ringkasan tiket</div>
            <ChevronUpIcon className="size-[16px] shrink-0 text-ink-2" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
            <div className="text-[12px] w-[62px] shrink-0 text-ink-2 font-normal">Masalah</div>
            <div className="text-[13px] leading-[19px] flex-1 text-ink font-medium">Klik "Export PDF" di Sertifikat Training → error 500 setelah loading lama.</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
            <div className="text-[12px] w-[62px] shrink-0 text-ink-2 font-normal">Harapan</div>
            <div className="text-[13px] leading-[19px] flex-1 text-ink font-medium">Sertifikat bisa diunduh dalam format PDF.</div>
          </div>
        </div>
        {/* Analisis Dev Note */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] py-[12px] px-[14px] items-start bg-warning-tint outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[14px]">
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <LockIcon className="size-[13px] shrink-0 text-warning-dark" />
            <div className="text-[12px] flex-1 text-warning-dark font-bold">Analisis Developer · internal</div>
            <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Ubah</div>
          </div>
          <div className="text-[12px] leading-[18px] w-full text-[#78350F] font-normal">{"Timeout generate PDF > 30 detik untuk logo resolusi besar. Rencana: pindahkan ke background job. Estimasi 0,5 md."}</div>
        </div>
        {/* Diskusi */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[15px] flex-1 text-ink font-bold">Diskusi</div>
            <div className="w-fit shrink-0 h-fit flex gap-[2px] p-[3px] items-start bg-line-2 rounded-full">
              <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-center bg-surface outline outline-primary outline-offset-[-0.5px] rounded-full text-left">
                <div className="text-[11px] text-primary font-bold whitespace-nowrap">Semua</div>
              </button>
              <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-center rounded-full text-left">
                <div className="text-[11px] text-ink-2 font-medium whitespace-nowrap">Customer</div>
              </button>
              <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-center rounded-full text-left">
                <div className="text-[11px] text-ink-2 font-medium whitespace-nowrap">Internal</div>
              </button>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] justify-center items-center">
            <TicketPlusIcon className="size-[12px] shrink-0 text-ink-3" />
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Tiket dibuat oleh Rina Oktavia · 05-12 13:05</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
            <div className="size-[32px] shrink-0 flex justify-center items-center bg-[#2563EB] rounded-full">
              <div className="text-[12px] text-white font-semibold whitespace-nowrap">RZ</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[5px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                <div className="text-[13px] text-ink font-bold whitespace-nowrap">Reza</div>
                <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[1px] px-[7px] items-center bg-primary-tint rounded-full">
                  <div className="text-[10px] text-danger-dark font-semibold whitespace-nowrap">L1</div>
                </div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12 13:20</div>
              </div>
              <div className="w-full h-fit shrink-0 flex py-[10px] px-[12px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                <div className="text-[13px] leading-[19px] flex-1 text-ink font-normal">Halo Bu Rina, terima kasih. Kami cek dulu ya. Apakah terjadi untuk semua peserta?</div>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
            <div className="size-[32px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
              <div className="text-[12px] text-white font-semibold whitespace-nowrap">RO</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[5px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                <div className="text-[13px] text-ink font-bold whitespace-nowrap">Rina Oktavia</div>
                <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[1px] px-[7px] items-center bg-success-tint rounded-full">
                  <div className="text-[10px] text-success-dark font-semibold whitespace-nowrap">PIC DSSP</div>
                </div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12 13:42</div>
              </div>
              <div className="w-full h-fit shrink-0 flex py-[10px] px-[12px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                <div className="text-[13px] leading-[19px] flex-1 text-ink font-normal">Hanya untuk training yang sertifikatnya pakai logo vendor.</div>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
            <div className="size-[32px] shrink-0 flex justify-center items-center bg-[#2563EB] rounded-full">
              <div className="text-[12px] text-white font-semibold whitespace-nowrap">RZ</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[5px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                <div className="text-[13px] text-ink font-bold whitespace-nowrap">Reza</div>
                <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[1px] px-[7px] items-center bg-warning-tint rounded-full">
                  <LockIcon className="size-[10px] shrink-0 text-warning-dark" />
                  <div className="text-[10px] text-warning-dark font-semibold whitespace-nowrap">Internal</div>
                </div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12 13:48</div>
              </div>
              <div className="w-full h-fit shrink-0 flex py-[10px] px-[12px] items-start bg-[#FEF9C3] outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[4px_12px_12px_12px]">
                <div className="text-[13px] leading-[19px] flex-1 text-ink font-normal">@Sari kemungkinan bug di generator PDF, mohon dianalisis vs Baseline v1.0 – Training §4.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Reply Bar */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[118.5px] shrink-0 flex flex-col gap-[10px] pt-[10px] px-[12px] pb-[22px] items-start bg-surface border-t border-line -mt-[0.5px] relative z-3">
        {/* Reply Options */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] px-[4px] items-center">
          <Switch size="sm" label="@Sari kemungkinan bug di generator PDF, mohon dianalisis vs Baseline v1.0 – Training §4." />
          <div className="text-[12px] flex-1 text-ink-2 font-medium">Komentar internal</div>
          <button type="button" className="w-fit shrink-0 h-[32px] flex gap-[6px] px-[12px] items-center bg-ink rounded-full text-left">
            <ZapIcon className="size-[14px] shrink-0 text-white" />
            <div className="text-[12px] text-white font-bold whitespace-nowrap">Tindakan L1</div>
            <ChevronUpIcon className="size-[14px] shrink-0 text-white" />
          </button>
        </div>
        {/* Reply Row */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
          <button type="button" aria-label="Lampirkan file" className="size-[40px] shrink-0 flex justify-center items-center rounded-full text-left">
            <PaperclipIcon className="size-[18px] shrink-0 text-ink-2" />
          </button>
          <div className="flex-1 h-[44px] flex px-[14px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full min-w-0">
            <input type="text" data-reply placeholder="Balas ke customer…" aria-label="Balas ke customer…" className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </div>
          <ToastButton message={"Pesan terkirim"} aria-label="Kirim" className="size-[44px] shrink-0 flex justify-center items-center bg-primary rounded-full text-left">
            <SendIcon className="size-[18px] shrink-0 text-white" />
          </ToastButton>
        </div>
      </div>
      <div className="w-full h-[1098px] absolute left-0 top-0 bg-ink/50 z-4" />
      {/* Bottom Sheet */}
      <div className="w-full h-fit shadow-[0px_-6px_24px_#1118272E] absolute left-0 top-[567px] flex flex-col gap-[14px] pt-[10px] px-[16px] pb-[26px] items-start bg-surface rounded-[22px_22px_0px_0px] z-5">
        {/* Handle Wrap */}
        <div className="w-full h-fit shrink-0 flex justify-center items-start">
          <div className="w-[40px] shrink-0 h-[4px] bg-line rounded-full" />
        </div>
        {/* Sheet Head */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[17px] text-ink font-bold whitespace-nowrap">Tindakan L1</div>
            <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0029 · SLA klasifikasi 2 j 48 m</div>
          </div>
          <button type="button" aria-label="Tutup" className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-full text-left">
            <XIcon className="size-[16px] shrink-0 text-ink" />
          </button>
        </div>
        {/* Field Row */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
          <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
            <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Prioritas</div>
            <div className="w-full h-[42px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <FlagIcon className="size-[15px] shrink-0 text-ink-2" />
              <div className="text-[14px] flex-1 text-ink font-normal">Tinggi</div>
              <ChevronDownIcon className="size-[16px] shrink-0 text-ink-2" />
            </div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
            <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Klasifikasi awal</div>
            <div className="w-full h-[42px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <BugIcon className="size-[15px] shrink-0 text-ink-2" />
              <div className="text-[14px] flex-1 text-ink font-normal">Bug</div>
              <ChevronDownIcon className="size-[16px] shrink-0 text-ink-2" />
            </div>
          </div>
        </div>
        {/* Field Penanggung jawab */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Penanggung jawab</div>
          <div className="w-full h-[42px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
            <UserIcon className="size-[15px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-normal">L1 · Reza</div>
            <ChevronDownIcon className="size-[16px] shrink-0 text-ink-2" />
          </div>
        </div>
        {/* Field Catatan */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Catatan tindak lanjut</div>
            <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[1px] px-[7px] items-center bg-info-tint rounded-full">
              <EyeIcon className="size-[10px] shrink-0 text-info-dark" />
              <div className="text-[10px] text-info-dark font-semibold whitespace-nowrap">tampil ke customer</div>
            </div>
          </div>
          <label className="w-full h-[70px] shrink-0 flex py-[10px] px-[12px] items-start outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <textarea defaultValue={"Sedang dicek tim, update maks. sore ini."} rows={3} className="text-[14px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </label>
        </div>
        {/* Btn Eskalasi L2 */}
        <button type="button" className="w-full h-[46px] shrink-0 flex gap-[8px] justify-center items-center bg-primary rounded-[12px] text-left">
          <ArrowUpRightIcon className="size-[17px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-bold whitespace-nowrap">Eskalasi ke L2 (Analisis)</div>
        </button>
        {/* Secondary Actions */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
          <button type="button" className="flex-1 h-[42px] flex gap-[6px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] text-left min-w-0">
            <MessageCircleIcon className="size-[16px] shrink-0 text-ink" />
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Butuh Info</div>
          </button>
          <button type="button" className="flex-1 h-[42px] flex gap-[6px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] text-left min-w-0">
            <CircleCheckIcon className="size-[16px] shrink-0 text-ink" />
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{"Jawab & Tutup"}</div>
          </button>
        </div>
        {/* Pause SLA Row */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] py-[10px] px-[12px] items-center bg-canvas rounded-[12px]">
          <Switch size="sm" label="Butuh Info" />
          <div className="flex-1 h-fit flex flex-col gap-[1px] items-start min-w-0">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Dengan izin DSSP</div>
            <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">SLA dihentikan sementara</div>
          </div>
        </div>
      </div>
    </div>
  );
}
