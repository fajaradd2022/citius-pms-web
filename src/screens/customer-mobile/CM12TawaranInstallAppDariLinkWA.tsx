import Link from "next/link";
import { CheckIcon, DownloadIcon, TicketIcon } from "lucide-react";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * C-M12 · Tawaran Install App (dari link WA)
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node vI1YT), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM12TawaranInstallAppDariLinkWA() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* Backdrop Content */}
      <div className="w-full flex-1 flex flex-col gap-[12px] p-[20px] items-start bg-canvas relative z-1">
        <div className="w-full h-[56px] shrink-0 flex items-start bg-line-2 rounded-[12px]" />
        <div className="w-full h-[90px] shrink-0 flex items-start bg-line-2 rounded-[12px]" />
        <div className="w-full h-[90px] shrink-0 flex items-start bg-line-2 rounded-[12px]" />
      </div>
      {/* Overlay */}
      <div className="w-full h-[844px] absolute left-0 top-0 flex flex-col justify-end items-start bg-ink/60 z-2">
        {/* Bottom Sheet */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] pt-[12px] px-[20px] pb-[32px] items-center bg-surface rounded-[20px_20px_0px_0px]">
          <div className="w-[40px] h-[4px] shrink-0 flex items-start bg-line rounded-full" />
          <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
            <div className="size-[34px] shrink-0 flex justify-center items-center bg-primary rounded-[9px]">
              <TicketIcon className="size-[18px] shrink-0 text-white" />
            </div>
            <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
              <div className="text-[15px] text-ink font-bold whitespace-nowrap">Citius PMS</div>
            </div>
          </div>
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Buka lebih cepat di aplikasi</div>
          <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal text-center">{"Anda membuka link dari WhatsApp. Pasang aplikasi Citius PMS (Android) untuk notifikasi & akses 1 sentuhan."}</div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-canvas rounded-[12px]">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <CheckIcon className="size-[14px] shrink-0 text-success" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Langsung ke tiket dari link WA</div>
            </div>
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <CheckIcon className="size-[14px] shrink-0 text-success" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Tetap login, tanpa ketik password</div>
            </div>
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <CheckIcon className="size-[14px] shrink-0 text-success" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Ukuran kecil (± 8 MB)</div>
            </div>
          </div>
          <Link href="/c-m01" className="w-full h-[48px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
            <DownloadIcon className="size-[16px] shrink-0 text-white" />
            <div className="text-[14px] text-white font-semibold whitespace-nowrap">Install Aplikasi</div>
          </Link>
          <Link href="/c-m01" className="w-full h-[44px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Lanjut di Browser</div>
          </Link>
          <div className="text-[13px] text-primary font-semibold whitespace-nowrap">Sudah install? Buka di aplikasi</div>
        </div>
      </div>
    </div>
  );
}
