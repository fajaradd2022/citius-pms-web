import Link from "next/link";
import { ArrowLeftIcon, PlusIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * T-M09 · Daftar MoU (Tim)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node c6J7mA), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM09DaftarMoUTim() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">MoU</div>
        </div>
        {/* Header Btn plus */}
        <Link href="/t-m15" aria-label="Tambah" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <PlusIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Filter Chips */}
        <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Perlu tindakan · 3</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Disetujui</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua</div>
          </button>
        </ChoiceGroup>
        {/* Card */}
        <Link href="/t-m15" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">MOU-2612-0008</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Draft</div>
            </div>
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-bold">2 CR · 2 md + ?</div>
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">C-2612/0033 ATK · C-2612/0035 Training</div>
          <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Menunggu mandays dari L3 (Fajar)</div>
        </Link>
        {/* Card */}
        <Link href="/t-m15" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline-[1.5px] outline-warning outline-offset-[-0.75px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">MOU-2612-0007</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
              <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Menunggu TTD</div>
            </div>
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-bold">3 CR · total 6 mandays</div>
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Overtime · Leave Permit · SLP</div>
          <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Penandatangan: Approver · batas 12-12</div>
        </Link>
        {/* Card */}
        <Link href="/t-m15" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">MOU-2612-0006</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-purple-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-[#5B21B6] rounded-[50%]" />
              <div className="text-[11px] text-[#5B21B6] font-semibold whitespace-nowrap">Revisi ke-1</div>
            </div>
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-bold">1 CR · 3 mandays</div>
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">C-2612/0017 Medical</div>
          <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Ditolak PIC: jadwal terlalu lama</div>
        </Link>
        {/* Card */}
        <Link href="/t-m15" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">MOU-2612-0002</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Disetujui</div>
            </div>
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-bold">2 CR · total 4 mandays</div>
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Website · SLP</div>
          <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Disetujui Budi · 04-12-2026</div>
        </Link>
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
