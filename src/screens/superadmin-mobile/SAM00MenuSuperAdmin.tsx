import Link from "next/link";
import { BellIcon, CalendarIcon, ChartColumnIcon, ChevronRightIcon, DatabaseIcon, EllipsisVerticalIcon, FilePenLineIcon, HistoryIcon, KanbanIcon, LayoutDashboardIcon, ListChecksIcon, LogOutIcon, MessageCircleIcon, RocketIcon, SettingsIcon, SquareCheckIcon, TicketIcon, TimerIcon, UserRoundIcon, WalletIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * SA-M00 · Menu ⋮ (Super Admin)
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node EuvQE), 390x898 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM00MenuSuperAdmin() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* Greeting Header */}
      <div className="w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[20px] pb-[4px] items-center relative z-1">
        {/* Greeting */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Jumat, 5 Des 2026</div>
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">Halo, Rudi</div>
        </div>
        {/* Icon Button bell */}
        <Link href="/t-m16" aria-label="Notifikasi" className="size-[40px] shrink-0 flex justify-center items-center rounded-full">
          <BellIcon className="size-[18px] shrink-0 text-ink-2" />
        </Link>
        {/* Avatar DM */}
        <div className="size-[40px] shrink-0 flex justify-center items-center bg-purple rounded-full">
          <div className="text-[15px] text-white font-semibold whitespace-nowrap">RH</div>
        </div>
        {/* Icon Button ellipsis-vertical */}
        <BackButton aria-label="Menu lainnya" className="size-[40px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <EllipsisVerticalIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start relative z-2">
        {/* Summary */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
          <div className="flex-1 h-fit flex flex-col gap-[2px] p-[12px] items-start bg-info-tint rounded-[12px] min-w-0">
            <div className="text-[22px] text-info-dark font-bold whitespace-nowrap">3</div>
            <div className="text-[12px] text-info-dark font-semibold whitespace-nowrap">Hari ini</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[2px] p-[12px] items-start bg-primary-tint rounded-[12px] min-w-0">
            <div className="text-[22px] text-danger-dark font-bold whitespace-nowrap">1</div>
            <div className="text-[12px] text-danger-dark font-semibold whitespace-nowrap">Terlambat</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[2px] p-[12px] items-start bg-purple-tint rounded-[12px] min-w-0">
            <div className="text-[22px] text-[#5B21B6] font-bold whitespace-nowrap">2</div>
            <div className="text-[12px] text-[#5B21B6] font-semibold whitespace-nowrap">Review</div>
          </div>
        </div>
        {/* Segment */}
        <div className="w-full h-fit shrink-0 flex gap-[4px] p-[4px] items-start bg-line-2 rounded-[12px] flex-wrap">
          <div className="flex-1 h-[34px] flex justify-center items-center bg-surface rounded-[9px] min-w-0">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Aktif · 5</div>
          </div>
          <div className="flex-1 h-[34px] flex justify-center items-center rounded-[9px] min-w-0">
            <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Review · 2</div>
          </div>
          <div className="flex-1 h-[34px] flex justify-center items-center rounded-[9px] min-w-0">
            <div className="text-[13px] text-ink-2 font-medium whitespace-nowrap">Selesai</div>
          </div>
        </div>
        {/* Head Terlambat */}
        <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
          <div className="text-[16px] text-ink font-bold whitespace-nowrap">Terlambat</div>
          <div className="flex-1 h-[1px] flex items-start" />
        </div>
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
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">RH</div>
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
        {/* Head Hari ini */}
        <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
          <div className="text-[16px] text-ink font-bold whitespace-nowrap">Hari ini</div>
          <div className="flex-1 h-[1px] flex items-start" />
        </div>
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
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">RH</div>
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
        {/* Card C-2612/0019 */}
        <Link href="/t-m05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
          <div className="w-full h-[157px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
            <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">HR</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
            </div>
            <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Tambah kolom NIK di export karyawan</div>
            <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
              <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
              <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0019</div>
              <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">· 1 md</div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
              <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">0/3</div>
              </div>
              <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                <div className="w-0 shrink-0 h-[4px] bg-info rounded-full" />
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">RH</div>
                </div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">05 Des</div>
              </div>
            </div>
          </div>
        </Link>
      </div>
      <button type="button" className="w-full h-fit shrink-0 flex pt-[8px] px-[16px] pb-[20px] items-start relative z-3 text-left">
        {/* Tab Bar */}
        <div className="flex-1 h-[60px] [filter:drop-shadow(0px_6px_10px_#1118271A)] flex p-[5px] items-start bg-surface/90 outline outline-line outline-offset-[-0.5px] rounded-full min-w-0 flex-wrap">
          <div className="flex-1 h-full flex flex-col gap-[2px] justify-center items-center rounded-full min-w-0">
            <LayoutDashboardIcon className="size-[20px] shrink-0 text-ink-2" />
            <div className="text-[11px] text-ink-2 font-medium whitespace-nowrap">Dashboard</div>
          </div>
          <div className="flex-1 h-full flex flex-col gap-[2px] justify-center items-center bg-primary-tint rounded-full min-w-0">
            <ListChecksIcon className="size-[20px] shrink-0 text-primary" />
            <div className="text-[11px] text-primary font-bold whitespace-nowrap">Tugas</div>
          </div>
          <div className="flex-1 h-full flex flex-col gap-[2px] justify-center items-center rounded-full min-w-0">
            <TicketIcon className="size-[20px] shrink-0 text-ink-2" />
            <div className="text-[11px] text-ink-2 font-medium whitespace-nowrap">Tiket</div>
          </div>
          <div className="flex-1 h-full flex flex-col gap-[2px] justify-center items-center rounded-full min-w-0">
            <KanbanIcon className="size-[20px] shrink-0 text-ink-2" />
            <div className="text-[11px] text-ink-2 font-medium whitespace-nowrap">Board</div>
          </div>
        </div>
      </button>
      <div className="w-full h-[898px] absolute left-0 top-0 flex items-start bg-ink/30 z-4" />
      {/* Kebab Menu */}
      <div className="w-[260px] h-fit [filter:drop-shadow(0px_12px_16px_#11182740)] absolute right-[12px] top-[100px] flex flex-col py-[6px] items-start bg-surface rounded-[14px] z-5 origin-top-right animate-pop-in">
        {/* Item Akun */}
        <Link href="/t-m07" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center">
          <UserRoundIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] text-ink font-medium whitespace-nowrap">Akun</div>
        </Link>
        {/* Item MoU */}
        <Link href="/t-m09" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center">
          <FilePenLineIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] text-ink font-medium whitespace-nowrap">MoU</div>
          <div className="flex-1 h-[1px] flex items-start" />
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
            <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">3</div>
          </div>
        </Link>
        {/* Item Kredit Mandays */}
        <Link href="/t-m10" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center">
          <WalletIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] text-ink font-medium whitespace-nowrap">Kredit Mandays</div>
        </Link>
        {/* Item Release */}
        <Link href="/t-m11" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center">
          <RocketIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] text-ink font-medium whitespace-nowrap">Release</div>
        </Link>
        {/* Item Laporan */}
        <Link href="/t-m13" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center">
          <ChartColumnIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] text-ink font-medium whitespace-nowrap">Laporan</div>
        </Link>
        <div className="w-full h-[1px] shrink-0 bg-line-2" />
        {/* Section SUPER ADMIN */}
        <div className="w-full h-fit shrink-0 flex pt-[10px] px-[16px] pb-[4px] items-start">
          <div className="text-[11px] text-ink-3 font-bold tracking-[0.4px] whitespace-nowrap">SUPER ADMIN</div>
        </div>
        {/* Item Master Data */}
        <Link href="/sa-m01" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center">
          <DatabaseIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] text-ink font-medium whitespace-nowrap">Master Data</div>
          <div className="flex-1 h-[1px] flex items-start" />
          <ChevronRightIcon className="size-[15px] shrink-0 text-ink-3" />
        </Link>
        {/* Item Pengaturan */}
        <Link href="/sa-m06" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center bg-primary-tint">
          <SettingsIcon className="size-[18px] shrink-0 text-primary" />
          <div className="text-[14px] text-primary-hover font-bold whitespace-nowrap">Pengaturan</div>
          <div className="flex-1 h-[1px] flex items-start" />
          <ChevronRightIcon className="size-[15px] shrink-0 text-ink-3" />
        </Link>
        {/* Item Audit Log */}
        <Link href="/sa-m16" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center">
          <HistoryIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] text-ink font-medium whitespace-nowrap">Audit Log</div>
        </Link>
        <div className="w-full h-[1px] shrink-0 bg-line-2" />
        {/* Item Keluar */}
        <Link href="/c-m01" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center">
          <LogOutIcon className="size-[18px] shrink-0 text-primary" />
          <div className="text-[14px] text-primary font-medium whitespace-nowrap">Keluar</div>
        </Link>
      </div>
    </div>
  );
}
