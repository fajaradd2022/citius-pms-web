import Link from "next/link";
import { ArrowLeftIcon, CalendarOffIcon, ChevronRightIcon, LayersIcon, MessageSquareTextIcon, ShieldCheckIcon, UsersIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * SA-M01 · Master Data (submenu)
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node sbbN0), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM01MasterDataSubmenu() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Master Data</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Super Admin</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Group  */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <Link href="/sa-m02" className="w-full h-[75.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-info-tint rounded-[9px]">
                <UsersIcon className="size-[17px] shrink-0 text-[#1D4ED8]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{"User & Peran"}</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">24 user · 7 peran · reset password, cabut sesi</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m17" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-info-tint rounded-[9px]">
                <ShieldCheckIcon className="size-[17px] shrink-0 text-[#1D4ED8]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{"Role & Hak Akses"}</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{"8 role · atur izin per menu & fitur"}</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m04" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-purple-tint rounded-[9px]">
                <LayersIcon className="size-[17px] shrink-0 text-[#6D28D9]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{"Modul & Kata Kunci"}</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">18 modul aktif</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m05" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-success-tint rounded-[9px]">
                <MessageSquareTextIcon className="size-[17px] shrink-0 text-[#15803D]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{"Template WA & Status WAHA"}</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">22 template · WAHA online</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m08" className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[9px]">
                <CalendarOffIcon className="size-[17px] shrink-0 text-[#A16207]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Hari Libur</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Ikut Pengaturan → Jam Kerja</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
