import Link from "next/link";
import { AlarmClockIcon, ArrowLeftIcon, CheckCheckIcon, CircleXIcon, FileCheckIcon, MessageSquareIcon, UserPlusIcon, WalletIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * T-M16 · Notifikasi (Tim)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node T1kxI), 390x804 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM16NotifikasiTim() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Notifikasi</div>
        </div>
        {/* Header Btn check-check */}
        <button type="button" aria-label="Tandai semua dibaca" className="size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative text-left">
          <CheckCheckIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </button>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Filter Chips */}
        <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Belum dibaca · 3</div>
          </button>
        </ChoiceGroup>
        {/* Notif MoU menunggu persetujuan */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-[#FFF7F7] outline outline-[#FECACA] outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-purple-tint rounded-[10px]">
            <UserPlusIcon className="size-[18px] shrink-0 text-[#5B21B6]" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">Kartu baru ditugaskan ke Anda</div>
              <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">C-2612/0029 Training – error export sertifikat PDF · Board.</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">5 mnt</div>
          </div>
        </Link>
        {/* Notif Siap dicek (UAT) */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-[#FFF7F7] outline outline-[#FECACA] outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[10px]">
            <AlarmClockIcon className="size-[18px] shrink-0 text-warning-dark" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">SLA respon hampir lewat</div>
              <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">C-2612/0031 Canteen – sisa 15 menit untuk respon awal.</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">20 mnt</div>
          </div>
        </Link>
        {/* Notif Balasan baru dari Tim Citius */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-[#FFF7F7] outline outline-[#FECACA] outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-info-tint rounded-[10px]">
            <FileCheckIcon className="size-[18px] shrink-0 text-info-dark" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">MoU disetujui customer</div>
              <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">MOU-2612-0002 (4 md) ditandatangani Budi S.</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">1 jam</div>
          </div>
        </Link>
        {/* Notif Rilis Baseline v1.2 dipublikasikan */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-success-tint rounded-[10px]">
            <CircleXIcon className="size-[18px] shrink-0 text-success-dark" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">UAT: Belum sesuai</div>
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">C-2612/0011 dikembalikan dengan catatan customer.</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">3 jam</div>
          </div>
        </Link>
        {/* Notif Butuh info Anda */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#FFEDD5] rounded-[10px]">
            <MessageSquareIcon className="size-[18px] shrink-0 text-[#9A3412]" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">Komentar baru pada kartu</div>
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">Reza: "Sudah saya cek di staging, aman."</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Kemarin</div>
          </div>
        </Link>
        {/* Notif Kredit ditambahkan */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#E0E7FF] rounded-[10px]">
            <WalletIcon className="size-[18px] shrink-0 text-navy" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">Saldo kredit menipis</div>
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">Tersisa 6 md (15%) · periode Des 2026.</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">2 hari</div>
          </div>
        </Link>
      </div>
    </div>
  );
}
