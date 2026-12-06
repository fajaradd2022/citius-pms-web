import Link from "next/link";
import { ArrowLeftIcon, CheckIcon, ChevronDownIcon, CopyIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ToastButton } from "@/components/ui/toast";

/**
 * SA-M13 · Pengaturan – Umum
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node FGNRZ), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM13PengaturanUmum() {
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
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Pengaturan</div>
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Umum</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Group BAHASA */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">BAHASA</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Bahasa default</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-normal whitespace-nowrap">Indonesia</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <ChevronDownIcon className="size-[15px] shrink-0 text-ink-3" />
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Group APLIKASI ANDROID */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">APLIKASI ANDROID</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[93.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Versi APK terbaru</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"1.0.0 (build 12)"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Link unduh APK</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"pms.citius.id/download/pms.apk"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <ToastButton message={"Disalin ke clipboard"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                  <CopyIcon className="size-[14px] shrink-0 text-ink" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Salin</div>
                </ToastButton>
              </div>
            </div>
          </div>
        </div>
        {/* Group LOGIN & SESI */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{"LOGIN & SESI"}</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[93.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Masa sesi (bergulir)</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">90</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">hari</div>
                </div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batas percobaan login</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">5</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">kali / 15 mnt</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
      {/* Sticky Footer */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[88.5px] shrink-0 flex pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px]">
        {/* Button Simpan pengaturan */}
        <Link href="/sa-m06" className="flex-1 h-[48px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] min-w-0">
          <CheckIcon className="size-[16px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Simpan pengaturan</div>
        </Link>
      </div>
    </div>
  );
}
