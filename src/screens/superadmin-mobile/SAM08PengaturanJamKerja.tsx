import Link from "next/link";
import { ArrowLeftIcon, CheckIcon, Clock3Icon, CoffeeIcon, InfoIcon, PlusIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Switch } from "@/components/ui/controls";

/**
 * SA-M08 · Pengaturan – Jam Kerja
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node X7aD0), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM08PengaturanJamKerja() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Jam Kerja</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Info Banner */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center bg-info-tint rounded-[10px]">
          <InfoIcon className="size-[15px] shrink-0 text-info-dark" />
          <div className="text-[12px] leading-[17px] flex-1 text-info-dark font-normal">Dipakai untuk menghitung semua SLA.</div>
        </div>
        {/* Group HARI KERJA */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">HARI KERJA</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[100.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Senin – Jumat</div>
                </div>
                <Switch defaultChecked label="Senin – Jumat" />
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
                <label className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                  <input type="text" defaultValue={"08:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <label className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                  <input type="text" defaultValue={"17:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
              </div>
            </div>
            <div className="w-full h-[48.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Sabtu</div>
                </div>
                <Switch label="Sabtu" />
              </div>
            </div>
            <div className="w-full h-[48.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Minggu</div>
                </div>
                <Switch label="Minggu" />
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Istirahat</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <CoffeeIcon className="size-[15px] shrink-0 text-ink-3" />
                  <input type="text" defaultValue={"12:00 – 13:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
              </div>
            </div>
          </div>
        </div>
        {/* Group HARI LIBUR */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">HARI LIBUR</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[59.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">25-12-2026</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Hari Raya Natal</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">Nasional</div>
                </div>
              </div>
            </div>
            <div className="w-full h-[59.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">26-12-2026</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Cuti bersama</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Cuti bersama</div>
                </div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">01-01-2027</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Tahun Baru</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">Nasional</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                  <PlusIcon className="size-[14px] shrink-0 text-ink" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Tambah libur</div>
                </button>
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
