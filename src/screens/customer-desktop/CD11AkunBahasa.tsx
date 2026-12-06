import Link from "next/link";
import { BadgeCheckIcon, DownloadIcon, LogOutIcon, MonitorIcon, PhoneIcon, SendIcon, SmartphoneIcon, UserIcon } from "lucide-react";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-D11 · Akun & Bahasa
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node LFu1O), 1440x649 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD11AkunBahasa() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="Akun" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Akun" subtitle="Profil, bahasa & sesi login" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[20px] items-start max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <div className="w-fit h-fit shrink-0 flex gap-[16px] items-center">
                  <div className="size-[64px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
                    <div className="text-[24px] text-white font-semibold whitespace-nowrap">AW</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex flex-col gap-[4px] items-start">
                    <div className="text-[20px] text-ink font-bold whitespace-nowrap">Andi Wijaya</div>
                    <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{"Approver DSSP · HR & GA Manager"}</div>
                    <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                      <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">PT DSSP Power Sumsel</div>
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Username</div>
                    </div>
                    <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                      <UserIcon className="size-[16px] shrink-0 text-ink-3" />
                      <div className="text-[14px] text-ink font-normal whitespace-nowrap">andi.wijaya</div>
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">No. WhatsApp</div>
                    </div>
                    <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                      <PhoneIcon className="size-[16px] shrink-0 text-ink-3" />
                      <div className="text-[14px] text-ink font-normal whitespace-nowrap">62812-7788-1020</div>
                      <div className="flex-1" />
                      <ToastButton message={"Pesan tes WhatsApp dikirim"} description={"Cek WhatsApp Anda dalam 1 menit."} className="flex shrink-0 items-center gap-[6px] rounded-[8px] px-[10px] py-[5px] text-[12px] font-semibold text-ink outline outline-offset-[-0.5px] outline-line">
                        <SendIcon className="size-[13px] shrink-0" />
                        Kirim tes
                      </ToastButton>
                    </div>
                    {/* PRD §11.6: nomor WA diisi user sendiri + verifikasi lewat pesan tes */}
                    <div className="flex items-center gap-[6px] text-[12px] text-ink-2">
                      <BadgeCheckIcon className="size-[14px] shrink-0 text-success" />
                      Terverifikasi lewat pesan tes · 01-12-2026
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Nama lengkap</div>
                    </div>
                    <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <input type="text" defaultValue={"Andi Wijaya"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Jabatan</div>
                    </div>
                    <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <input type="text" defaultValue={"HR & GA Manager"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                </div>
                <div className="text-[12px] text-ink-2 font-normal">Lupa password? Hubungi Tim Citius untuk reset — tidak ada reset lewat email/OTP.</div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Bahasa / Language</div>
                <div className="text-[13px] text-ink-2 font-normal">Berlaku untuk tampilan aplikasi dan pesan WhatsApp yang Anda terima.</div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start flex-wrap">
                  <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-primary-tint outline-[2px] outline-primary outline-offset-[-1px] rounded-[12px]">
                    <div className="size-[20px] shrink-0 flex items-start bg-surface outline-[6px] outline-primary outline-offset-[-3px] rounded-full" />
                    <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                      <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Bahasa Indonesia</div>
                      <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Default</div>
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                    <div className="size-[20px] shrink-0 flex items-start bg-surface outline-[2px] outline-line-strong outline-offset-[-1px] rounded-full" />
                    <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                      <div className="text-[14px] text-ink font-semibold whitespace-nowrap">English</div>
                      <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{"UI & WhatsApp templates"}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-[380px] shrink-0 h-fit flex flex-col gap-[20px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Sesi login aktif</div>
                <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal">Anda tetap masuk selama 90 hari selama aplikasi dipakai. Tidak perlu login berulang-ulang.</div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] p-[12px] items-center bg-canvas rounded-[10px]">
                  <MonitorIcon className="size-[20px] shrink-0 text-ink-2" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Chrome · Windows</div>
                    <div className="text-[12px] text-success font-normal whitespace-nowrap">Aktif sekarang · Palembang</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] p-[12px] items-center bg-canvas rounded-[10px]">
                  <SmartphoneIcon className="size-[20px] shrink-0 text-ink-2" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Aplikasi Android PMS</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Terakhir 2 jam lalu</div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
                  <SmartphoneIcon className="size-[18px] shrink-0 text-primary" />
                  <div className="text-[16px] text-ink font-bold whitespace-nowrap">Aplikasi Android</div>
                </div>
                <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal">Link dari WhatsApp langsung terbuka di aplikasi. Versi 1.0.3 · 8 MB</div>
                <ToastButton message={"Mengunduh pms.apk…"} description={"Ikuti panduan install 3 langkah."} className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                  <DownloadIcon className="size-[16px] shrink-0 text-ink" />
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Unduh APK</div>
                </ToastButton>
              </div>
              <Link href="/c-d00" className="w-full h-[44px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary-tint rounded-[10px]">
                <LogOutIcon className="size-[16px] shrink-0 text-danger-dark" />
                <div className="text-[14px] text-danger-dark font-semibold whitespace-nowrap">Keluar</div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
