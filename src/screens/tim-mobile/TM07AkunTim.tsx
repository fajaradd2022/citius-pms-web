import Link from "next/link";
import { ArrowLeftIcon, ChevronRightIcon, KeyRoundIcon, LanguagesIcon, LogOutIcon, MessageCircleIcon, SendIcon, SmartphoneIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Switch } from "@/components/ui/controls";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-M07 · Akun Tim
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node FW07A), 390x775 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM07AkunTim() {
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
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">Akun</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Profile */}
        <div className="w-full h-fit shrink-0 flex gap-[14px] p-[16px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <div className="size-[52px] shrink-0 flex justify-center items-center bg-purple rounded-full">
            <div className="text-[20px] text-white font-semibold whitespace-nowrap">DM</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">Dimas Mahendra</div>
            <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">dimas@citius.co.id</div>
            <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
              <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">Developer</div>
            </div>
          </div>
        </div>
        {/* Workload */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
          <div className="flex-1 h-fit flex flex-col gap-[2px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0">
            <div className="text-[18px] text-ink font-bold whitespace-nowrap">5</div>
            <div className="text-[11px] leading-[17px] w-full text-ink-2 font-normal">Kartu aktif</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[2px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0">
            <div className="text-[18px] text-ink font-bold whitespace-nowrap">12</div>
            <div className="text-[11px] leading-[17px] w-full text-ink-2 font-normal">Selesai bulan ini</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[2px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0">
            <div className="text-[18px] text-ink font-bold whitespace-nowrap">92%</div>
            <div className="text-[11px] leading-[17px] w-full text-ink-2 font-normal">Tepat waktu</div>
          </div>
        </div>
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">Notifikasi WhatsApp</div>
        {/* Notif List */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <div className="w-full h-[52.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <div className="text-[14px] flex-1 text-ink font-normal">Kartu baru ditugaskan ke saya</div>
            <Switch defaultChecked label="Kartu baru ditugaskan ke saya" />
          </div>
          <div className="w-full h-[52.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <div className="text-[14px] flex-1 text-ink font-normal">Komentar pada kartu saya</div>
            <Switch defaultChecked label="Komentar pada kartu saya" />
          </div>
          <div className="w-full h-[52.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <div className="text-[14px] flex-1 text-ink font-normal">Pengingat tenggat (H-1)</div>
            <Switch defaultChecked label="Pengingat tenggat (H-1)" />
          </div>
          {/* PRD §9.5 / §11.6: notifikasi eskalasi SLA sesuai layer */}
          <div className="w-full h-[52.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <div className="text-[14px] flex-1 text-ink font-normal">Eskalasi SLA (sesuai layer)</div>
            <Switch defaultChecked label="Eskalasi SLA (sesuai layer)" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center">
            <div className="text-[14px] flex-1 text-ink font-normal">Ringkasan harian 08.00</div>
            <Switch label="Ringkasan harian 08.00" />
          </div>
        </Link>
        {/* Settings List */}
        <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <div className="w-full h-[46.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <MessageCircleIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-normal">Nomor WhatsApp</div>
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">0813-xxxx-7781</div>
            <ToastButton message={"Pesan tes WhatsApp dikirim"} description={"Cek WhatsApp Anda dalam 1 menit."} className="flex shrink-0 items-center gap-[4px] rounded-full px-[8px] py-[3px] text-[11px] font-semibold text-ink outline outline-offset-[-0.5px] outline-line">
              <SendIcon className="size-[11px] shrink-0" />
              Kirim tes
            </ToastButton>
          </div>
          <div className="w-full h-[46.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <SmartphoneIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-normal">Sesi aktif</div>
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">2 perangkat</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-[46.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
            <LanguagesIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-normal">Bahasa</div>
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Indonesia</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center">
            <KeyRoundIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-normal">Ubah Password</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
        </div>
        {/* Button Keluar */}
        <Link href="/c-m01" className="w-full h-[46px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
          <LogOutIcon className="size-[16px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Keluar</div>
        </Link>
      </div>
    </div>
  );
}
