import Link from "next/link";
import { ArrowLeftIcon, DownloadIcon, PackageIcon, PlusIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * T-M11 · Daftar Release
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node NRTUB), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM11DaftarRelease() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Release</div>
        </div>
        {/* Header Btn plus */}
        <Link href="/t-m12" aria-label="Tambah" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <PlusIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Ready Banner */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center bg-warning-tint rounded-[12px]">
          <PackageIcon className="size-[18px] shrink-0 text-warning-dark" />
          <div className="text-[13px] leading-[20px] flex-1 text-warning-dark font-semibold">4 tiket UAT OK menunggu dimasukkan ke Release</div>
        </div>
        {/* Card */}
        <Link href="/t-m12" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">Baseline v1.2</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
              <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Draft</div>
            </div>
          </div>
          <div className="text-[14px] leading-[19px] w-full text-ink font-semibold">{"Helpdesk IT, Car Request & pengumuman HR"}</div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">12-12-2026 · 3 tiket · 2 md</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px]">
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">Lanjutkan</div>
            </div>
          </div>
        </Link>
        {/* Card */}
        <Link href="/t-m12" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">Baseline v1.1</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Dipublish</div>
            </div>
          </div>
          <div className="text-[14px] leading-[19px] w-full text-ink font-semibold">{"Helpdesk IT, Overtime & Website"}</div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">28-11-2026 · 3 tiket · 8 md</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <label className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <DownloadIcon className="size-[14px] shrink-0 text-ink" />
              <textarea defaultValue={"PDF"} rows={3} className="text-[13px] font-semibold min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
            </label>
          </div>
        </Link>
        {/* Card */}
        <Link href="/t-m12" className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">Baseline v1.0.3</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Dipublish</div>
            </div>
          </div>
          <div className="text-[14px] leading-[19px] w-full text-ink font-semibold">Hotfix approval Leave Permit</div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">14-11-2026 · 1 tiket</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <label className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <DownloadIcon className="size-[14px] shrink-0 text-ink" />
              <textarea defaultValue={"PDF"} rows={3} className="text-[13px] font-semibold min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
            </label>
          </div>
        </Link>
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
