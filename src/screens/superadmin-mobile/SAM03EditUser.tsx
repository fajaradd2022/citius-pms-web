import Link from "next/link";
import { ArrowLeftIcon, ChevronDownIcon, ChevronRightIcon, KeyRoundIcon, PhoneIcon, SmartphoneIcon, UserXIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Switch } from "@/components/ui/controls";

/**
 * SA-M03 · Edit User
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node LqHDO), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM03EditUser() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Edit User</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Budi Santoso</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Field Nama lengkap */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Nama lengkap</div>
            <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
          </div>
          <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <input type="text" defaultValue={"Budi Santoso"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </label>
        </div>
        {/* Field Username */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Username</div>
            <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
          </div>
          <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <input type="text" defaultValue={"budi.s"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </label>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Dipakai untuk login (tanpa email/OTP).</div>
        </div>
        {/* Row */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
          <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Organisasi</div>
            </div>
            <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <div className="text-[14px] text-ink font-normal whitespace-nowrap">PT DSSP</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Peran</div>
            </div>
            <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <div className="text-[14px] text-ink font-normal whitespace-nowrap">Approver DSSP</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
          </div>
        </div>
        {/* Field No. WhatsApp */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">No. WhatsApp</div>
          </div>
          <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <PhoneIcon className="size-[16px] shrink-0 text-ink-3" />
            <input type="text" defaultValue={"0812-xxxx-4521"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </label>
        </div>
        {/* Group KEAMANAN */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">KEAMANAN</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[9px]">
                <KeyRoundIcon className="size-[17px] shrink-0 text-[#A16207]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Reset password</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Password sementara dikirim via WA</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
            <div className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-info-tint rounded-[9px]">
                <SmartphoneIcon className="size-[17px] shrink-0 text-[#1D4ED8]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Sesi aktif · 2 perangkat</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Android · Chrome Windows</div>
              </div>
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">Cabut</div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                <UserXIcon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Nonaktifkan user</div>
              </div>
              <Switch label="Nonaktifkan user" />
            </div>
          </div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
      {/* Sticky Footer */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[88.5px] shrink-0 flex pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px]">
        {/* Button Simpan */}
        <Link href="/sa-m02" className="flex-1 h-[48px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] min-w-0">
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Simpan</div>
        </Link>
      </div>
    </div>
  );
}
