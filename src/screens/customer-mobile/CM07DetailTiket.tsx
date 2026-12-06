import { ArrowLeftIcon, CheckIcon, EllipsisIcon, PaperclipIcon, SendIcon, ZapIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-M07 · Detail Tiket
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node VWe2Z), 390x866 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM07DetailTiket() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        {/* Icon Button arrow-left */}
        <BackButton aria-label="Kembali" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">C-2612/0014</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">SLP · CR</div>
        </div>
        {/* Header Btn ellipsis */}
        <DialogTrigger dialog="ticket-actions" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </DialogTrigger>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Title Block */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[4px] px-[10px] items-center bg-[#E0E7FF] rounded-full">
            <div className="size-[6px] shrink-0 bg-navy rounded-[50%]" />
            <div className="text-[12px] text-navy font-semibold whitespace-nowrap">Under Development</div>
          </div>
          <div className="text-[20px] leading-[26px] w-full text-ink font-bold">SLP – Ubah flow approval SLP</div>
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
                <div className="size-[22px] shrink-0 flex justify-center items-center bg-primary outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                  <CheckIcon className="size-[12px] shrink-0 text-white" />
                </div>
                <div className="flex-1 h-[2px] bg-primary min-w-0" />
              </div>
              <div className="text-[10px] w-full text-ink font-medium text-center">Ditinjau</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] items-center min-w-0">
              <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                <div className="flex-1 h-[2px] bg-primary min-w-0" />
                <div className="size-[22px] shrink-0 flex justify-center items-center bg-primary outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                  <CheckIcon className="size-[12px] shrink-0 text-white" />
                </div>
                <div className="flex-1 h-[2px] bg-primary min-w-0" />
              </div>
              <div className="text-[10px] w-full text-ink font-medium text-center">MoU</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] items-center min-w-0">
              <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                <div className="flex-1 h-[2px] bg-primary min-w-0" />
                <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                  <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
                </div>
                <div className="flex-1 h-[2px] bg-line min-w-0" />
              </div>
              <div className="text-[10px] w-full text-primary font-bold text-center">Dikerjakan</div>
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
        {/* Status Now */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-[#EEF2FF] outline outline-[#C7D2FE] outline-offset-[-0.5px] rounded-[14px]">
          <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
            <ZapIcon className="size-[18px] shrink-0 text-navy" />
            <div className="text-[14px] text-navy font-bold whitespace-nowrap">Sedang dikerjakan developer</div>
          </div>
          <div className="text-[13px] leading-[20px] w-full text-[#3730A3] font-normal">Target selesai 16 Des 2026. Anda akan dikabari via WhatsApp saat siap dicek.</div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
            <DialogTrigger dialog="ubah-permintaan" className="flex-1 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ubah Permintaan</div>
            </DialogTrigger>
            <DialogTrigger dialog="tutup-cr" className="flex-1 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Tutup CR</div>
            </DialogTrigger>
          </div>
        </div>
        {/* Summary */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
            <div className="text-[12px] w-[70px] shrink-0 text-ink-2 font-normal">Masalah</div>
            <div className="text-[13px] leading-[20px] flex-1 text-ink font-medium">Rubah flow approval SLP</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
            <div className="text-[12px] w-[70px] shrink-0 text-ink-2 font-normal">Harapan</div>
            <div className="text-[13px] leading-[20px] flex-1 text-ink font-medium">Atasan langsung → Dept Head → HR</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
            <div className="text-[12px] w-[70px] shrink-0 text-ink-2 font-normal">MoU</div>
            <div className="text-[13px] leading-[20px] flex-1 text-ink font-medium">MOU-2612-0002 · 2 md</div>
          </div>
        </div>
        {/* Thread */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] items-start">
          <div className="text-[15px] text-ink font-bold whitespace-nowrap">Diskusi</div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
            <div className="size-[34px] shrink-0 flex justify-center items-center bg-[#2563EB] rounded-full">
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">RZ</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                <div className="text-[13px] text-ink font-bold whitespace-nowrap">Reza</div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Tim Citius</div>
                </div>
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">04-12 11:02</div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Sudah kami teruskan ke developer. Status sekarang Under Development.</div>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
            <div className="size-[34px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">BS</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                <div className="text-[13px] text-ink font-bold whitespace-nowrap">Budi</div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                  <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">Anda</div>
                </div>
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">04-12 11:10</div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Siap, terima kasih.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Reply Bar */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[78.5px] shrink-0 flex gap-[8px] pt-[10px] px-[12px] pb-[24px] items-center bg-surface border-t border-line -mt-[0.5px]">
        {/* Icon Button paperclip */}
        <button type="button" aria-label="Lampirkan file" className="size-[40px] shrink-0 flex justify-center items-center rounded-full text-left">
          <PaperclipIcon className="size-[18px] shrink-0 text-ink-2" />
        </button>
        {/* Reply Input */}
        <div className="flex-1 h-[44px] flex px-[14px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full min-w-0">
          <input type="text" data-reply placeholder="Tulis balasan…" aria-label="Tulis balasan…" className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
        </div>
        {/* Icon Button send */}
        <ToastButton message={"Pesan terkirim"} aria-label="Kirim" className="size-[44px] shrink-0 flex justify-center items-center bg-primary rounded-full text-left">
          <SendIcon className="size-[18px] shrink-0 text-white" />
        </ToastButton>
      </div>
    </div>
  );
}
