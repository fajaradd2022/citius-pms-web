import Link from "next/link";
import { ArrowLeftIcon, CheckIcon, ChevronDownIcon, CircleCheckIcon, FileCheckIcon, PaperclipIcon, PencilIcon, TicketIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-M04 · Buat Tiket – Kartu Ringkasan
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node naqn9), 390x791 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM04BuatTiketKartuRingkasan() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Buat Tiket</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Langkah 4 dari 4 · Konfirmasi</div>
        </div>
        {/* Draft */}
        <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
          <CircleCheckIcon className="size-[12px] shrink-0 text-success" />
          <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Draft tersimpan</div>
        </div>
      </div>
      {/* Chat */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[8px] px-[16px] pb-[16px] items-start">
        {/* User Msg */}
        <div className="w-full h-fit shrink-0 flex justify-end items-start">
          <div className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start bg-primary rounded-[14px_4px_14px_14px]">
            <div className="text-[14px] leading-[21px] text-white font-normal whitespace-nowrap">Lewati</div>
          </div>
        </div>
        {/* Bot Msg */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
          <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary rounded-[8px]">
            <TicketIcon className="size-[15px] shrink-0 text-white" />
          </div>
          <div className="w-fit shrink-0 h-fit flex flex-col gap-[8px] items-start">
            <label className="w-[240px] h-fit shrink-0 flex flex-col gap-[6px] py-[10px] px-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[4px_14px_14px_14px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <textarea defaultValue={"Berikut ringkasannya. Periksa dulu ya."} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
            </label>
          </div>
        </div>
        {/* Summary Card */}
        <div className="w-full h-fit shrink-0 shadow-[0px_8px_24px_#DC262614] flex flex-col gap-[4px] p-[16px] items-start bg-surface outline-[1.5px] outline-primary outline-offset-[-0.75px] rounded-[14px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] pb-[8px] items-center">
            <FileCheckIcon className="size-[18px] shrink-0 text-primary" />
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">Ringkasan Tiket</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Semua isi bisa diubah</div>
          </div>
          <div className="w-full h-[40.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <div className="text-[13px] w-[76px] shrink-0 text-ink-2 font-normal">Judul</div>
            <div className="flex-1 h-fit flex gap-[8px] items-center rounded-[8px] min-w-0">
              <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">SLP – Rubah flow approval SLP</div>
            </div>
            <PencilIcon className="size-[14px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-[52.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <div className="text-[13px] w-[76px] shrink-0 text-ink-2 font-normal">Modul</div>
            <div className="flex-1 h-fit flex gap-[8px] py-[6px] px-[10px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[8px] min-w-0">
              <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">SLP</div>
              <ChevronDownIcon className="size-[14px] shrink-0 text-ink-3" />
            </div>
          </div>
          <div className="w-full h-[52.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <div className="text-[13px] w-[76px] shrink-0 text-ink-2 font-normal">Jenis</div>
            <div className="flex-1 h-fit flex gap-[8px] py-[6px] px-[10px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[8px] min-w-0">
              <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">Minta perubahan / tambahan</div>
              <ChevronDownIcon className="size-[14px] shrink-0 text-ink-3" />
            </div>
          </div>
          <div className="w-full h-[40.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <div className="text-[13px] w-[76px] shrink-0 text-ink-2 font-normal">Masalah</div>
            <div className="flex-1 h-fit flex gap-[8px] items-center rounded-[8px] min-w-0">
              <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">rubah flow approval SLP</div>
            </div>
            <PencilIcon className="size-[14px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-[60.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <div className="text-[13px] w-[76px] shrink-0 text-ink-2 font-normal">Harapan</div>
            <div className="flex-1 h-fit flex gap-[8px] items-center rounded-[8px] min-w-0">
              <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">Atasan langsung → Dept Head → HR</div>
            </div>
            <PencilIcon className="size-[14px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-[52.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]">
            <div className="text-[13px] w-[76px] shrink-0 text-ink-2 font-normal">Urgensi</div>
            <div className="flex-1 h-fit flex gap-[8px] py-[6px] px-[10px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[8px] min-w-0">
              <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">Normal</div>
              <ChevronDownIcon className="size-[14px] shrink-0 text-ink-3" />
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] py-[10px] items-center">
            <div className="text-[13px] w-[76px] shrink-0 text-ink-2 font-normal">Lampiran</div>
            <div className="flex-1 h-fit flex gap-[8px] items-center rounded-[8px] min-w-0">
              <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">—</div>
            </div>
            <ToastButton message={"Pilih file untuk dilampirkan"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <PaperclipIcon className="size-[14px] shrink-0 text-ink" />
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Lampirkan</div>
            </ToastButton>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] pt-[12px] items-start">
            <Link href="/c-m05" className="w-full h-[48px] shrink-0 flex gap-[8px] py-[14px] px-[24px] justify-center items-center bg-primary rounded-[10px]">
              <div className="text-[16px] text-white font-semibold whitespace-nowrap">{"Konfirmasi & Kirim"}</div>
              <CheckIcon className="size-[16px] shrink-0 text-white" />
            </Link>
          </div>
        </div>
        {/* Edit Hint */}
        <div className="w-full h-fit shrink-0 flex gap-[6px] justify-center items-center">
          <PencilIcon className="size-[12px] shrink-0 text-ink-3" />
          <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Ketuk baris untuk mengubah isi</div>
        </div>
      </div>
    </div>
  );
}
