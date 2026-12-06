import { ArrowLeftIcon, PlusIcon, SearchIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * SA-M04 · Modul & Kata Kunci
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node kAzV5), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM04ModulKataKunci() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{"Modul & Kata Kunci"}</div>
        </div>
        {/* Header Btn plus */}
        <button type="button" aria-label="Tambah" className="size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative text-left">
          <PlusIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </button>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Search */}
        <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
          <SearchIcon className="size-[16px] shrink-0 text-ink-3" />
          <input type="text" placeholder={"Cari modul…"} aria-label={"Cari modul…"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
        </label>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[14px] text-ink font-bold whitespace-nowrap">Overtime</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
            </div>
          </div>
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Kata kunci: lembur, jam lembur, OT</div>
          <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">4 tiket bulan ini</div>
        </div>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[14px] text-ink font-bold whitespace-nowrap">SLP</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
            </div>
          </div>
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Kata kunci: slp, approval slp</div>
          <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">3 tiket bulan ini</div>
        </div>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[14px] text-ink font-bold whitespace-nowrap">Car Request</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
            </div>
          </div>
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Kata kunci: mobil, driver, kendaraan</div>
          <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">3 tiket bulan ini</div>
        </div>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[14px] text-ink font-bold whitespace-nowrap">Medical</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
            </div>
          </div>
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Kata kunci: klaim, kacamata, rawat</div>
          <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">2 tiket bulan ini</div>
        </div>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[14px] text-ink font-bold whitespace-nowrap">Canteen</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
            </div>
          </div>
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Kata kunci: menu, makan, kantin</div>
          <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">1 tiket bulan ini</div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
