import Link from "next/link";
import { CircleCheckIcon, CircleDotIcon, PlusIcon } from "lucide-react";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * C-M05 · Tiket Berhasil Dibuat
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node GSWSs), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM05TiketBerhasilDibuat() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* Success Body */}
      <div className="w-full flex-1 flex flex-col gap-[20px] pt-[40px] px-[24px] pb-[24px] justify-center items-center">
        {/* Success Icon */}
        <div className="size-[88px] shrink-0 flex justify-center items-center bg-success-tint rounded-full">
          <CircleCheckIcon className="size-[44px] shrink-0 text-success" />
        </div>
        <div className="text-[24px] text-ink font-bold whitespace-nowrap">Tiket berhasil dibuat</div>
        {/* Ticket No */}
        <div className="w-fit h-fit shrink-0 flex py-[8px] px-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-full">
          <div className="text-[16px] text-primary font-bold whitespace-nowrap">C-2612/0014</div>
        </div>
        <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal text-center">Tim kami merespon maks. 1 jam kerja. Kabar terbaru akan dikirim via WhatsApp beserta link ke tiket ini.</div>
        {/* Next Steps */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
            <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Diterima</div>
          </div>
          <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
            <CircleDotIcon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Sedang Ditinjau</div>
          </div>
          <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
            <CircleDotIcon className="size-[16px] shrink-0 text-ink-3" />
            <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Penawaran (MoU) jika perubahan</div>
          </div>
        </div>
        <div className="w-full flex-1 flex items-start" />
        {/* Button Lihat Tiket */}
        <Link href="/c-m07" className="w-full h-[52px] shrink-0 flex gap-[8px] py-[14px] px-[24px] justify-center items-center bg-primary rounded-[10px]">
          <div className="text-[16px] text-white font-semibold whitespace-nowrap">Lihat Tiket</div>
        </Link>
        {/* Button Buat Tiket Lain */}
        <Link href="/c-m03" className="w-full h-[48px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
          <PlusIcon className="size-[16px] shrink-0 text-ink" />
          <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Buat Tiket Lain</div>
        </Link>
      </div>
    </div>
  );
}
