import Link from "next/link";
import { ArrowRightIcon, BotIcon, CheckIcon, ChevronDownIcon, CopyIcon, TicketIcon, UploadIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Switch } from "@/components/ui/controls";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D11g · Pengaturan – Umum
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node TWpah), 1440x986 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD11gPengaturanUmum() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Pengaturan" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Pengaturan" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
          <div className="h-[37.5px] shrink-0 flex gap-[4px] items-start border-b border-line -mb-[0.5px] overflow-x-auto no-scrollbar max-w-full min-w-0 w-full">
            <Link href="/t-d11" className="w-[55px] shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px]">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">SLA</div>
            </Link>
            <Link href="/t-d11b" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Jam Kerja</div>
            </Link>
            <Link href="/t-d11c" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">MoU</div>
            </Link>
            <Link href="/t-d11d" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Kredit</div>
            </Link>
            <Link href="/t-d11e" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Tiket</div>
            </Link>
            <Link href="/t-d11f" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">WhatsApp</div>
            </Link>
            <button type="button" className="w-[73px] shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px] text-left">
              <div className="text-[14px] text-primary font-bold whitespace-nowrap">Umum</div>
            </button>
            <Link href="/t-d11h" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">AI (opsional)</div>
            </Link>
            <Link href="/t-d11i" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">API</div>
            </Link>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[20px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[16px] items-start max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex flex-col py-[16px] px-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[15px] text-ink font-bold whitespace-nowrap">{"Bahasa & tampilan"}</div>
                  </div>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Bahasa default</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">{"Dipakai untuk user baru & pesan WA. User bisa mengganti sendiri."}</div>
                  </div>
                  <div className="w-[180px] shrink-0 h-[40px] flex gap-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <div className="text-[13px] text-ink font-normal whitespace-nowrap">Indonesia</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <ChevronDownIcon className="size-[14px] shrink-0 text-ink-3" />
                  </div>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Nama aplikasi</div>
                  </div>
                  <label className="w-[280px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <input type="text" defaultValue={"Citius PMS · Intraweb DSSP"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[16px] py-[14px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Logo</div>
                  </div>
                  <div className="size-[40px] shrink-0 flex justify-center items-center bg-primary rounded-[9px]">
                    <TicketIcon className="size-[20px] shrink-0 text-white" />
                  </div>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                    <UploadIcon className="size-[14px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ganti logo</div>
                  </button>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col py-[16px] px-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[15px] text-ink font-bold whitespace-nowrap">Aplikasi Android (APK)</div>
                  </div>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Versi APK terbaru</div>
                  </div>
                  <label className="w-[200px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <input type="text" defaultValue={"1.0.0 (build 12)"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Link unduh APK</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">{"Ditampilkan di layar tawaran install & menu Akun."}</div>
                  </div>
                  <label className="w-[320px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] max-w-full focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <input type="text" defaultValue={"https://pms.citius.id/download/pms.apk"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <ToastButton message={"Disalin ke clipboard"} aria-label="Salin" className="size-[40px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[8px] text-left">
                    <CopyIcon className="size-[18px] shrink-0 text-ink-2" />
                  </ToastButton>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[16px] py-[14px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Wajib update di bawah versi</div>
                  </div>
                  <label className="w-[120px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <input type="text" defaultValue={"0.9.0"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col py-[16px] px-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[15px] text-ink font-bold whitespace-nowrap">{"Login & sesi"}</div>
                  </div>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Masa sesi (bergulir)</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">Diperpanjang setiap aplikasi dibuka.</div>
                  </div>
                  <div className="w-[120px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">90</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">hari</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[16px] py-[14px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batas percobaan login</div>
                  </div>
                  <div className="w-[140px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">5</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">kali / 15 mnt</div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
                <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center rounded-[10px] text-left">
                  <div className="text-[14px] text-ink-2 font-semibold whitespace-nowrap">Batalkan perubahan</div>
                </BackButton>
                <ToastButton message={"Pengaturan disimpan"} description={"Berlaku untuk tahap yang dimulai setelah ini · tercatat di Audit Log."} className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
                  <CheckIcon className="size-[16px] shrink-0 text-white" />
                  <div className="text-[14px] text-white font-semibold whitespace-nowrap">Simpan pengaturan</div>
                </ToastButton>
              </div>
            </div>
            <div className="w-[340px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Riwayat perubahan</div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] p-[12px] items-start bg-canvas rounded-[10px]">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Batas UAT</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">04-12 16:20</div>
                  </div>
                  <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                    <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">7 HK</div>
                    <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[12px] text-ink font-bold whitespace-nowrap">5 HK</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Super Admin</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] p-[12px] items-start bg-canvas rounded-[10px]">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Saldo awal kredit</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">01-12 09:00</div>
                  </div>
                  <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                    <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">30 md</div>
                    <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[12px] text-ink font-bold whitespace-nowrap">40 md</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Super Admin</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] p-[12px] items-start bg-canvas rounded-[10px]">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Respon awal</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">28-11 10:15</div>
                  </div>
                  <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                    <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">2 jam</div>
                    <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[12px] text-ink font-bold whitespace-nowrap">1 jam</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Super Admin</div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <BotIcon className="size-[16px] shrink-0 text-ink-2" />
                  <div className="text-[14px] text-ink font-bold whitespace-nowrap">AI intake (fase berikutnya)</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <Switch label="AI intake (fase berikutnya)" />
                </div>
                <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Nonaktif. Fase 1 memakai deteksi kata kunci tanpa AI; data tiket tidak keluar dari server Citius.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
