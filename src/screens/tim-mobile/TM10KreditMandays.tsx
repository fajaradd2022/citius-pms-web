import { ArrowLeftIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * T-M10 · Kredit Mandays
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node B64CX), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM10KreditMandays() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Kredit Mandays</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Desember 2026 · bulanan</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Credit Hero */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[16px] items-start bg-navy rounded-[14px]">
          <div className="text-[12px] text-[#BFDBFE] font-normal whitespace-nowrap">Saldo tersedia</div>
          <div className="w-fit h-fit shrink-0 flex gap-[6px] items-end">
            <div className="text-[36px] text-white font-bold whitespace-nowrap">28</div>
            <div className="text-[14px] text-[#BFDBFE] font-normal whitespace-nowrap">/ 40 md</div>
          </div>
          <div className="w-full h-[6px] shrink-0 flex items-start bg-surface/20 rounded-full">
            <div className="w-[100px] shrink-0 h-[6px] bg-primary-soft rounded-full" />
          </div>
          <div className="text-[12px] text-info-tint font-normal whitespace-nowrap">Terpakai 12 md dari total 40 md</div>
        </div>
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">Riwayat transaksi</div>
        {/* Group  */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[61.5px] shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">CONSUME</div>
                  </div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">C-2611/0058 · CR dihentikan</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-end">
                <div className="text-[14px] text-danger-dark font-bold whitespace-nowrap">−4</div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">28 md</div>
              </div>
            </div>
            <div className="w-full h-[61.5px] shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">LEPAS ALOKASI</div>
                  </div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">C-2612/0021 · CR dibatalkan</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-end">
                <div className="text-[14px] text-ink-3 font-bold whitespace-nowrap">—</div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">32 md</div>
              </div>
            </div>
            <div className="w-full h-[61.5px] shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">CONSUME</div>
                  </div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Baseline v1.1 · 3 CR</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-end">
                <div className="text-[14px] text-danger-dark font-bold whitespace-nowrap">−8</div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">32 md</div>
              </div>
            </div>
            <div className="w-full h-[61.5px] shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                    <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">ALOKASI MoU</div>
                  </div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">04-12</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">MOU-2612-0002 · 4 md</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-end">
                <div className="text-[14px] text-ink-3 font-bold whitespace-nowrap">—</div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">40 md</div>
              </div>
            </div>
            <div className="w-full h-[61.5px] shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                    <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">TOPUP</div>
                  </div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">01-12</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Saldo awal Des 2026</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-end">
                <div className="text-[14px] text-success-dark font-bold whitespace-nowrap">+40</div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">40 md</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
