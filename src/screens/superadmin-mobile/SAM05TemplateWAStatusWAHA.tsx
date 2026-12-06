import { ArrowLeftIcon, ChevronRightIcon, MessageSquareTextIcon, WifiIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChoiceGroup } from "@/components/ui/controls";
import { ToastButton } from "@/components/ui/toast";

/**
 * SA-M05 · Template WA & Status WAHA
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node qdA4e), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM05TemplateWAStatusWAHA() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">WhatsApp</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{"Template & status WAHA"}</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* WAHA Status */}
        <div className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-center bg-success-tint rounded-[12px]">
          <WifiIcon className="size-[20px] shrink-0 text-success-dark" />
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[14px] text-success-dark font-bold whitespace-nowrap">WAHA terhubung</div>
            <div className="text-[12px] text-success-dark font-normal whitespace-nowrap">+62 811-7xxx-2026 · antrian 0 · gagal 0</div>
          </div>
          <ToastButton message={"Pesan tes dikirim"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Tes</div>
          </ToastButton>
        </div>
        {/* Lang Chips */}
        <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Indonesia</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">English</div>
          </button>
        </ChoiceGroup>
        {/* Group TEMPLATE PESAN */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TEMPLATE PESAN</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-success-tint rounded-[9px]">
                <MessageSquareTextIcon className="size-[17px] shrink-0 text-[#15803D]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Tiket baru → grup</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{"{no_tiket} · {judul} · {pelapor}"}</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
            <div className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-success-tint rounded-[9px]">
                <MessageSquareTextIcon className="size-[17px] shrink-0 text-[#15803D]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Butuh info → pelapor</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{"Mohon lengkapi info tiket {no_tiket}"}</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
            <div className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-success-tint rounded-[9px]">
                <MessageSquareTextIcon className="size-[17px] shrink-0 text-[#15803D]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">MoU siap ditandatangani</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{"{no_mou} · {jumlah_cr} CR · {total_md} md"}</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
            <div className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-success-tint rounded-[9px]">
                <MessageSquareTextIcon className="size-[17px] shrink-0 text-[#15803D]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Siap dicek (UAT)</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{"{no_tiket} siap dicek, batas {batas}"}</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-success-tint rounded-[9px]">
                <MessageSquareTextIcon className="size-[17px] shrink-0 text-[#15803D]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Rilis dipublish</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{"Rilis {versi} — {jumlah} tiket"}</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
          </div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
