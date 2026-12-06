import Link from "next/link";
import { ArrowLeftIcon, ChevronDownIcon, EllipsisIcon, ImageIcon, InfoIcon, MessageCircleIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChoiceGroup } from "@/components/ui/controls";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";

/**
 * T-M06 · Detail Tiket – Triage
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node l7Hkr), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM06DetailTiketTriage() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">C-2612/0030</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Masuk 1 jam lalu · via aplikasi</div>
        </div>
        {/* Header Btn ellipsis */}
        <DialogTrigger dialog="ticket-actions" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </DialogTrigger>
      </div>
      {/* Scroll */}
      <div className="w-full flex-1 flex flex-col gap-[14px] pt-[8px] px-[16px] pb-[16px] items-start overflow-hidden">
        {/* Badges */}
        <div className="w-fit h-fit shrink-0 flex gap-[6px] items-start">
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-info-tint rounded-full">
            <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
            <div className="text-[12px] text-info-dark font-semibold whitespace-nowrap">TRIAGE</div>
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-primary-tint rounded-full">
            <div className="text-[12px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
          </div>
        </div>
        <div className="text-[20px] leading-[30px] w-full text-ink font-bold">SLP – Tombol approve tidak muncul di HP</div>
        {/* Reporter */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
            <div className="text-[14px] text-white font-semibold whitespace-nowrap">BS</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Budi Santoso · IT</div>
            <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">PT DSSP Power Sumsel · Approver</div>
          </div>
          <button type="button" aria-label="Diskusi" className="size-[36px] shrink-0 flex justify-center items-center rounded-full text-left">
            <MessageCircleIcon className="size-[18px] shrink-0 text-ink-2" />
          </button>
        </div>
        {/* Desc */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Masalah</div>
          <div className="text-[13px] leading-[20px] w-full text-ink font-normal">Di HP Android, tombol Approve pada form SLP tidak muncul setelah update minggu lalu. Di laptop normal.</div>
          <div className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
            <div className="size-[64px] shrink-0 flex justify-center items-center bg-line-2 rounded-[8px]">
              <ImageIcon className="size-[20px] shrink-0 text-ink-3" />
            </div>
            <div className="size-[64px] shrink-0 flex justify-center items-center bg-line-2 rounded-[8px]">
              <ImageIcon className="size-[20px] shrink-0 text-ink-3" />
            </div>
          </div>
        </div>
        {/* Triage Form */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="text-[14px] text-ink font-bold whitespace-nowrap">Triage</div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Jenis</div>
            <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[6px] items-start">
              <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Bug</div>
              </button>
              <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">CR</div>
              </button>
              <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Pertanyaan</div>
              </button>
              <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Data Master</div>
              </button>
            </ChoiceGroup>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Prioritas</div>
            <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[6px] items-start">
              <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Kritis</div>
              </button>
              <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Tinggi</div>
              </button>
              <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Normal</div>
              </button>
            </ChoiceGroup>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">PIC</div>
            </div>
            <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <div className="text-[14px] text-ink font-normal whitespace-nowrap">Dimas (Developer)</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
          </div>
        </div>
      </div>
      {/* Action Bar */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[86.5px] shrink-0 flex gap-[8px] pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px] flex-wrap">
        {/* Button Butuh Info */}
        <DialogTrigger dialog="butuh-info" className="flex-1 h-[46px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
          <InfoIcon className="size-[16px] shrink-0 text-ink" />
          <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Butuh Info</div>
        </DialogTrigger>
        {/* Button Terima & Buat Kartu */}
        <Link href="/t-m03" className="flex-1 h-[46px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] min-w-0">
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">{"Terima & Buat Kartu"}</div>
        </Link>
      </div>
    </div>
  );
}
