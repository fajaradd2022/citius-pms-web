import Link from "next/link";
import { BellIcon, CircleCheckIcon, Clock3Icon, EllipsisVerticalIcon, PlusIcon, SearchIcon } from "lucide-react";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * C-M14 · Daftar MoU
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node hQQKe), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM14DaftarMoU() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center relative z-1">
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">MoU</div>
        </div>
        {/* Header Btn search */}
        <button type="button" aria-label="Cari" className="size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative text-left">
          <SearchIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </button>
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
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Perlu TTD · 1</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Disetujui · 8</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua</div>
          </button>
        </ChoiceGroup>
        {/* MoU Card MOU-2612-0007 */}
        <Link href="/c-m08" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline-[1.5px] outline-warning outline-offset-[-0.75px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">MOU-2612-0007</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
              <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Perlu tanda tangan</div>
            </div>
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-bold">3 CR · total 6 mandays</div>
          <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">C-2612/0018 Overtime · C-2612/0022 Leave Permit · C-2612/0026 SLP</div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <Clock3Icon className="size-[13px] shrink-0 text-warning-dark" />
            <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Batas 12-12-2026</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px]">
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">{"Tinjau & Setujui"}</div>
            </div>
          </div>
        </Link>
        {/* MoU Card MOU-2612-0002 */}
        <Link href="/c-m08" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">MOU-2612-0002</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Disetujui</div>
            </div>
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-bold">2 CR · total 4 mandays</div>
          <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">C-2612/0006 Website · C-2612/0014 SLP</div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <CircleCheckIcon className="size-[13px] shrink-0 text-ink-3" />
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Disetujui Budi · 04-12-2026</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <label className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <textarea defaultValue={"PDF"} rows={3} className="text-[13px] font-semibold min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
            </label>
          </div>
        </Link>
        {/* MoU Card MOU-2611-0011 */}
        <Link href="/c-m08" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">MOU-2611-0011</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Disetujui</div>
            </div>
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-bold">3 CR · total 8 mandays</div>
          <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">C-2611/0049 Overtime · C-2611/0051 Car Request · C-2611/0058 ATK</div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <CircleCheckIcon className="size-[13px] shrink-0 text-ink-3" />
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Disetujui Andi · 20-11-2026</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <label className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <textarea defaultValue={"PDF"} rows={3} className="text-[13px] font-semibold min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
            </label>
          </div>
        </Link>
      </div>
      <div className="w-full flex-1 flex items-start relative z-3" />
      <CustomerTabBar active="MoU" />
    </div>
  );
}
