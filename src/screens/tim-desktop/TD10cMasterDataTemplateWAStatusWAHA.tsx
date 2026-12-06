import Link from "next/link";
import { RefreshCwIcon, SendIcon, SmartphoneIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Switch } from "@/components/ui/controls";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D10c · Master Data – Template WA & Status WAHA
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node pZFWK), 1840x618 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD10cMasterDataTemplateWAStatusWAHA() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Master Data" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Master Data" subtitle="Dikelola Super Admin" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
          <div className="h-[37.5px] shrink-0 flex gap-[4px] items-start border-b border-line -mb-[0.5px] overflow-x-auto no-scrollbar max-w-full min-w-0 w-full">
            <Link href="/t-d10" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">User</div>
            </Link>
            <Link href="/t-d10d" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">{"Role & Hak Akses"}</div>
            </Link>
            <Link href="/t-d10b" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">{"Modul & Kata Kunci"}</div>
            </Link>
            <Link href="/t-d11b" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Hari Libur</div>
            </Link>
            <button type="button" className="w-[119px] shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px] text-left">
              <div className="text-[14px] text-primary font-bold whitespace-nowrap">Template WA</div>
            </button>
            <button type="button" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start text-left">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Status WAHA</div>
            </button>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[20px] items-start max-xl:flex-col">
            <div className="w-[300px] shrink-0 h-fit flex flex-col gap-[4px] items-start max-w-full">
              <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                <div className="text-[13px] text-ink font-bold whitespace-nowrap">Tiket dibuat</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                  <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">Grup</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center rounded-[8px]">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap">Tiket diklasifikasi</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Japri</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center rounded-[8px]">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap">Butuh info (NEED_INFO)</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Japri</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center rounded-[8px]">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap">Balasan baru</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Japri</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center rounded-[8px]">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap">MoU siap ditandatangani</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Japri</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center rounded-[8px]">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap">Reminder sign MoU</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Japri</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center rounded-[8px]">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap">Kartu di-assign</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Japri</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center rounded-[8px]">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap">Siap UAT</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Japri</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center rounded-[8px]">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap">Release dipublish</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Grup + Japri</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center rounded-[8px]">
                <div className="text-[13px] text-ink font-medium whitespace-nowrap">Ringkasan harian 08.00</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Japri</div>
                </div>
              </div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[16px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center flex-wrap">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Template: Tiket dibuat (Grup)</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[2px] p-[3px] items-start bg-line-2 rounded-[8px]">
                  <div className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start bg-surface rounded-[6px]">
                    <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Indonesia</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start rounded-[6px]">
                    <div className="text-[12px] text-ink-3 font-semibold whitespace-nowrap">English</div>
                  </div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[8px] items-center">
                  <Switch defaultChecked label="English" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
                <div className="flex-1 h-fit flex flex-col gap-[8px] items-start max-xl:w-full min-w-0">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Isi pesan</div>
                  <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] p-[14px] items-start bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <div className="text-[13px] text-ink font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">{"*Tiket Baru* {no_tiket}"}</div>
                    <div className="text-[13px] text-ink font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">{"Modul : {modul}"}</div>
                    <div className="text-[13px] text-ink font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">{"Judul : {judul}"}</div>
                    <div className="text-[13px] text-ink font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">{"Dari : {pelapor} ({organisasi})"}</div>
                    <div className="text-[13px] text-ink font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">{"Urgensi: {urgensi}"}</div>
                    <div className="text-[13px] text-ink font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap" />
                    <div className="text-[13px] text-ink font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">{"Lihat: {link}"}</div>
                  </div>
                  <div className="w-fit h-fit shrink-0 flex gap-[6px] items-start">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">{"{no_tiket}"}</div>
                    </div>
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">{"{judul}"}</div>
                    </div>
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">{"{modul}"}</div>
                    </div>
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">{"{pelapor}"}</div>
                    </div>
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">{"{link}"}</div>
                    </div>
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">{"{urgensi}"}</div>
                    </div>
                  </div>
                </div>
                <div className="w-[300px] shrink-0 h-fit flex flex-col gap-[8px] items-start max-xl:w-full max-w-full">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Pratinjau</div>
                  <div className="w-full h-fit shrink-0 flex flex-col p-[14px] items-start bg-[#E7DDD3] rounded-[12px]">
                    <div className="w-full h-fit shrink-0 flex flex-col gap-[3px] py-[8px] px-[10px] items-start bg-surface rounded-[0px_10px_10px_10px]">
                      <div className="text-[12px] text-[#0F766E] font-bold whitespace-nowrap">Citius PMS</div>
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Tiket Baru C-2612/0014</div>
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Modul : SLP</div>
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Judul : Ubah flow approval SLP</div>
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Dari : Budi (HRGA DSSP)</div>
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Urgensi: Normal</div>
                      <div className="text-[12px] text-[#2563EB] font-normal whitespace-nowrap">pms.citius.id/t/C-2612-0014</div>
                      <div className="text-[10px] text-ink-2 font-normal whitespace-nowrap">14:30 ✓✓</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
                <ToastButton message={"Pesan tes WhatsApp dikirim"} description={"Cek WhatsApp Anda dalam 1 menit."} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                  <SendIcon className="size-[14px] shrink-0 text-ink" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Kirim tes ke nomor saya</div>
                </ToastButton>
                <ToastButton message={"Template WA disimpan"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px] text-left">
                  <div className="text-[13px] text-white font-semibold whitespace-nowrap">Simpan template</div>
                </ToastButton>
              </div>
            </div>
            <div className="w-[340px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                  <SmartphoneIcon className="size-[16px] shrink-0 text-ink-2" />
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">Status WAHA</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-success-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                    <div className="text-[12px] text-success-dark font-semibold whitespace-nowrap">Connected</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Nomor pengirim</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">62811-0000-9090</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Grup Support</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">DSSP Support (12 anggota)</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Rate limit</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">1 pesan / 3 detik</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Jam kirim reminder</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">08.00–17.00 WIB</div>
                </div>
                <ToastButton message={"QR baru siap dipindai"} className="w-full h-fit shrink-0 flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                  <RefreshCwIcon className="size-[14px] shrink-0 text-ink" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Scan ulang QR</div>
                </ToastButton>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Outbox (100 pesan terakhir)</div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="text-[11px] text-ink-3 font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">14:30</div>
                  <div className="text-[12px] leading-[18px] flex-1 text-ink font-normal">Grup · Tiket baru C-2612/0031</div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                    <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">sent</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="text-[11px] text-ink-3 font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">14:10</div>
                  <div className="text-[12px] leading-[18px] flex-1 text-ink font-normal">Japri Andi · MoU siap</div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                    <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">sent</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="text-[11px] text-ink-3 font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">13:52</div>
                  <div className="text-[12px] leading-[18px] flex-1 text-ink font-normal">Japri Fajar · Tugas baru</div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">failed → retry 2/3</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="text-[11px] text-ink-3 font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">13:40</div>
                  <div className="text-[12px] leading-[18px] flex-1 text-ink font-normal">Japri Rina · Siap UAT</div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                    <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">sent</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="text-[11px] text-ink-3 font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">13:20</div>
                  <div className="text-[12px] leading-[18px] flex-1 text-ink font-normal">Japri Reza · Tiket baru</div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">queued</div>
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
