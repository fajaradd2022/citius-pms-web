import Link from "next/link";
import { ArrowLeftIcon, ChevronRightIcon, Clock3Icon, CodeXmlIcon, FilePenLineIcon, GlobeIcon, MessageCircleIcon, SparklesIcon, TicketIcon, TimerIcon, WalletIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * SA-M06 · Pengaturan (daftar tab)
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node phPP1), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM06PengaturanDaftarTab() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Pengaturan</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Hanya Super Admin</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Group  */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <Link href="/sa-m07" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                <TimerIcon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">SLA</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Respon, klasifikasi, MoU, UAT</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m08" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                <Clock3Icon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Jam Kerja</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Sen–Jum 08.00–17.00 · hari libur</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m09" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                <FilePenLineIcon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">MoU</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Batas TTD PIC 5 md</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m10" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                <WalletIcon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Kredit</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">40 md / bulan · sisa dibawa</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m11" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                <TicketIcon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Tiket</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{"Kata kunci & lampiran"}</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m12" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                <MessageCircleIcon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">WhatsApp</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Grup support, jam reminder</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m13" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                <GlobeIcon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Umum</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Bahasa, APK, sesi login</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m14" className="w-full h-[59.5px] shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                <SparklesIcon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">AI (opsional)</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Nonaktif</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
            <Link href="/sa-m15" className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                <CodeXmlIcon className="size-[17px] shrink-0 text-ink" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold whitespace-nowrap">API</div>
                <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">2 API key aktif · webhook</div>
              </div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
          </div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
