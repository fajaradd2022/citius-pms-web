import Link from "next/link";
import { ArrowLeftIcon, EllipsisVerticalIcon, PlusIcon, SearchIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * SA-M02 · Master User
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node aVWF7), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM02MasterUser() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{"User & Peran"}</div>
        </div>
        {/* Header Btn plus */}
        <Link href="/sa-m03" aria-label="Tambah" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <PlusIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Search */}
        <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
          <SearchIcon className="size-[16px] shrink-0 text-ink-3" />
          <input type="text" placeholder={"Cari nama / username…"} aria-label={"Cari nama / username…"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
        </label>
        {/* Filter Chips */}
        <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua · 24</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Customer · 11</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Tim · 13</div>
          </button>
        </ChoiceGroup>
        {/* Group  */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <Link href="/sa-m03" className="w-full h-[79.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
                <div className="text-[14px] text-white font-semibold whitespace-nowrap">BS</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[3px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Budi Santoso</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">budi.s · DSSP</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                  <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">Approver DSSP</div>
                </div>
              </div>
              <EllipsisVerticalIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m03" className="w-full h-[79.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
                <div className="text-[14px] text-white font-semibold whitespace-nowrap">AW</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[3px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Andi Wijaya</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">andi.w · DSSP</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[2px] px-[8px] items-center bg-purple-tint rounded-full">
                  <div className="text-[11px] text-[#5B21B6] font-semibold whitespace-nowrap">Approver DSSP</div>
                </div>
              </div>
              <EllipsisVerticalIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m03" className="w-full h-[79.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                <div className="text-[14px] text-white font-semibold whitespace-nowrap">RZ</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[3px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Reza</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">reza · Citius</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">L1 Operation</div>
                </div>
              </div>
              <EllipsisVerticalIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m03" className="w-full h-[79.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                <div className="text-[14px] text-white font-semibold whitespace-nowrap">DM</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[3px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Dimas Mahendra</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">dimas · Citius</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[2px] px-[8px] items-center bg-[#E0E7FF] rounded-full">
                  <div className="text-[11px] text-navy font-semibold whitespace-nowrap">L3 Developer</div>
                </div>
              </div>
              <EllipsisVerticalIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m03" className="w-full h-[79.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-ink-3 rounded-full">
                <div className="text-[14px] text-white font-semibold whitespace-nowrap">DL</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[3px] items-start min-w-0">
                <div className="text-[14px] text-ink-3 font-semibold whitespace-nowrap">Dewi Lestari</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">dewi.l · DSSP</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                  <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">PIC DSSP</div>
                </div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Nonaktif</div>
              </div>
              <EllipsisVerticalIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
          </div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
