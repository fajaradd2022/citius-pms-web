import Link from "next/link";
import { BadgeCheckIcon, CameraIcon, CheckIcon, Clock3Icon, ExternalLinkIcon, GitBranchIcon, InfoIcon, PaperclipIcon, SendIcon, ThumbsDownIcon, ThumbsUpIcon, ZapIcon } from "lucide-react";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-D06 · UAT – Cek Hasil
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node dI8f0), 1440x1103 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD06UATCekHasil() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="Tiket" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar breadcrumb="Tiket / UAT" title="C-2612/0025" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-w-full">
          <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] items-start max-w-full">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-warning-tint rounded-full">
                <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Siap Dicek (UAT)</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-primary-tint rounded-full">
                <div className="text-[12px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-line-2 rounded-full">
                <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">Car Request</div>
              </div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.4px]">Tombol Submit tidak bisa diklik di form Car Request</div>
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
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                    <CheckIcon className="size-[14px] shrink-0 text-white" />
                  </div>
                  <div className="flex-1 h-[2px] bg-primary" />
                </div>
                <div className="text-[12px] w-full text-ink font-medium text-center">Under Development</div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[8px] items-center">
                <div className="w-full h-fit shrink-0 flex items-center flex-wrap">
                  <div className="flex-1 h-[2px] bg-primary" />
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                    <div className="size-[10px] shrink-0 bg-primary rounded-[50%]" />
                  </div>
                  <div className="flex-1 h-[2px] bg-line" />
                </div>
                <div className="text-[12px] w-full text-primary font-bold text-center">Cek (UAT)</div>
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
              <div className="w-full h-fit shrink-0 flex flex-col gap-[18px] p-[24px] items-start bg-surface outline-[1.5px] outline-warning outline-offset-[-0.75px] rounded-[14px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="size-[40px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[10px]">
                    <BadgeCheckIcon className="size-[20px] shrink-0 text-warning-dark" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[12px] text-warning-dark font-bold whitespace-nowrap">Yang perlu Anda lakukan</div>
                    <div className="text-[18px] text-ink font-bold whitespace-nowrap">Cek perbaikan ini di server UAT</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-warning-tint rounded-full">
                    <Clock3Icon className="size-[12px] shrink-0 text-warning-dark" />
                    <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Sisa 4 HK</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[16px] items-start bg-canvas rounded-[10px]">
                  <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">Catatan UAT dari tim</div>
                  <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                    <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full">
                      <div className="text-[11px] text-ink font-bold whitespace-nowrap">1</div>
                    </div>
                    <div className="text-[14px] leading-[21px] flex-1 text-ink font-normal">Buka Intraweb UAT → Car Request → Buat Pengajuan.</div>
                  </div>
                  <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                    <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full">
                      <div className="text-[11px] text-ink font-bold whitespace-nowrap">2</div>
                    </div>
                    <div className="text-[14px] leading-[21px] flex-1 text-ink font-normal">Isi semua field wajib, lalu klik Submit.</div>
                  </div>
                  <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                    <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full">
                      <div className="text-[11px] text-ink font-bold whitespace-nowrap">3</div>
                    </div>
                    <div className="text-[14px] leading-[21px] flex-1 text-ink font-normal">Pastikan pengajuan tersimpan dan muncul di daftar “Menunggu Approval”.</div>
                  </div>
                  <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                    <ExternalLinkIcon className="size-[14px] shrink-0 text-primary" />
                    <div className="text-[13px] text-primary font-semibold whitespace-nowrap">uat.intraweb.dssp.co.id/car-request</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start flex-wrap">
                  <DialogTrigger dialog="uat-belum-sesuai" className="flex-1 h-[52px] flex gap-[8px] py-[14px] px-[24px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <ThumbsDownIcon className="size-[18px] shrink-0 text-ink" />
                    <div className="text-[16px] text-ink font-semibold whitespace-nowrap">Belum Sesuai</div>
                  </DialogTrigger>
                  <Link href="/c-d12" className="flex-1 h-[52px] flex gap-[8px] py-[14px] px-[24px] justify-center items-center bg-success rounded-[10px]">
                    <ThumbsUpIcon className="size-[18px] shrink-0 text-white" />
                    <div className="text-[16px] text-white font-semibold whitespace-nowrap">Sesuai</div>
                  </Link>
                </div>
                <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Jika tidak dijawab sampai 11 Des 2026, tiket otomatis dianggap OK dan masuk antrean rilis.</div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[18px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[16px] text-ink font-bold whitespace-nowrap">Diskusi</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">4 pesan</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] pl-[8px] items-center">
                  <div className="size-[26px] shrink-0 flex justify-center items-center bg-line-2 rounded-full">
                    <GitBranchIcon className="size-[13px] shrink-0 text-ink-2" />
                  </div>
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Diklasifikasi sebagai Bug</div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">· 04-12 15:50</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] pl-[8px] items-center">
                  <div className="size-[26px] shrink-0 flex justify-center items-center bg-line-2 rounded-full">
                    <ZapIcon className="size-[13px] shrink-0 text-ink-2" />
                  </div>
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Under Development</div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">· 04-12 16:05</div>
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
                      <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">05-12 13:40</div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-canvas rounded-[4px_12px_12px_12px]">
                      <div className="text-[14px] leading-[21px] w-full text-ink font-normal">Perbaikan sudah dipasang di server UAT. Mohon dicek sesuai langkah di atas ya Bu Rina.</div>
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                  <div className="w-full h-[56px] shrink-0 flex p-[14px] items-start">
                    <textarea data-reply rows={2} placeholder="Tulis balasan…" aria-label="Tulis balasan…" className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 h-full w-full resize-none leading-[21px]" />
                  </div>
                  <div className="w-[692px] h-[48.5px] shrink-0 flex gap-[6px] py-[8px] px-[10px] items-center border-t border-line-2 -mt-[0.5px] max-w-full">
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
            <div className="w-[380px] shrink-0 h-fit flex flex-col gap-[20px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Detail</div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Modul</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Car Request</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Jenis</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Pelapor</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Rina Oktavia</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Tgl / Jam Lapor</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">04-12-2026 · 15:22</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Siap UAT sejak</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">05-12-2026 · 13:40</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Batas UAT</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">11-12-2026</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Potong kredit</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Tidak (Bug)</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[20px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                  <InfoIcon className="size-[16px] shrink-0 text-info" />
                  <div className="text-[14px] text-ink font-bold whitespace-nowrap">Kalau belum sesuai</div>
                </div>
                <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal">Klik “Belum Sesuai” dan tulis apa yang masih salah. Tiket kembali ke developer dan Anda akan dikabari lagi via WhatsApp.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
