import Link from "next/link";
import { CheckIcon, ChevronDownIcon, CircleCheckIcon, FileCheckIcon, PaperclipIcon, PencilIcon, SendIcon, SparklesIcon, TicketIcon, Undo2Icon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { ChoiceGroup } from "@/components/ui/controls";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-D02 · Buat Tiket (Chat + Kartu Ringkasan)
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node nkKdR), 1440x1187 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD02BuatTiketChatKartuRingkasan() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="Beranda" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar
          breadcrumb="Beranda / Buat Tiket"
          title="Buat Tiket"
          actions={
            <>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                <CircleCheckIcon className="size-[14px] shrink-0 text-success" />
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Draft tersimpan otomatis</div>
              </div>
            </>
          }
        />
        {/* Chat Wrap */}
        <div className="w-full h-fit shrink-0 flex flex-col pt-[28px] px-[32px] items-center">
          <div className="w-[760px] h-fit shrink-0 flex flex-col gap-[18px] items-start max-w-full">
            <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Langkah 4 dari 4 · Konfirmasi</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-[48px] shrink-0 h-[4px] bg-primary rounded-[2px]" />
              <div className="w-[48px] shrink-0 h-[4px] bg-primary rounded-[2px]" />
              <div className="w-[48px] shrink-0 h-[4px] bg-primary rounded-[2px]" />
              <div className="w-[48px] shrink-0 h-[4px] bg-primary rounded-[2px]" />
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
              <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary rounded-[8px]">
                <TicketIcon className="size-[15px] shrink-0 text-white" />
              </div>
              <div className="w-fit h-fit flex flex-col gap-[8px] items-start min-w-0">
                <label className="w-fit h-fit shrink-0 flex flex-col gap-[6px] py-[10px] px-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[4px_14px_14px_14px] max-w-full focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <textarea defaultValue={"Halo Pak Andi! Apa yang bisa kami bantu?"} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex justify-end items-start">
              <div className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start bg-primary rounded-[14px_4px_14px_14px]">
                <div className="text-[14px] leading-[21px] text-white font-normal whitespace-nowrap">rubah flow approval SLP</div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
              <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary rounded-[8px]">
                <TicketIcon className="size-[15px] shrink-0 text-white" />
              </div>
              <div className="w-fit h-fit flex flex-col gap-[8px] items-start min-w-0">
                <div className="w-fit h-fit shrink-0 flex gap-[8px] py-[8px] px-[12px] items-center bg-success-tint rounded-[10px]">
                  <SparklesIcon className="size-[14px] shrink-0 text-success-dark" />
                  <div className="text-[13px] text-success-dark font-semibold whitespace-nowrap">Terdeteksi:</div>
                  <div className="text-[13px] text-success-dark font-normal whitespace-nowrap">Modul SLP ✓</div>
                  <div className="text-[13px] text-success-dark font-normal whitespace-nowrap">·</div>
                  <div className="text-[13px] text-success-dark font-normal whitespace-nowrap">Jenis: Minta perubahan ✓</div>
                  <div className="text-[13px] text-primary font-semibold whitespace-nowrap">Ubah</div>
                </div>
                <label className="w-fit h-fit shrink-0 flex py-[10px] px-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[4px_14px_14px_14px] max-w-full focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <textarea defaultValue={"Hasil akhirnya ingin seperti apa?"} rows={3} className="text-[14px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex justify-end items-start max-w-full">
              <div className="w-fit h-fit flex py-[10px] px-[14px] items-start bg-primary rounded-[14px_4px_14px_14px] min-w-0">
                <div className="text-[14px] leading-[21px] text-white font-normal">atasan langsung → dept head → HR</div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
              <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary rounded-[8px]">
                <TicketIcon className="size-[15px] shrink-0 text-white" />
              </div>
              <div className="w-fit h-fit flex flex-col gap-[8px] items-start min-w-0">
                <label className="w-fit h-fit shrink-0 flex flex-col gap-[6px] py-[10px] px-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[4px_14px_14px_14px] max-w-full focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <textarea defaultValue={"Ada screenshot / dokumen pendukung?"} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <ChoiceGroup defaultIndex={1} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap">Lampirkan</div>
                  </button>
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-primary-hover font-medium whitespace-nowrap">Lewati</div>
                  </button>
                </ChoiceGroup>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex justify-end items-start">
              <div className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start bg-primary rounded-[14px_4px_14px_14px]">
                <div className="text-[14px] leading-[21px] text-white font-normal whitespace-nowrap">Lewati</div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
              <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary rounded-[8px]">
                <TicketIcon className="size-[15px] shrink-0 text-white" />
              </div>
              <div className="w-fit h-fit flex flex-col gap-[8px] items-start min-w-0">
                <label className="w-fit h-fit shrink-0 flex flex-col gap-[6px] py-[10px] px-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[4px_14px_14px_14px] max-w-full focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <textarea defaultValue={"Berikut ringkasannya. Periksa dulu, lalu klik Konfirmasi & Kirim."} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
                <div className="w-[560px] h-fit shrink-0 flex items-start max-w-full">
                  <div className="flex-1 h-fit shadow-[0px_8px_24px_#DC262614] flex flex-col gap-[4px] p-[20px] items-start bg-surface outline-[1.5px] outline-primary outline-offset-[-0.75px] rounded-[14px]">
                    <div className="w-full h-fit shrink-0 flex gap-[8px] pb-[8px] items-center flex-wrap">
                      <FileCheckIcon className="size-[18px] shrink-0 text-primary" />
                      <div className="text-[16px] text-ink font-bold whitespace-nowrap">Ringkasan Tiket</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Semua isi bisa diubah</div>
                    </div>
                    <div className="w-[520px] h-[40.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                      <div className="text-[13px] w-[110px] shrink-0 text-ink-2 font-normal">Judul</div>
                      <div className="flex-1 h-fit flex gap-[8px] items-center rounded-[8px]">
                        <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">SLP – Rubah flow approval SLP</div>
                      </div>
                      <PencilIcon className="size-[14px] shrink-0 text-ink-3" />
                    </div>
                    <div className="w-[520px] h-[52.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                      <div className="text-[13px] w-[110px] shrink-0 text-ink-2 font-normal">Modul</div>
                      <div className="flex-1 h-fit flex gap-[8px] py-[6px] px-[10px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                        <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">SLP</div>
                        <ChevronDownIcon className="size-[14px] shrink-0 text-ink-3" />
                      </div>
                    </div>
                    <div className="w-[520px] h-[52.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                      <div className="text-[13px] w-[110px] shrink-0 text-ink-2 font-normal">Jenis</div>
                      <div className="flex-1 h-fit flex gap-[8px] py-[6px] px-[10px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                        <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">Minta perubahan / tambahan</div>
                        <ChevronDownIcon className="size-[14px] shrink-0 text-ink-3" />
                      </div>
                    </div>
                    <div className="w-[520px] h-[40.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                      <div className="text-[13px] w-[110px] shrink-0 text-ink-2 font-normal">Masalah</div>
                      <div className="flex-1 h-fit flex gap-[8px] items-center rounded-[8px]">
                        <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">rubah flow approval SLP</div>
                      </div>
                      <PencilIcon className="size-[14px] shrink-0 text-ink-3" />
                    </div>
                    <div className="w-[520px] h-[40.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                      <div className="text-[13px] w-[110px] shrink-0 text-ink-2 font-normal">Harapan</div>
                      <div className="flex-1 h-fit flex gap-[8px] items-center rounded-[8px]">
                        <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">Atasan langsung → Dept Head → HR</div>
                      </div>
                      <PencilIcon className="size-[14px] shrink-0 text-ink-3" />
                    </div>
                    <div className="w-[520px] h-[52.5px] shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                      <div className="text-[13px] w-[110px] shrink-0 text-ink-2 font-normal">Urgensi</div>
                      <div className="flex-1 h-fit flex gap-[8px] py-[6px] px-[10px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                        <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">Normal</div>
                        <ChevronDownIcon className="size-[14px] shrink-0 text-ink-3" />
                      </div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex gap-[12px] py-[10px] items-center">
                      <div className="text-[13px] w-[110px] shrink-0 text-ink-2 font-normal">Lampiran</div>
                      <div className="flex-1 h-fit flex gap-[8px] items-center rounded-[8px]">
                        <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">—</div>
                      </div>
                      <ToastButton message={"Pilih file untuk dilampirkan"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                        <PaperclipIcon className="size-[14px] shrink-0 text-ink" />
                        <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Lampirkan</div>
                      </ToastButton>
                    </div>
                    <div className="w-full h-fit shrink-0 flex gap-[10px] pt-[12px] items-start">
                      <Link href="/c-d04" className="flex-1 h-[48px] flex gap-[8px] py-[14px] px-[24px] justify-center items-center bg-primary rounded-[10px]">
                        <div className="text-[16px] text-white font-semibold whitespace-nowrap">{"Konfirmasi & Kirim"}</div>
                        <CheckIcon className="size-[16px] shrink-0 text-white" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Composer Area */}
        <div className="w-full h-fit shrink-0 flex pt-[16px] px-[32px] pb-[24px] justify-center items-start">
          <div className="w-[760px] shrink-0 h-[56px] shadow-[0px_4px_16px_#1118270F] flex gap-[10px] pr-[8px] pl-[16px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px] max-w-full">
            <PaperclipIcon className="size-[18px] shrink-0 text-ink-2" />
            <textarea data-reply rows={2} placeholder="Ketik jawaban Anda…" aria-label="Ketik jawaban Anda…" className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 h-full w-full resize-none leading-[21px]" />
            <div className="flex-1 h-[1px] flex items-start" />
            <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center rounded-[10px] text-left">
              <Undo2Icon className="size-[14px] shrink-0 text-ink-2" />
              <div className="text-[13px] text-ink-2 font-semibold whitespace-nowrap">Kembali</div>
            </BackButton>
            <ToastButton message={"Pesan terkirim"} aria-label="Kirim" className="size-[40px] shrink-0 flex justify-center items-center bg-primary rounded-[10px] text-left">
              <SendIcon className="size-[18px] shrink-0 text-white" />
            </ToastButton>
          </div>
        </div>
      </div>
    </div>
  );
}
