import Link from "next/link";
import { ArrowLeftIcon, CheckCheckIcon, CircleAlertIcon, ClipboardCheckIcon, CoinsIcon, MessageSquareIcon, RocketIcon, SignatureIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * C-M11 · Notifikasi In-App
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node JjkOB), 390x804 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM11NotifikasiInApp() {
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
        <Link href="/c-m07" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-[#FFF7F7] outline outline-[#FECACA] outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-purple-tint rounded-[10px]">
            <SignatureIcon className="size-[18px] shrink-0 text-[#5B21B6]" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">MoU menunggu persetujuan</div>
              <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">MOU-2612-0007 (6 md) siap Anda setujui.</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">5 mnt</div>
          </div>
        </Link>
        {/* Notif Siap dicek (UAT) */}
        <Link href="/c-m07" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-[#FFF7F7] outline outline-[#FECACA] outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[10px]">
            <ClipboardCheckIcon className="size-[18px] shrink-0 text-warning-dark" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">Siap dicek (UAT)</div>
              <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">C-2612/0011 HR – Export data karyawan siap Anda cek.</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">1 jam</div>
          </div>
        </Link>
        {/* Notif Balasan baru dari Tim Citius */}
        <Link href="/c-m07" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-[#FFF7F7] outline outline-[#FECACA] outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-info-tint rounded-[10px]">
            <MessageSquareIcon className="size-[18px] shrink-0 text-info-dark" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">Balasan baru dari Tim Citius</div>
              <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">C-2612/0014: "Sudah kami teruskan ke developer…"</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">2 jam</div>
          </div>
        </Link>
        {/* Notif Rilis Baseline v1.2 dipublikasikan */}
        <Link href="/c-m07" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-success-tint rounded-[10px]">
            <RocketIcon className="size-[18px] shrink-0 text-success-dark" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">Rilis Baseline v1.2 dipublikasikan</div>
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">3 tiket sudah live di produksi.</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Kemarin</div>
          </div>
        </Link>
        {/* Notif Butuh info Anda */}
        <Link href="/c-m07" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#FFEDD5] rounded-[10px]">
            <CircleAlertIcon className="size-[18px] shrink-0 text-[#9A3412]" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">Butuh info Anda</div>
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">C-2612/0009: mohon lampirkan screenshot error.</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">2 hari</div>
          </div>
        </Link>
        {/* Notif Kredit ditambahkan */}
        <Link href="/c-m07" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#E0E7FF] rounded-[10px]">
            <CoinsIcon className="size-[18px] shrink-0 text-navy" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] flex-1 text-ink font-bold">Kredit ditambahkan</div>
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">Top-up 20 mandays · berlaku s.d. 31 Des 2026.</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">3 hari</div>
          </div>
        </Link>
      </div>
    </div>
  );
}
