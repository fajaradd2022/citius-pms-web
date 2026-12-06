import { ArrowLeftIcon, DownloadIcon, RocketIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-M16 · Riwayat Rilis
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node n7kYxp), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM16RiwayatRilis() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Riwayat Rilis</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Dari menu Akun / link WA</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Release Baseline v1.1 */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <RocketIcon className="size-[16px] shrink-0 text-primary" />
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">Baseline v1.1</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Dirilis</div>
            </div>
          </div>
          <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">{"Perbaikan Helpdesk IT, Overtime & Website"}</div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">28-11-2026 · 3 tiket · 8 md</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <ToastButton message={"Mengunduh PDF…"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <DownloadIcon className="size-[14px] shrink-0 text-ink" />
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">PDF</div>
            </ToastButton>
          </div>
        </div>
        {/* Release Baseline v1.0.3 */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <RocketIcon className="size-[16px] shrink-0 text-primary" />
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">Baseline v1.0.3</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Dirilis</div>
            </div>
          </div>
          <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">Hotfix approval Leave Permit</div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">14-11-2026 · 1 tiket</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <ToastButton message={"Mengunduh PDF…"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <DownloadIcon className="size-[14px] shrink-0 text-ink" />
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">PDF</div>
            </ToastButton>
          </div>
        </div>
        {/* Release Baseline v1.0.2 */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <RocketIcon className="size-[16px] shrink-0 text-primary" />
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">Baseline v1.0.2</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Dirilis</div>
            </div>
          </div>
          <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">Tambah laporan Training per divisi</div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">01-11-2026 · 2 tiket · 5 md</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <ToastButton message={"Mengunduh PDF…"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <DownloadIcon className="size-[14px] shrink-0 text-ink" />
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">PDF</div>
            </ToastButton>
          </div>
        </div>
      </div>
    </div>
  );
}
