import { ArrowLeftIcon, BellRingIcon, CalendarIcon, ChevronDownIcon, CircleCheckIcon, FileSpreadsheetIcon, LayersIcon, TicketIcon, WalletIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-M17 · Laporan Bulanan (Approver)
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node Bn9SG), 390x692 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM17LaporanBulananApprover() {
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
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Ringkasan layanan · Approver</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Filter */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
          <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
            <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[14px] text-ink font-normal whitespace-nowrap">Des 2026</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
            <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <LayersIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[14px] text-ink font-normal whitespace-nowrap">Semua modul</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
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
        {/* KPI Row */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
          <div className="flex-1 h-fit flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <BellRingIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Perlu tindakan</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">3</div>
            <div className="text-[12px] text-warning-dark font-medium whitespace-nowrap">2 MoU · 1 UAT</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <WalletIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Kredit terpakai</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">12 md</div>
            <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">28 md tersedia</div>
          </div>
        </div>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">Tiket per bulan</div>
            <div className="flex-1 h-[1px] flex items-start" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
            <div className="w-full h-[110.5px] shrink-0 flex gap-[8px] items-end border-b border-line -mb-[0.5px] flex-wrap">
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-center min-w-0">
                <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">11</div>
                <div className="w-[18px] h-fit shrink-0 flex flex-col items-start">
                  <div className="w-full h-[15px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                  <div className="w-full h-[27px] shrink-0 bg-primary" />
                </div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-center min-w-0">
                <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">15</div>
                <div className="w-[18px] h-fit shrink-0 flex flex-col items-start">
                  <div className="w-full h-[19px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                  <div className="w-full h-[38px] shrink-0 bg-primary" />
                </div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-center min-w-0">
                <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">15</div>
                <div className="w-[18px] h-fit shrink-0 flex flex-col items-start">
                  <div className="w-full h-[23px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                  <div className="w-full h-[34px] shrink-0 bg-primary" />
                </div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-center min-w-0">
                <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">19</div>
                <div className="w-[18px] h-fit shrink-0 flex flex-col items-start">
                  <div className="w-full h-[23px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                  <div className="w-full h-[50px] shrink-0 bg-primary" />
                </div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-center min-w-0">
                <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">19</div>
                <div className="w-[18px] h-fit shrink-0 flex flex-col items-start">
                  <div className="w-full h-[27px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                  <div className="w-full h-[46px] shrink-0 bg-primary" />
                </div>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-center min-w-0">
                <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">23</div>
                <div className="w-[18px] h-fit shrink-0 flex flex-col items-start">
                  <div className="w-full h-[31px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                  <div className="w-full h-[57px] shrink-0 bg-primary" />
                </div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
              <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Jul</div>
              <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Agu</div>
              <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Sep</div>
              <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Okt</div>
              <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Nov</div>
              <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Des</div>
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
