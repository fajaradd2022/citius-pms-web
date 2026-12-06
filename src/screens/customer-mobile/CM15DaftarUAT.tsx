import Link from "next/link";
import { BellIcon, EllipsisVerticalIcon, PlusIcon, TimerIcon } from "lucide-react";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * C-M15 · Daftar UAT
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node DoaYK), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM15DaftarUAT() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center relative z-1">
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">UAT</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Cek hasil perbaikan / perubahan</div>
        </div>
        {/* Header Btn bell */}
        <Link href="/c-m11" aria-label="Notifikasi" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <BellIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
          <div className="size-[9px] absolute left-[23px] top-[9px] bg-primary outline-[2px] outline-white outline-offset-[-1px] rounded-[50%] z-1" />
        </Link>
        {/* Header Btn more */}
        <Link href="/c-m00" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start relative z-2">
        {/* Filter Chips */}
        <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Perlu dicek · 2</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Sudah dicek · 5</div>
          </button>
        </ChoiceGroup>
        {/* UAT Card C-2612/0025 */}
        <Link href="/c-m09" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">C-2612/0025</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Car Request</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
              <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Siap Dicek (UAT)</div>
            </div>
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-semibold">Tombol Submit tidak bisa diklik di form Car Request</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Siap dicek sejak 04-12-2026</div>
          <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
            <div className="w-[66px] shrink-0 h-[6px] bg-info rounded-full" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <TimerIcon className="size-[13px] shrink-0 text-warning-dark" />
            <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Sisa 4 HK · lalu dianggap OK</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px]">
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">Mulai UAT</div>
            </div>
          </div>
        </Link>
        {/* UAT Card C-2612/0019 */}
        <Link href="/c-m09" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">C-2612/0019</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Car Request</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
              <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Siap Dicek (UAT)</div>
            </div>
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-semibold">Driver tidak muncul di pilihan</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Siap dicek sejak 02-12-2026</div>
          <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
            <div className="w-[198px] shrink-0 h-[6px] bg-info rounded-full" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <TimerIcon className="size-[13px] shrink-0 text-warning-dark" />
            <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Sisa 2 HK · lalu dianggap OK</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px]">
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">Mulai UAT</div>
            </div>
          </div>
        </Link>
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">Sudah dicek</div>
        {/* UAT Done C-2612/0009 */}
        <Link href="/c-m09" className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[11px] text-ink-2 font-bold whitespace-nowrap">C-2612/0009</div>
            <div className="text-[13px] leading-[18px] w-full text-ink font-medium">Notifikasi email Helpdesk tidak terkirim</div>
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
            <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
            <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Sesuai</div>
          </div>
        </Link>
        {/* UAT Done C-2612/0011 */}
        <Link href="/c-m09" className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[11px] text-ink-2 font-bold whitespace-nowrap">C-2612/0011</div>
            <div className="text-[13px] leading-[18px] w-full text-ink font-medium">Total jam lembur salah dibulatkan</div>
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
            <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
            <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Belum sesuai</div>
          </div>
        </Link>
      </div>
      <div className="w-full flex-1 flex items-start relative z-3" />
      <CustomerTabBar active="UAT" />
    </div>
  );
}
