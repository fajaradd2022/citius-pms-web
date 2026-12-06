import Link from "next/link";
import { ArrowLeftIcon, Building2Icon, ChevronRightIcon, InfoIcon, LockIcon, PlusIcon, ShieldIcon, UserCogIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * SA-M17 · Role & Hak Akses
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node OCr3L), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM17RoleHakAkses() {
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
        <div className="flex-1 h-fit flex flex-col gap-[1px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{"Role & Hak Akses"}</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Super Admin</div>
        </div>
        {/* Header Btn plus */}
        <Link href="/sa-m18" aria-label="Tambah" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <PlusIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Content */}
      <div className="w-full flex-1 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Info */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-start bg-info-tint rounded-[10px]">
          <InfoIcon className="size-[15px] shrink-0 text-info-dark" />
          <div className="text-[12px] leading-[17px] flex-1 text-info-dark font-normal">Tiap role punya hak akses per menu yang bisa diubah. Menu tanpa akses Lihat disembunyikan.</div>
        </div>
        {/* Group TIM CITIUS */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[11px] text-ink-3 font-bold tracking-[0.5px] whitespace-nowrap">TIM CITIUS</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px] overflow-hidden">
            <Link href="/sa-m18" className="w-full h-[60.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-info-tint rounded-[10px]">
                <UserCogIcon className="size-[17px] shrink-0 text-[#1D4ED8]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">L1 – Operation</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">3 user · 22/48 izin</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m18" className="w-full h-[60.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#FFEDD5] rounded-[10px]">
                <UserCogIcon className="size-[17px] shrink-0 text-[#9A3412]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">L2 – Project Supervisor</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">2 user · 31/48 izin</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m18" className="w-full h-[60.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#E0E7FF] rounded-[10px]">
                <UserCogIcon className="size-[17px] shrink-0 text-navy" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">L3 – Developer</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">5 user · 17/48 izin</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m18" className="w-full h-[60.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-line rounded-[10px]">
                <UserCogIcon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">L4 – Management</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">2 user · 12/48 izin</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m18" className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[10px]">
                <ShieldIcon className="size-[17px] shrink-0 text-primary-hover" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Super Admin</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">1 user · 48/48 izin</div>
              </div>
              <LockIcon className="size-[14px] shrink-0 text-ink-3" />
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
          </div>
        </div>
        {/* Group CUSTOMER (DSSP) */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[11px] text-ink-3 font-bold tracking-[0.5px] whitespace-nowrap">CUSTOMER (DSSP)</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px] overflow-hidden">
            <Link href="/sa-m18" className="w-full h-[60.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-[#CCFBF1] rounded-[10px]">
                <Building2Icon className="size-[17px] shrink-0 text-[#115E59]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">PIC DSSP</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">9 user · 14/48 izin</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m18" className="w-full h-[60.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-purple-tint rounded-[10px]">
                <Building2Icon className="size-[17px] shrink-0 text-[#5B21B6]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Approver DSSP</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">2 user · 9/48 izin</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m18" className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center">
              <div className="size-[36px] shrink-0 flex justify-center items-center bg-line-2 rounded-[10px]">
                <Building2Icon className="size-[17px] shrink-0 text-ink-soft" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Auditor DSSP</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">0 user · 8/48 izin</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-line-2 rounded-full">
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Custom</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
          </div>
        </div>
        <div className="w-full flex-1 flex items-start" />
        {/* Button Buat role baru */}
        <Link href="/sa-m18" className="w-full h-[46px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[9px]">
          <PlusIcon className="size-[15px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Buat role baru</div>
        </Link>
      </div>
    </div>
  );
}
