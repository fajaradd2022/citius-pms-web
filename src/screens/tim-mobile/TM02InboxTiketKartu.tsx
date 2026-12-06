import Link from "next/link";
import { EllipsisIcon, EllipsisVerticalIcon, FlameIcon, FunnelIcon, SearchIcon } from "lucide-react";
import { TimTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * T-M02 · Inbox Tiket (kartu)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node qsP5t), 390x777 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM02InboxTiketKartu() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">Inbox Tiket</div>
        </div>
        {/* Header Btn funnel */}
        <button type="button" aria-label="Filter" className="size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative text-left">
          <FunnelIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </button>
        {/* Header Btn more */}
        <Link href="/t-m08" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Field  */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
            <SearchIcon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[14px] text-ink-3 font-normal whitespace-nowrap" />
            <div className="text-[14px] text-ink-3 font-normal whitespace-nowrap">Cari no tiket, judul, pelapor… (pisah ;)</div>
          </div>
        </div>
        {/* Filter Chips */}
        <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Baru · 4</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Butuh Info</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua</div>
          </button>
        </ChoiceGroup>
        {/* Ticket C-2612/0031 */}
        <Link href="/t-m06" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0031</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-purple-tint rounded-full">
              <div className="text-[11px] text-[#5B21B6] font-semibold whitespace-nowrap">Data Master</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Canteen</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <EllipsisIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">Tambah menu vegetarian di master</div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">NEW</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Dewi · PT DSSP · 5 mnt</div>
          </div>
        </Link>
        {/* Ticket C-2612/0030 */}
        <Link href="/t-m06" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0030</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
              <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">SLP</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <EllipsisIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">Tombol approve tidak muncul di HP</div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
              <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">TRIAGE</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
              <FlameIcon className="size-[12px] shrink-0 text-danger-dark" />
              <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Kritis</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Budi · IT · 1 jam</div>
          </div>
        </Link>
        {/* Ticket C-2612/0027 */}
        <Link href="/t-m06" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0027</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
              <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">Pertanyaan</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Medical</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <EllipsisIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">Cara input klaim kacamata di modul Medical</div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
              <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">NEED_INFO</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Budi · PT DSSP · 5 jam</div>
          </div>
        </Link>
        {/* Ticket C-2612/0029 */}
        <Link href="/t-m06" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0029</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
              <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Training</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <EllipsisIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">Error saat export sertifikat Training ke PDF</div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
              <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">TRIAGE</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#FFEDD5] rounded-full">
              <FlameIcon className="size-[12px] shrink-0 text-[#9A3412]" />
              <div className="text-[11px] text-[#9A3412] font-semibold whitespace-nowrap">Tinggi</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Rina · PT DSSP · 1 jam</div>
          </div>
        </Link>
      </div>
      {/* Bulk Hint */}
      <div className="w-full h-fit shrink-0 flex px-[16px] pb-[8px] justify-center items-start">
        <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Tekan lama kartu untuk pilih banyak</div>
      </div>
      <TimTabBar active="Tiket" />
    </div>
  );
}
