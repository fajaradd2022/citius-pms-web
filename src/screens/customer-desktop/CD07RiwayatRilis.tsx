import { ChevronRightIcon, DownloadIcon, RocketIcon } from "lucide-react";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-D07 · Riwayat Rilis
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node fDXoR), 1440x787 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD07RiwayatRilis() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="Rilis" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Riwayat Rilis" subtitle="Dokumen Version Release yang sudah dipublish" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
            <div className="w-[400px] shrink-0 h-fit flex flex-col gap-[10px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex gap-[14px] p-[16px] items-center bg-surface outline-[1.5px] outline-primary outline-offset-[-0.75px] rounded-[12px] max-w-full">
                <div className="size-[40px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[10px]">
                  <RocketIcon className="size-[18px] shrink-0 text-primary" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">Baseline v1.1</div>
                  <div className="text-[12px] text-ink-2 font-normal">28 Nov 2026 · 5 tiket · 3 CR · 2 Bug</div>
                </div>
                <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[14px] p-[16px] items-center outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="size-[40px] shrink-0 flex justify-center items-center bg-line-2 rounded-[10px]">
                  <RocketIcon className="size-[18px] shrink-0 text-ink-2" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">Baseline v1.0.2</div>
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">14 Nov 2026 · 3 tiket · 3 Bug</div>
                </div>
                <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[14px] p-[16px] items-center outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <div className="size-[40px] shrink-0 flex justify-center items-center bg-line-2 rounded-[10px]">
                  <RocketIcon className="size-[18px] shrink-0 text-ink-2" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">Baseline v1.0.1</div>
                  <div className="text-[12px] text-ink-2 font-normal">31 Okt 2026 · 4 tiket · 1 CR · 3 Bug</div>
                </div>
                <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[14px] p-[16px] items-center outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <div className="size-[40px] shrink-0 flex justify-center items-center bg-line-2 rounded-[10px]">
                  <RocketIcon className="size-[18px] shrink-0 text-ink-2" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">Baseline v1.0</div>
                  <div className="text-[12px] text-ink-2 font-normal">1 Okt 2026 · Go-live Intraweb DSSP</div>
                </div>
                <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
              </div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[18px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-start max-w-full">
                <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                  <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[4px] px-[10px] items-center bg-success-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                    <div className="text-[12px] text-success-dark font-semibold whitespace-nowrap">Published</div>
                  </div>
                  <div className="text-[24px] text-ink font-bold whitespace-nowrap">Baseline v1.1</div>
                  <div className="text-[13px] text-ink-2 font-normal">Dipublish 28 Nov 2026 16:30 WIB oleh Sari Rahma (Tim Citius)</div>
                </div>
                <ToastButton message={"Mengunduh Release Doc (PDF)…"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
                  <DownloadIcon className="size-[16px] shrink-0 text-white" />
                  <div className="text-[14px] text-white font-semibold whitespace-nowrap">Unduh Release Doc</div>
                </ToastButton>
              </div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">Rilis ini berisi perbaikan Helpdesk IT dan Overtime, serta perubahan banner Website dan laporan HR. Kredit CR dipotong final saat rilis dipublish.</div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-start flex-wrap">
                <div className="flex-1 h-fit flex flex-col gap-[4px] p-[14px] items-start bg-canvas rounded-[10px]">
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Tiket</div>
                  <div className="text-[20px] text-ink font-bold whitespace-nowrap">5</div>
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[4px] p-[14px] items-start bg-canvas rounded-[10px]">
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">CR</div>
                  <div className="text-[20px] text-ink font-bold whitespace-nowrap">3</div>
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[4px] p-[14px] items-start bg-canvas rounded-[10px]">
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Bug fix</div>
                  <div className="text-[20px] text-ink font-bold whitespace-nowrap">2</div>
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[4px] p-[14px] items-start bg-canvas rounded-[10px]">
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Kredit terpotong</div>
                  <div className="text-[20px] text-ink font-bold whitespace-nowrap">5 md</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
                <div data-table-scroll className="w-full overflow-x-auto">
                <div className="w-full min-w-[664px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
                  <div className="w-[112px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NO. TIKET</div>
                  </div>
                  <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JUDUL</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JENIS</div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MD</div>
                  </div>
                  <div className="w-[180px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">CATATAN PERUBAHAN</div>
                  </div>
                </div>
                <div className="w-full min-w-[664px] h-[64.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
                  <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">C-2611/0041</div>
                  </div>
                  <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                    <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Ubah banner halaman beranda</div>
                    <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Website · MOU-2611-0003</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                      <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                    </div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">1 md</div>
                  </div>
                  <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Banner baru + link pengumuman</div>
                  </div>
                </div>
                <div className="w-full min-w-[664px] h-[64.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
                  <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">C-2611/0044</div>
                  </div>
                  <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                    <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Laporan lembur per departemen</div>
                    <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Overtime · MOU-2611-0003</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                      <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                    </div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2 md</div>
                  </div>
                  <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Filter departemen di laporan</div>
                  </div>
                </div>
                <div className="w-full min-w-[664px] h-[64.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
                  <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">C-2611/0047</div>
                  </div>
                  <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                    <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Approval HR saat atasan cuti</div>
                    <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Leave Permit · MOU-2611-0005</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                      <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                    </div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2 md</div>
                  </div>
                  <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Delegasi approval otomatis</div>
                  </div>
                </div>
                <div className="w-full min-w-[664px] h-[64.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
                  <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">C-2611/0049</div>
                  </div>
                  <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                    <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Email notifikasi tidak terkirim</div>
                    <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Helpdesk IT</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                      <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                      <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                    </div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
                  </div>
                  <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Perbaikan konfigurasi SMTP</div>
                  </div>
                </div>
                <div className="w-full min-w-[664px] h-[64.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
                  <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">C-2611/0052</div>
                  </div>
                  <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                    <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Total jam lembur salah dihitung</div>
                    <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Overtime</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                      <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                      <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                    </div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
                  </div>
                  <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Pembulatan menit lembur</div>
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
