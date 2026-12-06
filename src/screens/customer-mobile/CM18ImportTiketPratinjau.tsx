import Link from "next/link";
import { ArrowLeftIcon, CircleXIcon, FileSpreadsheetIcon, PencilIcon, Trash2Icon, TriangleAlertIcon, UploadIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Checkbox, ChoiceGroup } from "@/components/ui/controls";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";

/**
 * C-M18 · Import Tiket – Pratinjau
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node T2RFWq), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM18ImportTiketPratinjau() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Import Tiket</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Dari menu Tiket · langkah 3/4 · pratinjau</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* File Card */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="size-[36px] shrink-0 flex justify-center items-center bg-success-tint rounded-[9px]">
            <FileSpreadsheetIcon className="size-[18px] shrink-0 text-[#15803D]" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">template-import-tiket.xlsx</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">120 baris · 86 KB</div>
          </div>
          <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ganti</div>
          </button>
        </div>
        {/* Summary */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
          <div className="flex-1 h-fit flex flex-col gap-[2px] py-[10px] px-[12px] items-start bg-success-tint rounded-[10px] min-w-0">
            <div className="text-[20px] text-success-dark font-bold whitespace-nowrap">112</div>
            <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Valid</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[2px] py-[10px] px-[12px] items-start bg-warning-tint rounded-[10px] min-w-0">
            <div className="text-[20px] text-warning-dark font-bold whitespace-nowrap">3</div>
            <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Peringatan</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[2px] py-[10px] px-[12px] items-start bg-primary-tint rounded-[10px] min-w-0">
            <div className="text-[20px] text-danger-dark font-bold whitespace-nowrap">5</div>
            <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Error</div>
          </div>
        </div>
        {/* Filter Chips */}
        <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Error · 5</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Peringatan · 3</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua</div>
          </button>
        </ChoiceGroup>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline-[1.5px] outline-[#FCA5A5] outline-offset-[-0.75px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">Baris 5</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
              <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Error</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <button type="button" aria-label="Ubah" className="size-[30px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px] text-left">
              <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
            </button>
            <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[30px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[8px] text-left">
              <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
            </DialogTrigger>
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">Tambah menu sarapan</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Dewi Lestari · Kantin</div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-start">
            <CircleXIcon className="size-[13px] shrink-0 text-primary" />
            <div className="text-[12px] leading-[17px] flex-1 text-danger-dark font-normal">Modul "Kantin" tidak ada. Maksud Anda "Canteen"?</div>
          </div>
        </div>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline-[1.5px] outline-[#FCA5A5] outline-offset-[-0.75px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">Baris 6</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
              <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Error</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <button type="button" aria-label="Ubah" className="size-[30px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px] text-left">
              <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
            </button>
            <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[30px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[8px] text-left">
              <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
            </DialogTrigger>
          </div>
          <div className="text-[14px] leading-[21px] w-full text-primary font-semibold">(kosong)</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Budi Santoso · Leave Permit</div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-start">
            <CircleXIcon className="size-[13px] shrink-0 text-primary" />
            <div className="text-[12px] leading-[17px] flex-1 text-danger-dark font-normal">Judul Tiket wajib diisi</div>
          </div>
        </div>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">Baris 4</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
              <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Peringatan</div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <button type="button" aria-label="Ubah" className="size-[30px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px] text-left">
              <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
            </button>
            <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[30px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[8px] text-left">
              <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
            </DialogTrigger>
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">Cara approve lembur susulan</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">pak joko (HRGA) · Overtime</div>
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-start">
            <TriangleAlertIcon className="size-[13px] shrink-0 text-warning-dark" />
            <div className="text-[12px] leading-[17px] flex-1 text-warning-dark font-normal">Pelapor tidak cocok dengan user → disimpan sebagai pelapor eksternal</div>
          </div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
      {/* Sticky Footer */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[114.5px] shrink-0 flex flex-col gap-[8px] pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px]">
        {/* WA Opt */}
        <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
          <Checkbox defaultChecked size={18} label="Pelapor tidak cocok dengan user → disimpan sebagai pelapor eksternal" />
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Kirim 1 ringkasan ke grup WA</div>
        </div>
        {/* Button Import 115 baris valid */}
        <Link href="/c-m06" className="w-full h-[48px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
          <UploadIcon className="size-[16px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Import 115 baris valid</div>
        </Link>
      </div>
    </div>
  );
}
