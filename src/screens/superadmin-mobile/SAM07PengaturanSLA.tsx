import Link from "next/link";
import { ArrowLeftIcon, CheckIcon, ChevronDownIcon, InfoIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * SA-M07 · Pengaturan – SLA
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node UIzq7), 390x1155 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM07PengaturanSLA() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">SLA</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Info Banner */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center bg-info-tint rounded-[10px]">
          <InfoIcon className="size-[15px] shrink-0 text-info-dark" />
          <div className="text-[12px] leading-[17px] flex-1 text-info-dark font-normal">Berlaku untuk tahap yang dimulai setelah disimpan.</div>
        </div>
        {/* Group TAHAP TIKET */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TAHAP TIKET</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[111.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Respon awal</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Reminder 45 mnt ke L1</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="w-[110px] shrink-0 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"1"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-normal whitespace-nowrap">jam kerja</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <ChevronDownIcon className="size-[15px] shrink-0 text-ink-3" />
                </div>
              </div>
            </div>
            <div className="w-full h-[93.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Klasifikasi</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="w-[110px] shrink-0 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"1"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-normal whitespace-nowrap">hari kerja</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <ChevronDownIcon className="size-[15px] shrink-0 text-ink-3" />
                </div>
              </div>
            </div>
            <div className="w-full h-[93.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Penyusunan MoU</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="w-[110px] shrink-0 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"3"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-normal whitespace-nowrap">hari kerja</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <ChevronDownIcon className="size-[15px] shrink-0 text-ink-3" />
                </div>
              </div>
            </div>
            <div className="w-full h-[111.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batas tanda tangan MoU</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Lewat → tiket ditutup</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="w-[110px] shrink-0 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"5"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-normal whitespace-nowrap">hari kerja</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <ChevronDownIcon className="size-[15px] shrink-0 text-ink-3" />
                </div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batas UAT</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Lewat → dianggap OK</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="w-[110px] shrink-0 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"5"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-normal whitespace-nowrap">hari kerja</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <ChevronDownIcon className="size-[15px] shrink-0 text-ink-3" />
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Group PERBAIKAN BUG */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">PERBAIKAN BUG</div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[93.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Kritis</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="w-[110px] shrink-0 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"4"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-normal whitespace-nowrap">jam kerja</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <ChevronDownIcon className="size-[15px] shrink-0 text-ink-3" />
                </div>
              </div>
            </div>
            <div className="w-full h-[93.5px] shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Tinggi</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="w-[110px] shrink-0 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"2"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-normal whitespace-nowrap">hari kerja</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <ChevronDownIcon className="size-[15px] shrink-0 text-ink-3" />
                </div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Normal</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">Wajib diisi sebelum go-live</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                <label className="w-[110px] shrink-0 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"—"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <div className="flex-1 h-[44px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] min-w-0">
                  <div className="text-[14px] text-ink font-normal whitespace-nowrap">hari kerja</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <ChevronDownIcon className="size-[15px] shrink-0 text-ink-3" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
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
