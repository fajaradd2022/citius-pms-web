import Link from "next/link";
import { BadgeCheckIcon, CheckIcon, ChevronDownIcon, KeyRoundIcon, LanguagesIcon, LogOutIcon, MessageCircleIcon, MonitorIcon, PhoneIcon, SendIcon, SmartphoneIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Switch } from "@/components/ui/controls";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D13 · Akun Tim (Desktop)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node yo8yd), 1440x759 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD13AkunTimDesktop() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar user={{ initials: "DM", name: "Dimas Mahendra", role: "L3 · Developer", avatarClass: "bg-purple" }} highlightUser />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Akun" subtitle="Profil, nomor WhatsApp & notifikasi pribadi · dibuka dari kotak user di sidebar" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
            <div className="w-[380px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] p-[22px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[14px] items-center">
                  <div className="size-[60px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                    <div className="text-[22px] text-white font-bold whitespace-nowrap">DM</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
                    <div className="text-[17px] text-ink font-bold whitespace-nowrap">Dimas Mahendra</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">dimas@citius.co.id · username: dimas</div>
                    <div className="w-fit h-fit shrink-0 flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
                      <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">L3 · Developer</div>
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] py-[10px] px-[12px] items-start bg-canvas rounded-[10px]">
                    <div className="text-[18px] text-ink font-bold whitespace-nowrap">5</div>
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Kartu aktif</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[2px] py-[10px] px-[12px] items-start bg-canvas rounded-[10px]">
                    <div className="text-[18px] text-ink font-bold whitespace-nowrap">12</div>
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Selesai bln ini</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[2px] py-[10px] px-[12px] items-start bg-canvas rounded-[10px]">
                    <div className="text-[18px] text-ink font-bold whitespace-nowrap">92%</div>
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Tepat waktu</div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] py-[18px] px-[22px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[8px] pb-[8px] items-center">
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">Notifikasi WhatsApp</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="w-[336px] h-[50.5px] shrink-0 flex gap-[14px] py-[13px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Kartu baru ditugaskan ke saya</div>
                  </div>
                  <Switch defaultChecked label="Kartu baru ditugaskan ke saya" />
                </div>
                <div className="w-[336px] h-[50.5px] shrink-0 flex gap-[14px] py-[13px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Komentar pada kartu saya</div>
                  </div>
                  <Switch defaultChecked label="Komentar pada kartu saya" />
                </div>
                <div className="w-[336px] h-[50.5px] shrink-0 flex gap-[14px] py-[13px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Pengingat tenggat (H-1)</div>
                  </div>
                  <Switch defaultChecked label="Pengingat tenggat (H-1)" />
                </div>
                <div className="w-[336px] h-[50.5px] shrink-0 flex gap-[14px] py-[13px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Eskalasi SLA (sesuai layer)</div>
                  </div>
                  <Switch defaultChecked label="Eskalasi SLA (sesuai layer)" />
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[14px] py-[13px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Ringkasan harian 08.00</div>
                  </div>
                  <Switch label="Ringkasan harian 08.00" />
                </div>
              </div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[16px] items-start max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] py-[18px] px-[22px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[8px] pb-[8px] items-center">
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">{"Akun & kontak"}</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="w-[680px] h-[96.5px] shrink-0 flex gap-[14px] py-[13px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <MessageCircleIcon className="size-[18px] shrink-0 text-ink-2" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Nomor WhatsApp</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">{"Dipakai untuk WA japri tugas & eskalasi sesuai layer (L1–L4). Super Admin juga bisa mengubah di Master User."}</div>
                  </div>
                  <div className="w-[220px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-[9px]">
                    <PhoneIcon className="size-[15px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-normal whitespace-nowrap">0813-xxxx-7781</div>
                  </div>
                  <ToastButton message={"Pesan tes WhatsApp dikirim"} description={"Cek WhatsApp Anda dalam 1 menit."} className="w-fit shrink-0 h-fit flex gap-[8px] py-[7px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] text-left">
                    <SendIcon className="size-[15px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Kirim tes</div>
                  </ToastButton>
                </div>
                <div className="w-[680px] h-[62.5px] shrink-0 flex gap-[14px] py-[13px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <BadgeCheckIcon className="size-[18px] shrink-0 text-ink-2" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Status nomor</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">Terverifikasi lewat pesan tes · 01-12-2026</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-success-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                    <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                  </div>
                </div>
                <div className="w-[680px] h-[66.5px] shrink-0 flex gap-[14px] py-[13px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <LanguagesIcon className="size-[18px] shrink-0 text-ink-2" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Bahasa</div>
                  </div>
                  <div className="w-[180px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px]">
                    <div className="text-[14px] text-ink font-normal whitespace-nowrap">Indonesia</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <ChevronDownIcon className="size-[15px] shrink-0 text-ink-3" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[14px] py-[13px] items-center">
                  <KeyRoundIcon className="size-[18px] shrink-0 text-ink-2" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Ubah password</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">Terakhir diubah 3 bulan lalu</div>
                  </div>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[7px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] text-left">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ubah</div>
                  </button>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] py-[18px] px-[22px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[8px] pb-[8px] items-center">
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">Sesi aktif</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Sesi 90 hari, bergulir</div>
                </div>
                <div className="w-[680px] h-[62.5px] shrink-0 flex gap-[14px] py-[13px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <MonitorIcon className="size-[18px] shrink-0 text-ink-2" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Chrome · Windows</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">Perangkat ini · aktif sekarang</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">Sesi ini</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[14px] py-[13px] items-center">
                  <SmartphoneIcon className="size-[18px] shrink-0 text-ink-2" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Aplikasi Android · Samsung A54</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">Terakhir aktif 2 jam lalu</div>
                  </div>
                  <ToastButton message={"Sesi dicabut"} description={"Perangkat harus login ulang."} className="w-fit shrink-0 h-fit flex gap-[8px] py-[7px] px-[12px] justify-center items-center bg-primary-tint rounded-[9px] text-left">
                    <div className="text-[13px] text-danger-dark font-semibold whitespace-nowrap">Cabut</div>
                  </ToastButton>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
                <Link href="/c-d00" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary-tint rounded-[9px]">
                  <LogOutIcon className="size-[15px] shrink-0 text-danger-dark" />
                  <div className="text-[14px] text-danger-dark font-semibold whitespace-nowrap">Keluar</div>
                </Link>
                <ToastButton message={"Perubahan disimpan"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[9px] text-left">
                  <CheckIcon className="size-[15px] shrink-0 text-white" />
                  <div className="text-[14px] text-white font-semibold whitespace-nowrap">Simpan perubahan</div>
                </ToastButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
