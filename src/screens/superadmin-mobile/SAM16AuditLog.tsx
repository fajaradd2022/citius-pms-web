import { ArrowLeftIcon, ArrowRightIcon, FunnelIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * SA-M16 · Audit Log
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node JYpJu), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM16AuditLog() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Audit Log</div>
        </div>
        {/* Header Btn funnel */}
        <button type="button" aria-label="Filter" className="size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative text-left">
          <FunnelIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </button>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Group  */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <div className="w-full h-[59.5px] shrink-0 flex flex-col gap-[4px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex items-center">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Batas UAT</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12 14:02</div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">4 HK</div>
                <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-primary font-bold whitespace-nowrap">5 HK</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Rudi</div>
              </div>
            </div>
            <div className="w-full h-[59.5px] shrink-0 flex flex-col gap-[4px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex items-center">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Saldo awal kredit</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12 09:10</div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">35 md</div>
                <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-primary font-bold whitespace-nowrap">40 md</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Rudi</div>
              </div>
            </div>
            <div className="w-full h-[59.5px] shrink-0 flex flex-col gap-[4px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex items-center">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">API key "Dashboard BI DSSP"</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">04-12 16:44</div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">—</div>
                <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-primary font-bold whitespace-nowrap">dibuat</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Rudi</div>
              </div>
            </div>
            <div className="w-full h-[59.5px] shrink-0 flex flex-col gap-[4px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex items-center">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Respon awal</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">03-12 08:15</div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">2 jam</div>
                <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-primary font-bold whitespace-nowrap">1 jam</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Rudi</div>
              </div>
            </div>
            <div className="w-full h-[59.5px] shrink-0 flex flex-col gap-[4px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex items-center">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">TOPUP periode Des 2026</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">01-12 07:00</div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">—</div>
                <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-primary font-bold whitespace-nowrap">+40 md</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Sistem</div>
              </div>
            </div>
            <div className="w-full h-[59.5px] shrink-0 flex flex-col gap-[4px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-full h-fit shrink-0 flex items-center">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">User Dewi Lestari</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">28-11 11:20</div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Aktif</div>
                <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-primary font-bold whitespace-nowrap">Nonaktif</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Rudi</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
