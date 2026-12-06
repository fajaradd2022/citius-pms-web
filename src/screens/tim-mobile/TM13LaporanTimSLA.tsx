import { ArrowLeftIcon, CircleCheckIcon, Clock3Icon, FileSpreadsheetIcon, TicketIcon, TimerIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-M13 · Laporan Tim (SLA)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node v1MCb9), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM13LaporanTimSLA() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Laporan</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Desember 2026 · khusus Tim Citius</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* KPI Row */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
          <div className="flex-1 h-fit flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <TimerIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Respon awal tepat waktu</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">96%</div>
            <div className="text-[12px] text-success font-medium whitespace-nowrap">22/23 tiket</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <Clock3Icon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Rata-rata respon</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">18 mnt</div>
            <div className="text-[12px] text-success font-medium whitespace-nowrap">−6 mnt dari Nov</div>
          </div>
        </div>
        {/* KPI Row */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
          <div className="flex-1 h-fit flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <TicketIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Tiket masuk</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">23</div>
            <div className="text-[12px] text-success font-medium whitespace-nowrap">+4 dari Nov</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <CircleCheckIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Selesai</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">14</div>
            <div className="text-[12px] text-success font-medium whitespace-nowrap">61%</div>
          </div>
        </div>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">Kepatuhan SLA</div>
            <div className="flex-1 h-[1px] flex items-start" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[5px] items-start">
            <div className="w-full h-fit shrink-0 flex items-start">
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Respon awal</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[12px] text-success-dark font-bold whitespace-nowrap">22/23 · 96%</div>
            </div>
            <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
              <div className="w-full shrink-0 h-[6px] bg-success rounded-full" />
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[5px] items-start">
            <div className="w-full h-fit shrink-0 flex items-start">
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Klasifikasi</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[12px] text-success-dark font-bold whitespace-nowrap">21/23 · 91%</div>
            </div>
            <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
              <div className="w-[291px] shrink-0 h-[6px] bg-success rounded-full" />
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[5px] items-start">
            <div className="w-full h-fit shrink-0 flex items-start">
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Penyusunan MoU</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[12px] text-success-dark font-bold whitespace-nowrap">3/3 · 100%</div>
            </div>
            <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
              <div className="w-full shrink-0 h-[6px] bg-success rounded-full" />
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[5px] items-start">
            <div className="w-full h-fit shrink-0 flex items-start">
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Bug Kritis</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[12px] text-success-dark font-bold whitespace-nowrap">2/2 · 100%</div>
            </div>
            <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
              <div className="w-full shrink-0 h-[6px] bg-success rounded-full" />
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[5px] items-start">
            <div className="w-full h-fit shrink-0 flex items-start">
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Bug Normal</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[12px] text-warning-dark font-bold whitespace-nowrap">6/7 · 86%</div>
            </div>
            <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
              <div className="w-[275px] shrink-0 h-[6px] bg-warning rounded-full" />
            </div>
          </div>
        </div>
        {/* Button Export Excel */}
        <ToastButton message={"Export Excel dimulai"} className="w-full h-[48px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-success rounded-[10px] text-left">
          <FileSpreadsheetIcon className="size-[16px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Export Excel</div>
        </ToastButton>
      </div>
    </div>
  );
}
