import { CameraIcon, CheckIcon, CircleStopIcon, FilePenLineIcon, FileTextIcon, GitBranchIcon, ImageIcon, PaperclipIcon, PencilIcon, SendIcon, TicketIcon, ZapIcon } from "lucide-react";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-D04 · Detail Tiket Customer
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node JdbQu), 1440x1455 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD04DetailTiketCustomer() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="Tiket" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar breadcrumb="Tiket / Detail" title="C-2612/0014" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-w-full">
          <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] items-start max-w-full">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-[#E0E7FF] rounded-full">
                <div className="size-[6px] shrink-0 bg-navy rounded-[50%]" />
                <div className="text-[12px] text-navy font-semibold whitespace-nowrap">Under Development</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-info-tint rounded-full">
                <div className="text-[12px] text-info-dark font-semibold whitespace-nowrap">CR</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-line-2 rounded-full">
                <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">SLP</div>
              </div>
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">MOU-2612-0002</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.4px] whitespace-nowrap">SLP – Ubah flow approval SLP</div>
            <div className="text-[13px] text-ink-2 font-normal">Dilaporkan Budi Santoso · 03-12-2026 08:51 WIB · Update terakhir 05-12-2026 17:28 · Reza</div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col py-[24px] px-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="w-full h-fit shrink-0 flex items-start flex-wrap">
              <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                  <div className="flex-1 h-[2px] bg-transparent" />
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                    <CheckIcon className="size-[14px] shrink-0 text-white" />
                  </div>
                  <div className="flex-1 h-[2px] bg-primary" />
                </div>
                <div className="text-[12px] w-full text-ink font-medium text-center">Diterima</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                  <div className="flex-1 h-[2px] bg-primary" />
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                    <CheckIcon className="size-[14px] shrink-0 text-white" />
                  </div>
                  <div className="flex-1 h-[2px] bg-primary" />
                </div>
                <div className="text-[12px] w-full text-ink font-medium text-center">Ditinjau</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                  <div className="flex-1 h-[2px] bg-primary" />
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                    <CheckIcon className="size-[14px] shrink-0 text-white" />
                  </div>
                  <div className="flex-1 h-[2px] bg-primary" />
                </div>
                <div className="text-[12px] w-full text-ink font-medium text-center">MoU</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                  <div className="flex-1 h-[2px] bg-primary" />
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                    <div className="size-[10px] shrink-0 bg-primary rounded-[50%]" />
                  </div>
                  <div className="flex-1 h-[2px] bg-line" />
                </div>
                <div className="text-[12px] w-full text-primary font-bold text-center">Under Development</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                  <div className="flex-1 h-[2px] bg-line" />
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                  <div className="flex-1 h-[2px] bg-line" />
                </div>
                <div className="text-[12px] w-full text-ink-3 font-medium text-center">Cek (UAT)</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                  <div className="flex-1 h-[2px] bg-line" />
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                  <div className="flex-1 h-[2px] bg-line" />
                </div>
                <div className="text-[12px] w-full text-ink-3 font-medium text-center">Menunggu Rilis</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                  <div className="flex-1 h-[2px] bg-line" />
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full" />
                  <div className="flex-1 h-[2px] bg-transparent" />
                </div>
                <div className="text-[12px] w-full text-ink-3 font-medium text-center">Selesai</div>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[24px] items-start max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] p-[20px] items-start bg-[#EEF2FF] outline outline-[#C7D2FE] outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                  <div className="size-[40px] shrink-0 flex justify-center items-center bg-navy rounded-[10px]">
                    <ZapIcon className="size-[20px] shrink-0 text-white" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
                    <div className="text-[16px] text-navy font-bold whitespace-nowrap">Sedang dikerjakan tim developer</div>
                    <div className="text-[13px] leading-[20px] w-full text-[#3730A3] font-normal">Anda tidak perlu melakukan apa pun. Kami akan mengabari via WhatsApp saat tiket siap dicek (UAT). Target selesai: 16 Des 2026.</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center max-w-full flex-wrap">
                  <DialogTrigger dialog="ubah-permintaan" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <PencilIcon className="size-[14px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ubah Permintaan</div>
                  </DialogTrigger>
                  <DialogTrigger dialog="tutup-cr" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <CircleStopIcon className="size-[14px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Tutup CR</div>
                  </DialogTrigger>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-[#4338CA] font-normal">CR yang sudah dikerjakan tidak bisa dibatalkan</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Ringkasan Tiket</div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Deskripsi Masalah</div>
                  <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Rubah flow approval SLP. Saat ini approval langsung ke HR tanpa melewati atasan dan Dept Head.</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Hasil yang Diharapkan</div>
                  <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Atasan langsung → Dept Head → HR</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Acuan Baseline / CR</div>
                  <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Baseline v1.0 – SLP §3.2</div>
                </div>
                <div className="w-fit h-fit shrink-0 flex gap-[10px] items-start">
                  <label className="w-fit shrink-0 h-fit flex gap-[10px] py-[8px] px-[12px] items-center outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <ImageIcon className="size-[16px] shrink-0 text-ink-2" />
                    <textarea defaultValue={"flow-sekarang.png"} rows={3} className="text-[12px] font-semibold min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <label className="w-fit shrink-0 h-fit flex gap-[10px] py-[8px] px-[12px] items-center outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <FileTextIcon className="size-[16px] shrink-0 text-ink-2" />
                    <textarea defaultValue={"flow-diinginkan.pdf"} rows={3} className="text-[12px] font-semibold min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[18px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[16px] text-ink font-bold whitespace-nowrap">Diskusi</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">6 pesan</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] pl-[8px] items-center">
                  <div className="size-[26px] shrink-0 flex justify-center items-center bg-line-2 rounded-full">
                    <TicketIcon className="size-[13px] shrink-0 text-ink-2" />
                  </div>
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Tiket dibuat oleh Budi Santoso</div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">· 03-12 08:51</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                  <div className="size-[34px] shrink-0 flex justify-center items-center bg-[#2563EB] rounded-full">
                    <div className="text-[13px] text-white font-semibold whitespace-nowrap">RZ</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                      <div className="text-[13px] text-ink font-bold whitespace-nowrap">Reza</div>
                      <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                        <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Tim Citius</div>
                      </div>
                      <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">03-12 09:20</div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                      <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Terima kasih Pak Budi, tiket sudah kami terima. Kami cek dulu terhadap Baseline v1.0 ya.</div>
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] pl-[8px] items-center max-w-full">
                  <div className="size-[26px] shrink-0 flex justify-center items-center bg-line-2 rounded-full">
                    <GitBranchIcon className="size-[13px] shrink-0 text-ink-2" />
                  </div>
                  <div className="text-[12px] text-ink-2 font-normal">Diklasifikasi sebagai Change Request (CR)</div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">· 03-12 13:10</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] pl-[8px] items-center max-w-full">
                  <div className="size-[26px] shrink-0 flex justify-center items-center bg-line-2 rounded-full">
                    <FilePenLineIcon className="size-[13px] shrink-0 text-ink-2" />
                  </div>
                  <div className="text-[12px] text-ink-2 font-normal">MoU MOU-2612-0002 ditandatangani Budi Santoso</div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">· 04-12 10:02</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                  <div className="size-[34px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
                    <div className="text-[13px] text-white font-semibold whitespace-nowrap">BS</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                      <div className="text-[13px] text-ink font-bold whitespace-nowrap">Budi Santoso</div>
                      <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                        <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">Approver DSSP</div>
                      </div>
                      <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">04-12 10:15</div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                      <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Baik, ditunggu. Untuk Dept Head mohon ambil dari master organisasi ya.</div>
                      <div className="w-fit h-fit shrink-0 flex gap-[10px] py-[8px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                        <ImageIcon className="size-[16px] shrink-0 text-ink-2" />
                        <div className="text-[12px] text-ink font-semibold whitespace-nowrap">contoh-struktur.png</div>
                        <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">240 KB</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                  <div className="size-[34px] shrink-0 flex justify-center items-center bg-[#2563EB] rounded-full">
                    <div className="text-[13px] text-white font-semibold whitespace-nowrap">RZ</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                      <div className="text-[13px] text-ink font-bold whitespace-nowrap">Reza</div>
                      <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                        <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Tim Citius</div>
                      </div>
                      <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">04-12 11:02</div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                      <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Siap Pak, sudah kami teruskan ke developer. Status sekarang Under Development.</div>
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                  <div className="w-full h-[72px] shrink-0 flex p-[14px] items-start">
                    <textarea data-reply rows={2} placeholder="Tulis balasan…" aria-label="Tulis balasan…" className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 h-full w-full resize-none leading-[21px]" />
                  </div>
                  <div className="w-[712px] h-[48.5px] shrink-0 flex gap-[6px] py-[8px] px-[10px] items-center border-t border-line-2 -mt-[0.5px] max-w-full">
                    <button type="button" aria-label="Lampirkan file" className="size-[32px] shrink-0 flex justify-center items-center rounded-[8px] text-left">
                      <PaperclipIcon className="size-[18px] shrink-0 text-ink-2" />
                    </button>
                    <button type="button" aria-label="Ambil foto" className="size-[32px] shrink-0 flex justify-center items-center rounded-[8px] text-left">
                      <CameraIcon className="size-[18px] shrink-0 text-ink-2" />
                    </button>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <ToastButton message={"Pesan terkirim"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px] text-left">
                      <div className="text-[13px] text-white font-semibold whitespace-nowrap">Kirim</div>
                      <SendIcon className="size-[16px] shrink-0 text-white" />
                    </ToastButton>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-[360px] shrink-0 h-fit flex flex-col gap-[20px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Detail</div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">No. Tiket</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">C-2612/0014</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Modul</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">SLP</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Jenis</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Urgensi</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Normal</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">No. MoU</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-primary font-semibold whitespace-nowrap">MOU-2612-0002</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Mandays</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">2 md</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Pelapor</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Budi Santoso</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Tgl / Jam Lapor</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">03-12-2026 · 08:51</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Riwayat Status</div>
                <div className="w-full h-fit shrink-0 flex flex-col pt-[14px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                    <div className="w-[12px] shrink-0 h-full flex flex-col items-center">
                      <div className="size-[10px] shrink-0 bg-primary rounded-[50%]" />
                      <div className="w-[2px] flex-1 bg-line" />
                    </div>
                    <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] pb-[16px] items-start">
                      <div className="text-[13px] text-ink font-bold whitespace-nowrap">Under Development</div>
                      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">04-12 10:02</div>
                    </div>
                  </div>
                  <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                    <div className="w-[12px] shrink-0 h-full flex flex-col items-center">
                      <div className="size-[10px] shrink-0 bg-line-strong rounded-[50%]" />
                      <div className="w-[2px] flex-1 bg-line" />
                    </div>
                    <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] pb-[16px] items-start">
                      <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Menunggu Persetujuan Anda</div>
                      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">03-12 16:40</div>
                    </div>
                  </div>
                  <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                    <div className="w-[12px] shrink-0 h-full flex flex-col items-center">
                      <div className="size-[10px] shrink-0 bg-line-strong rounded-[50%]" />
                      <div className="w-[2px] flex-1 bg-line" />
                    </div>
                    <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] pb-[16px] items-start">
                      <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Menyiapkan MoU</div>
                      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">03-12 13:10</div>
                    </div>
                  </div>
                  <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                    <div className="w-[12px] shrink-0 h-full flex flex-col items-center">
                      <div className="size-[10px] shrink-0 bg-line-strong rounded-[50%]" />
                      <div className="w-[2px] flex-1 bg-line" />
                    </div>
                    <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] pb-[16px] items-start">
                      <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Sedang Ditinjau</div>
                      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">03-12 09:20</div>
                    </div>
                  </div>
                  <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                    <div className="w-[12px] shrink-0 h-full flex flex-col items-center">
                      <div className="size-[10px] shrink-0 bg-line-strong rounded-[50%]" />
                    </div>
                    <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] pb-[16px] items-start">
                      <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Diterima</div>
                      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">03-12 08:51</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
