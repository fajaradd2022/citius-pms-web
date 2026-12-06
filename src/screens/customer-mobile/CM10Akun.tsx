import Link from "next/link";
import { ArrowLeftIcon, BellIcon, ChartColumnIcon, ChevronRightIcon, LanguagesIcon, LifeBuoyIcon, LogOutIcon, MessageCircleIcon, RocketIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * C-M10 · Akun
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node SmZxE), 390x812 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM10Akun() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Akun</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Profile */}
        <div className="w-full h-fit shrink-0 flex gap-[14px] p-[16px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <div className="size-[52px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
            <div className="text-[20px] text-white font-semibold whitespace-nowrap">BS</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">Budi Santoso</div>
            <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">IT – PT DSSP Power Sumsel</div>
            <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[2px] px-[8px] items-center bg-purple-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-[#5B21B6] rounded-[50%]" />
              <div className="text-[11px] text-[#5B21B6] font-semibold whitespace-nowrap">Approver</div>
            </div>
          </div>
        </div>
        {/* Credit Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[16px] items-start bg-navy rounded-[14px]">
          <div className="text-[12px] text-[#CBD5E1] font-normal whitespace-nowrap">Saldo Kredit Mandays</div>
          <div className="w-fit h-fit shrink-0 flex gap-[8px] items-end">
            <div className="text-[30px] text-white font-bold whitespace-nowrap">28</div>
            <div className="text-[13px] text-[#CBD5E1] font-normal whitespace-nowrap">md tersedia</div>
          </div>
          <div className="w-full h-[6px] shrink-0 flex items-start bg-[#334155] rounded-full">
            <div className="w-[180px] shrink-0 h-[6px] flex items-start bg-primary-soft rounded-full" />
          </div>
          <div className="text-[11px] text-[#CBD5E1] font-normal whitespace-nowrap">Terpakai 12 md dari 40 md · Berlaku s.d. 31 Des 2026</div>
        </div>
        {/* Settings List */}
        <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <Link href="/c-m16" className="w-full h-[46.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <RocketIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-medium">Riwayat Rilis</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </Link>
          <Link href="/c-m17" className="w-full h-[46.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <ChartColumnIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-medium">Laporan Bulanan</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </Link>
          <div className="w-full h-[46.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <LanguagesIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-medium">Bahasa</div>
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Indonesia</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-[46.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <MessageCircleIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-medium">Nomor WhatsApp</div>
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">0812-xxxx-4521</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <Link href="/c-m11" className="w-full h-[46.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <BellIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-medium">Notifikasi</div>
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Aktif</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </Link>
          <div className="w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center">
            <LifeBuoyIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-medium">Bantuan</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
        </div>
        {/* Lang Toggle */}
        <div className="w-full h-fit shrink-0 flex gap-[4px] p-[4px] items-start bg-line-2 rounded-[12px] flex-wrap">
          <div className="flex-1 h-[36px] flex justify-center items-center bg-surface rounded-[9px] min-w-0">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Bahasa Indonesia</div>
          </div>
          <div className="flex-1 h-[36px] flex justify-center items-center rounded-[9px] min-w-0">
            <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">English</div>
          </div>
        </div>
        {/* Button Keluar */}
        <Link href="/c-m01" className="w-full h-[46px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
          <LogOutIcon className="size-[16px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Keluar</div>
        </Link>
        <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Versi 1.0.0 · Citius Project Management</div>
      </div>
    </div>
  );
}
