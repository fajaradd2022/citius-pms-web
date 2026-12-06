import Link from "next/link";
import { EllipsisIcon, EllipsisVerticalIcon, PlusIcon, RefreshCwIcon, SearchIcon, UploadIcon, XIcon } from "lucide-react";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * C-M06 · Daftar Tiket (kartu)
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node CCVeT), 390x709 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM06DaftarTiketKartu() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center relative z-1">
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">Tiket</div>
        </div>
        {/* Header Btn import */}
        <Link href="/c-m18" className="w-fit shrink-0 h-[40px] flex gap-[6px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full">
          <UploadIcon className="size-[16px] shrink-0 text-ink" />
          <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Import</div>
        </Link>
        {/* Header Btn more */}
        <Link href="/c-m00" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start relative z-2">
        {/* Field C-2612/0014; C-2612/0020; 0031 */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-[10px]">
            <SearchIcon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[14px] text-ink font-normal whitespace-nowrap">C-2612/0014; C-2612/0020; 0031</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <XIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
        </div>
        {/* Multi Search Info */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="text-[12px] leading-[18px] w-full text-ink font-semibold">Mencari 3 tiket · 2 ditemukan · Tidak ditemukan: C-2612/0020</div>
          <div className="w-fit h-fit shrink-0 flex gap-[6px] items-start">
            <div className="w-fit shrink-0 h-fit flex gap-[4px] pt-[3px] pr-[6px] pb-[3px] pl-[10px] items-center bg-success-tint rounded-full">
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">C-2612/0014</div>
              <XIcon className="size-[12px] shrink-0 text-success-dark" />
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[4px] pt-[3px] pr-[6px] pb-[3px] pl-[10px] items-center bg-primary-tint rounded-full">
              <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">C-2612/0020</div>
              <XIcon className="size-[12px] shrink-0 text-danger-dark" />
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[4px] pt-[3px] pr-[6px] pb-[3px] pl-[10px] items-center bg-success-tint rounded-full">
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">0031</div>
              <XIcon className="size-[12px] shrink-0 text-success-dark" />
            </div>
          </div>
          <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Hapus semua</div>
        </div>
        {/* Filter Chips */}
        <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Aktif · 9</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Selesai</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua</div>
          </button>
        </ChoiceGroup>
        {/* Ticket Card C-2612/0014 */}
        <Link href="/c-m07" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">C-2612/0014</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">SLP</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <EllipsisIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-semibold">SLP – Ubah flow approval SLP</div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-[#E0E7FF] rounded-full">
              <div className="size-[6px] shrink-0 bg-navy rounded-[50%]" />
              <div className="text-[12px] text-navy font-semibold whitespace-nowrap">Under Development</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">03-12-2026</div>
          </div>
        </Link>
        {/* Ticket Card C-2612/0031 */}
        <Link href="/c-m07" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">C-2612/0031</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Canteen</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <EllipsisIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="text-[15px] leading-[20px] w-full text-ink font-semibold">Tambah menu vegetarian di master Canteen</div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-line-2 rounded-full">
              <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
              <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">Diterima</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12-2026</div>
          </div>
        </Link>
        {/* Pull Hint */}
        <div className="w-full h-fit shrink-0 flex gap-[6px] justify-center items-center">
          <RefreshCwIcon className="size-[12px] shrink-0 text-ink-3" />
          <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Tarik ke bawah untuk refresh</div>
        </div>
      </div>
      <CustomerTabBar active="Tiket" />
    </div>
  );
}
