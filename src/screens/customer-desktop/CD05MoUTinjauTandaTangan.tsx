import { CalendarDaysIcon, CircleCheckIcon, Clock3Icon, DownloadIcon, LayersIcon, PenLineIcon, ThumbsDownIcon, TimerIcon, WalletIcon } from "lucide-react";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-D05 · MoU – Tinjau & Tanda Tangan
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node XFbmR), 1440x1115 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD05MoUTinjauTandaTangan() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="MoU" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar
          breadcrumb="MoU / Detail"
          title="MOU-2612-0007"
          actions={
            <>
              <ToastButton message={"Mengunduh PDF…"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                <DownloadIcon className="size-[14px] shrink-0 text-ink" />
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Unduh PDF</div>
              </ToastButton>
            </>
          }
        />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[18px] items-center bg-warning-tint outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[12px] max-w-full">
            <Clock3Icon className="size-[20px] shrink-0 text-warning-dark" />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
              <div className="text-[14px] text-warning-dark font-bold">Menunggu persetujuan Anda · batas 12 Des 2026 (sisa 5 HK)</div>
              <div className="text-[13px] text-[#A16207] font-normal">Total MoU di atas 5 mandays, jadi MoU ini ditandatangani oleh Approver DSSP. Jika tidak dijawab sampai batas waktu, tiket di dalamnya otomatis ditutup.</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[24px] items-end max-w-full">
            <div className="flex-1 h-fit flex flex-col gap-[8px] items-start">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Menunggu Persetujuan Anda</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-line-2 rounded-full">
                  <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">Revisi 1</div>
                </div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.4px]">{"Perubahan Approval & Laporan HR – Desember 2026"}</div>
              <div className="text-[13px] text-ink-2 font-normal">Disusun oleh Sari Rahma (Tim Citius) · dikirim 05-12-2026 14:10 WIB</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                <LayersIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Jumlah CR</div>
              </div>
              <div className="text-[24px] text-ink font-bold whitespace-nowrap">3</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">tiket</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                <TimerIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Total mandays</div>
              </div>
              <div className="text-[24px] text-ink font-bold whitespace-nowrap">6 md</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">2 + 1 + 3</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Jadwal</div>
              </div>
              <div className="text-[24px] text-ink font-bold whitespace-nowrap">9–23 Des</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">2026 · 11 HK</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                <WalletIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Saldo setelah MoU</div>
              </div>
              <div className="text-[24px] text-ink font-bold whitespace-nowrap">22 md</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">dari 28 md</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1136px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NO. TIKET</div>
              </div>
              <div className="w-[260px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{"JUDUL & MODUL"}</div>
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">RUANG LINGKUP</div>
              </div>
              <div className="w-[220px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">DI LUAR LINGKUP</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MANDAYS</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JADWAL</div>
              </div>
            </div>
            <div className="w-full min-w-[1136px] h-[76.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">C-2612/0026</div>
              </div>
              <div className="w-[260px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tampilkan sisa saldo SLP di form pengajuan</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">SLP</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Tampilkan sisa saldo SLP karyawan beserta riwayat pemakaian di form pengajuan.</div>
              </div>
              <div className="w-[220px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Perubahan rumus saldo</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">2 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">09–11 Des 2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">3 HK</div>
              </div>
            </div>
            <div className="w-full min-w-[1136px] h-[76.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">C-2612/0018</div>
              </div>
              <div className="w-[260px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tambah kolom NIK di laporan Overtime</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Overtime</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{"Tambah kolom NIK pada laporan & export Excel Overtime."}</div>
              </div>
              <div className="w-[220px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Laporan modul lain</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">1 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">12 Des 2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">1 HK</div>
              </div>
            </div>
            <div className="w-full min-w-[1136px] h-[76.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">C-2612/0022</div>
              </div>
              <div className="w-[260px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Ubah aturan saldo Leave Permit</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Leave Permit</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Saldo Leave Permit dihitung pro-rata per bulan masuk kerja; tampilkan sisa saldo di form.</div>
              </div>
              <div className="w-[220px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Migrasi saldo tahun lalu</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">3 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">15–19 Des 2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">5 HK</div>
              </div>
            </div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[12px] items-center bg-canvas flex-wrap">
              <div className="text-[14px] text-ink font-bold whitespace-nowrap">Total</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[16px] text-ink font-bold whitespace-nowrap">6 mandays</div>
              <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">· 9–23 Des 2026</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="text-[15px] text-ink font-bold whitespace-nowrap">Kredit mandays</div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Saldo tersedia saat ini</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">28 md</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Total MoU ini</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[13px] text-primary font-semibold whitespace-nowrap">− 6 md</div>
              </div>
              <div className="w-full h-[1px] shrink-0 bg-line" />
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Perkiraan sisa setelah rilis</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">22 md</div>
              </div>
              <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Mandays MoU tetap terhitung di saldo tersedia, dan baru dipotong saat rilis dipublish.</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[10px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="text-[15px] text-ink font-bold whitespace-nowrap">{"Syarat & ketentuan"}</div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
                <div className="text-[13px] leading-[19px] flex-1 text-ink-2 font-normal">UAT maksimal 5 hari kerja setelah tiket siap dicek; jika tidak dijawab dianggap OK.</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
                <div className="text-[13px] leading-[19px] flex-1 text-ink-2 font-normal">CR bisa dibatalkan selama tahap MoU tanpa potong kredit.</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
                <div className="text-[13px] leading-[19px] flex-1 text-ink-2 font-normal">Setelah Under Development, CR tidak bisa dibatalkan — hanya Tutup CR dengan potong kredit sesuai MoU.</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
                <div className="text-[13px] leading-[19px] flex-1 text-ink-2 font-normal">{"Persetujuan dengan klik tombol tercatat lengkap: user, waktu, IP, perangkat & hash dokumen."}</div>
              </div>
            </div>
          </div>
        </div>
        {/* Sticky Action Bar */}
        <div className="w-[1200px] h-[80.5px] shrink-0 flex gap-[12px] py-[16px] px-[32px] items-center bg-surface border-t border-line -mt-[0.5px] max-w-full">
          <div className="w-fit h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[14px] text-ink font-semibold">Keputusan berlaku untuk seluruh MoU (3 CR)</div>
            <div className="text-[12px] text-ink-2 font-normal">{"Tidak setuju? Sebutkan alasan & item yang dimaksud."}</div>
          </div>
          <div className="flex-1 h-[1px] flex items-start" />
          <DialogTrigger dialog="tidak-setuju-mou" className="w-fit shrink-0 h-[48px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
            <ThumbsDownIcon className="size-[16px] shrink-0 text-ink" />
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Tidak Setuju</div>
          </DialogTrigger>
          <DialogTrigger dialog="setujui-mou" className="w-fit shrink-0 h-[48px] flex gap-[8px] py-[14px] px-[24px] justify-center items-center bg-primary rounded-[10px]">
            <PenLineIcon className="size-[18px] shrink-0 text-white" />
            <div className="text-[16px] text-white font-semibold whitespace-nowrap">{"Setujui & Tanda Tangani"}</div>
          </DialogTrigger>
        </div>
      </div>
    </div>
  );
}
