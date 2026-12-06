import Link from "next/link";
import { ArrowLeftIcon, CalendarIcon, ChevronDownIcon, Columns3Icon, EllipsisIcon, FlameIcon, LockIcon, SendIcon, TicketIcon, UsersIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Checkbox } from "@/components/ui/controls";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-M05 · Detail Kartu
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node GkBXm), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM05DetailKartu() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Detail Kartu</div>
        </div>
        {/* Header Btn ellipsis */}
        <Link href="/t-m04" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Scroll */}
      <div className="w-full flex-1 flex flex-col gap-[14px] pt-[8px] px-[16px] pb-[16px] items-start overflow-hidden">
        {/* Labels */}
        <div className="w-fit h-fit shrink-0 flex gap-[6px] items-start">
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
            <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
            <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">SLP</div>
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#FFEDD5] rounded-full">
            <FlameIcon className="size-[12px] shrink-0 text-[#9A3412]" />
            <div className="text-[11px] text-[#9A3412] font-semibold whitespace-nowrap">Tinggi</div>
          </div>
        </div>
        <div className="text-[20px] leading-[30px] w-full text-ink font-bold">Ubah flow approval SLP</div>
        {/* Props */}
        <div className="w-full h-fit shrink-0 flex flex-col items-start">
          <div className="w-full h-[43.5px] shrink-0 flex gap-[10px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <Columns3Icon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[13px] w-[100px] shrink-0 text-ink-2 font-normal">Kolom</div>
            <div className="flex-1 h-fit flex gap-[6px] items-center min-w-0">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-info-tint rounded-[8px]">
                <div className="size-[8px] shrink-0 bg-[#2563EB] rounded-[50%]" />
                <div className="text-[12px] text-navy font-semibold whitespace-nowrap">In Progress</div>
                <ChevronDownIcon className="size-[12px] shrink-0 text-navy" />
              </div>
            </div>
          </div>
          <div className="w-full h-[44.5px] shrink-0 flex gap-[10px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <UsersIcon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[13px] w-[100px] shrink-0 text-ink-2 font-normal">Dikerjakan</div>
            <div className="flex-1 h-fit flex gap-[6px] items-center min-w-0">
              <div className="size-[24px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                <div className="text-[9px] text-white font-semibold whitespace-nowrap">DM</div>
              </div>
              <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                <div className="text-[9px] text-white font-semibold whitespace-nowrap">FJ</div>
              </div>
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Dimas, Fajar</div>
            </div>
          </div>
          <div className="w-full h-[37.5px] shrink-0 flex gap-[10px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[13px] w-[100px] shrink-0 text-ink-2 font-normal">Tenggat</div>
            <div className="flex-1 h-fit flex gap-[6px] items-center min-w-0">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">05 Des 2026</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Hari ini</div>
              </div>
            </div>
          </div>
          <div className="w-full h-[36.5px] shrink-0 flex gap-[10px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <TicketIcon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[13px] w-[100px] shrink-0 text-ink-2 font-normal">Tiket</div>
            <div className="flex-1 h-fit flex gap-[6px] items-center min-w-0">
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">C-2612/0014 · MoU 2 md</div>
            </div>
          </div>
        </div>
        {/* Checklist */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex justify-between items-start">
            <div className="text-[14px] text-ink font-bold whitespace-nowrap">Checklist</div>
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">2/4</div>
          </div>
          <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
            <div className="w-[160px] shrink-0 h-[6px] flex items-start bg-info rounded-full" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
            <Checkbox defaultChecked size={20} radius={6} label="Checklist" />
            <div className="text-[13px] flex-1 text-ink-3 font-normal">Analisa flow approval saat ini</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
            <Checkbox defaultChecked size={20} radius={6} label="Analisa flow approval saat ini" />
            <div className="text-[13px] flex-1 text-ink-3 font-normal">Ubah tabel approval_level</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
            <Checkbox size={20} radius={6} label="Ubah tabel approval_level" />
            <div className="text-[13px] flex-1 text-ink font-normal">Update UI form SLP</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
            <Checkbox size={20} radius={6} label="Update UI form SLP" />
            <div className="text-[13px] flex-1 text-ink font-normal">Uji di server UAT</div>
          </div>
        </div>
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">Komentar internal</div>
        {/* Message Fajar */}
        <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
          <div className="size-[34px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
            <div className="text-[13px] text-white font-semibold whitespace-nowrap">FJ</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[13px] text-ink font-bold whitespace-nowrap">Fajar</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Developer</div>
              </div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">10:15</div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-[#FFFBEB] outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[4px_12px_12px_12px]">
              <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Migrasi tabel sudah di branch feature/slp-approval. Tinggal UI.</div>
            </div>
          </div>
        </div>
      </div>
      {/* Reply Bar */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[78.5px] shrink-0 flex gap-[8px] pt-[10px] px-[12px] pb-[24px] items-center bg-surface border-t border-line -mt-[0.5px]">
        {/* Reply Input */}
        <div className="flex-1 h-[44px] flex gap-[8px] px-[14px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full min-w-0">
          <LockIcon className="size-[14px] shrink-0 text-ink-3" />
          <div className="text-[13px] text-ink-3 font-normal whitespace-nowrap">Komentar internal (tidak terlihat customer)</div>
        </div>
        {/* Icon Button send */}
        <ToastButton message={"Pesan terkirim"} aria-label="Kirim" className="size-[44px] shrink-0 flex justify-center items-center bg-primary rounded-full text-left">
          <SendIcon className="size-[18px] shrink-0 text-white" />
        </ToastButton>
      </div>
    </div>
  );
}
