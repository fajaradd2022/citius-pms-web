import Link from "next/link";
import { ArrowLeftIcon, CircleCheckIcon, PaperclipIcon, SendIcon, SparklesIcon, TicketIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * C-M03 · Buat Tiket – Chat
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node FIdtN), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM03BuatTiketChat() {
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
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Langkah 2 dari 4</div>
        </div>
        {/* Draft */}
        <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
          <CircleCheckIcon className="size-[12px] shrink-0 text-success" />
          <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Draft tersimpan</div>
        </div>
      </div>
      {/* Chat */}
      <div className="w-full flex-1 flex flex-col gap-[14px] pt-[8px] px-[16px] pb-[16px] items-start">
        {/* Bot Msg */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
          <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary rounded-[8px]">
            <TicketIcon className="size-[15px] shrink-0 text-white" />
          </div>
          <div className="w-fit shrink-0 h-fit flex flex-col gap-[8px] items-start">
            <label className="w-[250px] h-fit shrink-0 flex flex-col gap-[6px] py-[10px] px-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[4px_14px_14px_14px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <textarea defaultValue={"Halo Pak Budi! Apa yang bisa kami bantu?"} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
            </label>
          </div>
        </div>
        {/* User Msg */}
        <div className="w-full h-fit shrink-0 flex justify-end items-start">
          <div className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start bg-primary rounded-[14px_4px_14px_14px]">
            <div className="text-[14px] leading-[21px] text-white font-normal whitespace-nowrap">rubah flow approval SLP</div>
          </div>
        </div>
        {/* Bot Msg */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
          <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary rounded-[8px]">
            <TicketIcon className="size-[15px] shrink-0 text-white" />
          </div>
          <div className="w-fit shrink-0 h-fit flex flex-col gap-[8px] items-start">
            <div className="w-[270px] h-fit shrink-0 flex flex-col gap-[6px] py-[10px] px-[12px] items-start bg-success-tint rounded-[12px]">
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                <SparklesIcon className="size-[14px] shrink-0 text-success-dark" />
                <div className="text-[12px] text-success-dark font-bold whitespace-nowrap">Terdeteksi otomatis</div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-start">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Modul: SLP ✓</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Minta perubahan ✓</div>
                </div>
              </div>
              <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Ubah</div>
            </div>
            <label className="w-fit h-fit shrink-0 flex py-[10px] px-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[4px_14px_14px_14px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <textarea defaultValue={"Hasil akhirnya ingin seperti apa?"} rows={3} className="text-[14px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
            </label>
          </div>
        </div>
        {/* Example Hint */}
        <div className="w-full h-fit shrink-0 flex pl-[40px] items-start">
          <div className="text-[12px] leading-[18px] flex-1 text-ink-3 font-normal">Contoh: “atasan langsung → dept head → HR”</div>
        </div>
      </div>
      {/* Composer Area */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[82.5px] shrink-0 flex pt-[10px] px-[12px] pb-[24px] items-start bg-surface border-t border-line -mt-[0.5px]">
        {/* Composer */}
        <div className="flex-1 h-[48px] flex gap-[8px] pr-[6px] pl-[12px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full min-w-0">
          <PaperclipIcon className="size-[18px] shrink-0 text-ink-2" />
          <input type="text" data-reply placeholder="Ketik jawaban…" aria-label="Ketik jawaban…" className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
          <div className="flex-1 h-[1px] flex items-start" />
          <Link href="/c-m04" aria-label="Kirim" className="size-[38px] shrink-0 flex justify-center items-center bg-primary rounded-full">
            <SendIcon className="size-[16px] shrink-0 text-white" />
          </Link>
        </div>
      </div>
    </div>
  );
}
