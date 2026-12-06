import Link from "next/link";
import { CalendarIcon, ChevronRightIcon, CircleCheckIcon, EllipsisVerticalIcon, FunnelIcon, LockIcon, MessageCircleIcon, SearchIcon, SquareCheckIcon, TicketIcon, TimerIcon } from "lucide-react";
import { TimTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * T-M04 · Board – Sheet Pindah ke…
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node L9u67s), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM04BoardSheetPindahKe() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center relative z-1">
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">Board</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Proyek: Intraweb DSSP</div>
        </div>
        {/* Header Btn funnel */}
        <button type="button" aria-label="Filter" className="size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative text-left">
          <FunnelIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </button>
        {/* Header Btn search */}
        <button type="button" aria-label="Cari" className="size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative text-left">
          <SearchIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </button>
        {/* Header Btn more */}
        <Link href="/t-m08" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Column Tabs */}
      <div className="w-full h-[36.5px] shrink-0 flex gap-[6px] px-[16px] items-start overflow-x-auto no-scrollbar border-b border-line -mb-[0.5px] overflow-hidden relative z-2">
        {/* ColTab To Do */}
        <div className="w-fit shrink-0 h-fit flex gap-[6px] p-[10px] items-center">
          <div className="size-[8px] shrink-0 bg-ink-3 rounded-[50%]" />
          <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">To Do</div>
          <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-line-2 rounded-full">
            <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">4</div>
          </div>
        </div>
        {/* ColTab In Progress */}
        <div className="w-[133px] shrink-0 h-[37px] flex gap-[6px] p-[10px] items-center border-b-[2px] border-primary -mb-[1px]">
          <div className="size-[8px] shrink-0 bg-[#2563EB] rounded-[50%]" />
          <div className="text-[13px] text-ink font-bold whitespace-nowrap">In Progress</div>
          <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-primary-tint rounded-full">
            <div className="text-[11px] text-primary font-semibold whitespace-nowrap">3</div>
          </div>
        </div>
        {/* ColTab Review/Testing */}
        <div className="w-fit shrink-0 h-fit flex gap-[6px] p-[10px] items-center">
          <div className="size-[8px] shrink-0 bg-purple rounded-[50%]" />
          <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Review/Testing</div>
          <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-line-2 rounded-full">
            <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">2</div>
          </div>
        </div>
        {/* ColTab Siap UAT */}
        <div className="w-fit shrink-0 h-fit flex gap-[6px] p-[10px] items-center">
          <div className="size-[8px] shrink-0 bg-[#D97706] rounded-[50%]" />
          <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Siap UAT</div>
          <LockIcon className="size-[12px] shrink-0 text-ink-3" />
          <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-line-2 rounded-full">
            <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">2</div>
          </div>
        </div>
        {/* ColTab Done */}
        <div className="w-fit shrink-0 h-fit flex gap-[6px] p-[10px] items-center">
          <div className="size-[8px] shrink-0 bg-success rounded-[50%]" />
          <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Done</div>
          <LockIcon className="size-[12px] shrink-0 text-ink-3" />
          <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-line-2 rounded-full">
            <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">5</div>
          </div>
        </div>
      </div>
      {/* Column Body */}
      <div className="w-full flex-1 flex flex-col gap-[12px] p-[16px] items-start bg-canvas overflow-hidden relative z-3">
        {/* Card C-2612/0014 */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
          <div className="w-full h-[157px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-[#F97316] -ml-[2px]">
            <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">SLP</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Ubah flow approval SLP</div>
            <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
              <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
              <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0014</div>
              <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">· 2 md</div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">2/4</div>
              </div>
              <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                <div className="w-[100px] shrink-0 h-[4px] bg-info rounded-full" />
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">DM</div>
                </div>
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">FJ</div>
                </div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                <MessageCircleIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">2</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">05 Des</div>
              </div>
            </div>
          </div>
        </Link>
        {/* Card C-2612/0008 */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
          <div className="w-full h-[126px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-primary -ml-[2px]">
            <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Canteen</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                <TimerIcon className="size-[12px] shrink-0 text-danger-dark" />
                <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Lewat 2h</div>
              </div>
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Laporan kantin tidak bisa di-export ke Excel</div>
            <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
              <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
              <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0008</div>
              <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">· 1 md</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">DM</div>
                </div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                <MessageCircleIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">4</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center bg-primary-tint rounded-[6px]">
                <CalendarIcon className="size-[12px] shrink-0 text-primary" />
                <div className="text-[11px] text-primary font-semibold whitespace-nowrap">03 Des</div>
              </div>
            </div>
          </div>
        </Link>
        {/* Card C-2612/0012 */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
          <div className="w-full h-[157px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
            <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Inventory</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Notifikasi stok minimum via email</div>
            <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
              <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
              <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0012</div>
              <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">· 3 md</div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">1/5</div>
              </div>
              <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                <div className="w-[40px] shrink-0 h-[4px] bg-info rounded-full" />
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#D97706] rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">NN</div>
                </div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                <MessageCircleIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">1</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">10 Des</div>
              </div>
            </div>
          </div>
        </Link>
      </div>
      <TimTabBar active="Board" />
      {/* Overlay */}
      <div className="w-full h-[844px] absolute left-0 top-0 flex flex-col justify-end items-start bg-ink/50 z-5">
        {/* Bottom Sheet */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[10px] px-[20px] pb-[32px] items-start bg-surface rounded-[20px_20px_0px_0px]">
          <div className="w-full h-fit shrink-0 flex justify-center items-start">
            <div className="w-[40px] shrink-0 h-[4px] flex items-start bg-line rounded-full" />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
            <div className="text-[18px] text-ink font-bold whitespace-nowrap">Pindah ke…</div>
            <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">C-2612/0014 · Ubah flow approval SLP</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="size-[10px] shrink-0 bg-ink-3 rounded-[50%]" />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">To Do</div>
            </div>
            <ChevronRightIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-[12px]">
            <div className="size-[10px] shrink-0 bg-[#2563EB] rounded-[50%]" />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">In Progress</div>
              <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Kolom saat ini</div>
            </div>
            <CircleCheckIcon className="size-[18px] shrink-0 text-primary" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="size-[10px] shrink-0 bg-purple rounded-[50%]" />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Review/Testing</div>
            </div>
            <ChevronRightIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="size-[10px] shrink-0 bg-[#D97706] rounded-[50%]" />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Siap UAT</div>
              <div className="text-[11px] text-warning-dark font-normal whitespace-nowrap">Wajib isi catatan UAT · Lead/PM</div>
            </div>
            <LockIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-fit shrink-0 opacity-[0.5] flex gap-[12px] py-[12px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="size-[10px] shrink-0 bg-success rounded-[50%]" />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Done</div>
              <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Terkunci · otomatis setelah rilis</div>
            </div>
            <LockIcon className="size-[18px] shrink-0 text-ink-3" />
          </div>
          <Link href="/t-m03" className="w-full h-[44px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
          </Link>
        </div>
      </div>
    </div>
  );
}
