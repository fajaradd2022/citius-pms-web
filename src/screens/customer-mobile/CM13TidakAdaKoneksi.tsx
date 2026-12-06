import Link from "next/link";
import { EllipsisVerticalIcon, PlusIcon, RefreshCwIcon, WifiOffIcon } from "lucide-react";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * C-M13 · Tidak Ada Koneksi
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node AX3oC), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM13TidakAdaKoneksi() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center relative z-1">
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">Tiket</div>
        </div>
        {/* Header Btn more */}
        <Link href="/c-m00" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Offline Banner */}
      <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[16px] items-center bg-warning-tint relative z-2">
        <WifiOffIcon className="size-[16px] shrink-0 text-warning-dark" />
        <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Anda sedang offline.</div>
      </div>
      {/* Empty Center */}
      <div className="w-full flex-1 flex flex-col gap-[14px] p-[32px] justify-center items-center relative z-3">
        {/* Illustration */}
        <div className="size-[96px] shrink-0 flex justify-center items-center bg-line-2 rounded-full">
          <WifiOffIcon className="size-[40px] shrink-0 text-ink-3" />
        </div>
        <div className="text-[18px] text-ink font-bold whitespace-nowrap">Tidak ada koneksi internet</div>
        <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal text-center">Periksa data seluler atau Wi-Fi Anda. Draft tiket yang sudah tersimpan tidak hilang.</div>
        {/* Button Coba Lagi */}
        <Link href="/c-m02" className="w-[180px] h-[44px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
          <RefreshCwIcon className="size-[16px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Coba Lagi</div>
        </Link>
      </div>
      <CustomerTabBar active="Tiket" />
    </div>
  );
}
