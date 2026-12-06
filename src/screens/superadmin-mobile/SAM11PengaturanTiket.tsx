import Link from "next/link";
import { ArrowLeftIcon, CheckIcon, InfoIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * SA-M11 · Pengaturan – Tiket
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node EG04s), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM11PengaturanTiket() {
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
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Pengaturan</div>
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Tiket</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Info Banner */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center bg-info-tint rounded-[10px]">
          <InfoIcon className="size-[15px] shrink-0 text-info-dark" />
          <div className="text-[12px] leading-[17px] flex-1 text-info-dark font-normal">Kata kunci untuk menebak Jenis permintaan.</div>
        </div>
        {/* Group KATA KUNCI */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">KATA KUNCI</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[74.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Ada error</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[6px] items-start flex-wrap">
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">error</div>
                </button>
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">gagal</div>
                </button>
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">tidak bisa</div>
                </button>
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">+3</div>
                </button>
              </div>
            </div>
            <div className="w-full h-[74.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Minta perubahan</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[6px] items-start flex-wrap">
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">tambah</div>
                </button>
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">ubah</div>
                </button>
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">rubah</div>
                </button>
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">+3</div>
                </button>
              </div>
            </div>
            <div className="w-full h-[74.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Tanya</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[6px] items-start flex-wrap">
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">cara</div>
                </button>
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">bagaimana</div>
                </button>
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">+2</div>
                </button>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Data master</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[6px] items-start flex-wrap">
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">master</div>
                </button>
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">tambah data</div>
                </button>
                <button type="button" className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                  <div className="text-[12px] text-ink font-normal whitespace-nowrap">+2</div>
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Group LAMPIRAN */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">LAMPIRAN</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[93.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Ukuran maks.</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">10</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">MB</div>
                </div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Maks. baris import</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">1.000</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">baris</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
      {/* Sticky Footer */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[88.5px] shrink-0 flex pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px]">
        {/* Button Simpan pengaturan */}
        <Link href="/sa-m06" className="flex-1 h-[48px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] min-w-0">
          <CheckIcon className="size-[16px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Simpan pengaturan</div>
        </Link>
      </div>
    </div>
  );
}
