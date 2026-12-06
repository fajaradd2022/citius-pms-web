import Link from "next/link";
import { BellIcon, BriefcaseIcon, ChartNoAxesColumnIcon, ChevronDownIcon, ChevronRightIcon, CircleCheckIcon, ClipboardCheckIcon, CoinsIcon, EllipsisVerticalIcon, FilePenLineIcon, FlagIcon, HourglassIcon, InboxIcon, KanbanIcon, LayoutGridIcon, ListChecksIcon, RocketIcon, SearchIcon, ShieldCheckIcon, SlidersHorizontalIcon, SquareKanbanIcon, TimerIcon, TriangleAlertIcon, ZapIcon } from "lucide-react";
import { TimTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * T-M14 · Dashboard Tim v2 (ref)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node i7KYIf), 390x1128 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM14DashboardTimV2Ref() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[6px] px-[16px] pb-[12px] items-center">
        {/* Avatar */}
        <div className="size-[42px] shrink-0 flex justify-center items-center bg-primary rounded-full">
          <div className="text-[14px] text-white font-bold whitespace-nowrap">DM</div>
        </div>
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Halo, Dimas</div>
          <div className="w-fit h-fit shrink-0 flex gap-[4px] items-center">
            <BriefcaseIcon className="size-[13px] shrink-0 text-primary" />
            <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">Developer · Tim Citius</div>
            <ChevronDownIcon className="size-[13px] shrink-0 text-ink-2" />
          </div>
        </div>
        {/* Header Btn bell */}
        <Link href="/t-m16" aria-label="Notifikasi" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <BellIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
          <div className="size-[9px] absolute left-[23px] top-[9px] bg-primary outline-[2px] outline-white outline-offset-[-1px] rounded-[50%] z-1" />
        </Link>
        {/* Header Btn more */}
        <Link href="/t-m08" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </Link>
      </div>
      {/* Search Wrap */}
      <div className="w-full h-fit shrink-0 flex px-[16px] pb-[16px] items-start">
        {/* Search Bar */}
        <div className="flex-1 h-[46px] flex gap-[10px] pr-[8px] pl-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0">
          <SearchIcon className="size-[18px] shrink-0 text-ink-3" />
          <div className="text-[14px] flex-1 text-ink-3 font-normal">Cari tiket, kartu, atau MoU</div>
          <div className="size-[32px] shrink-0 flex justify-center items-center bg-line-2 rounded-[8px]">
            <SlidersHorizontalIcon className="size-[16px] shrink-0 text-ink" />
          </div>
        </div>
      </div>
      {/* Hero Wrap */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] px-[16px] pb-[20px] items-center">
        {/* Hero Banner */}
        <div className="w-full h-[196px] shrink-0 [background-image:linear-gradient(72.459deg,_#B91C1C_9.399%,_#DC2626_58.12%,_#EF4444_90.601%)] bg-no-repeat bg-[length:100%_100%] rounded-[18px] overflow-hidden relative">
          <div className="size-[210px] absolute left-[200px] top-[-30px] bg-surface/8 rounded-[50%] z-0" />
          <div className="size-[110px] absolute left-[250px] top-[20px] bg-surface/12 rounded-[50%] z-1" />
          <div className="size-[66px] shadow-[0px_8px_20px_#7F1D1D40] absolute left-[272px] top-[42px] flex justify-center items-center bg-surface rounded-full z-2">
            <TimerIcon className="size-[32px] shrink-0 text-primary" />
          </div>
          <div className="w-full h-fit absolute left-[18px] top-[18px] flex flex-col gap-[6px] items-start z-3">
            <div className="text-[12px] text-[#FECACA] font-semibold whitespace-nowrap">SLA hampir lewat</div>
            <div className="text-[22px] leading-[25px] text-white font-extrabold tracking-[-0.4px] whitespace-nowrap">
              3 tiket perlu
              <br />
              respon segera.
            </div>
            <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
              <CircleCheckIcon className="size-[13px] shrink-0 text-[#FECACA]" />
              <div className="text-[12px] text-white font-normal whitespace-nowrap">C-2612/0031 sisa 12 menit</div>
            </div>
            <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
              <CircleCheckIcon className="size-[13px] shrink-0 text-[#FECACA]" />
              <div className="text-[12px] text-white font-normal whitespace-nowrap">2 tiket baru belum direspon</div>
            </div>
          </div>
          <div className="w-full h-fit absolute left-[18px] top-[146px] flex gap-[8px] items-start z-4 flex-wrap">
            <button type="button" className="flex-1 h-[36px] flex gap-[6px] justify-center items-center bg-surface rounded-full text-left min-w-0">
              <ZapIcon className="size-[15px] shrink-0 text-primary" />
              <div className="text-[13px] text-primary font-bold whitespace-nowrap">Respon Sekarang</div>
            </button>
            <button type="button" className="flex-1 h-[36px] flex gap-[6px] justify-center items-center outline-[1.2px] outline-white/70 outline-offset-[-0.6px] rounded-full text-left min-w-0">
              <KanbanIcon className="size-[15px] shrink-0 text-white" />
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">Buka Board</div>
            </button>
          </div>
        </div>
        {/* Carousel Dots */}
        <div className="w-fit h-fit shrink-0 flex gap-[5px] items-center">
          <div className="w-[18px] shrink-0 h-[6px] bg-primary rounded-full" />
          <div className="size-[6px] shrink-0 bg-line rounded-[50%]" />
          <div className="size-[6px] shrink-0 bg-line rounded-[50%]" />
        </div>
      </div>
      {/* Menu Cepat Section */}
      <button type="button" className="w-full h-fit shrink-0 flex flex-col gap-[12px] pb-[22px] items-start text-left">
        {/* Menu Cepat Head */}
        <div className="w-full h-fit shrink-0 flex px-[16px] items-center">
          <div className="text-[16px] flex-1 text-ink font-bold">Menu Cepat</div>
          <div className="w-fit shrink-0 h-fit flex gap-[2px] items-center">
            <div className="text-[13px] text-primary font-semibold whitespace-nowrap">Atur</div>
            <ChevronRightIcon className="size-[14px] shrink-0 text-primary" />
          </div>
        </div>
        {/* Menu Grid */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] px-[16px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[7px] items-center min-w-0">
              <div className="w-full h-[64px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px] relative">
                <InboxIcon className="size-[24px] shrink-0 relative z-0 text-primary" />
                <div className="w-fit h-[18px] absolute left-[52px] top-[6px] flex px-[6px] justify-center items-center bg-primary outline-[2px] outline-white outline-offset-[-1px] rounded-full z-1">
                  <div className="text-[10px] text-white font-bold whitespace-nowrap">4</div>
                </div>
              </div>
              <div className="text-[11px] leading-[14px] w-full text-ink font-medium text-center">Tiket Baru</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[7px] items-center min-w-0">
              <div className="w-full h-[64px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
                <ListChecksIcon className="size-[24px] shrink-0 text-primary" />
              </div>
              <div className="text-[11px] leading-[14px] w-full text-ink font-medium text-center">Tugas Saya</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[7px] items-center min-w-0">
              <div className="w-full h-[64px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
                <KanbanIcon className="size-[24px] shrink-0 text-primary" />
              </div>
              <div className="text-[11px] leading-[14px] w-full text-ink font-medium text-center">Board</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[7px] items-center min-w-0">
              <div className="w-full h-[64px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
                <FilePenLineIcon className="size-[24px] shrink-0 text-primary" />
              </div>
              <div className="text-[11px] leading-[14px] w-full text-ink font-medium text-center">Daftar MoU</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[7px] items-center min-w-0">
              <div className="w-full h-[64px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
                <CoinsIcon className="size-[24px] shrink-0 text-primary" />
              </div>
              <div className="text-[11px] leading-[14px] w-full text-ink font-medium text-center">Kredit Mandays</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[7px] items-center min-w-0">
              <div className="w-full h-[64px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
                <RocketIcon className="size-[24px] shrink-0 text-primary" />
              </div>
              <div className="text-[11px] leading-[14px] w-full text-ink font-medium text-center">Release</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[7px] items-center min-w-0">
              <div className="w-full h-[64px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
                <ChartNoAxesColumnIcon className="size-[24px] shrink-0 text-primary" />
              </div>
              <div className="text-[11px] leading-[14px] w-full text-ink font-medium text-center">Laporan SLA</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[7px] items-center min-w-0">
              <div className="w-full h-[64px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
                <LayoutGridIcon className="size-[24px] shrink-0 text-primary" />
              </div>
              <div className="text-[11px] leading-[14px] w-full text-ink font-medium text-center">Lainnya</div>
            </div>
          </div>
        </div>
      </button>
      {/* Perlu Perhatian Section */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pb-[22px] items-start">
        {/* Perlu perhatian Head */}
        <div className="w-full h-fit shrink-0 flex px-[16px] items-center">
          <div className="text-[16px] flex-1 text-ink font-bold">Perlu perhatian</div>
          <div className="w-fit shrink-0 h-fit flex gap-[2px] items-center">
            <div className="text-[13px] text-primary font-semibold whitespace-nowrap">Lihat semua</div>
            <ChevronRightIcon className="size-[14px] shrink-0 text-primary" />
          </div>
        </div>
        {/* Attention Carousel */}
        <div className="w-full h-fit shrink-0 flex gap-[12px] px-[16px] items-start overflow-hidden overflow-x-auto no-scrollbar snap-x min-w-0 max-w-full">
          <Link href="/t-m05" className="w-[232px] shrink-0 h-fit flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px] overflow-hidden snap-start">
            <div className="w-full h-[86px] shrink-0 bg-primary-tint relative">
              <div className="size-[120px] absolute left-[140px] top-[-20px] bg-surface/40 rounded-[50%] z-0" />
              <div className="size-[48px] absolute left-[170px] top-[18px] flex justify-center items-center bg-surface rounded-full z-1">
                <TimerIcon className="size-[22px] shrink-0 text-primary" />
              </div>
              <div className="w-fit h-[22px] absolute left-[12px] top-[12px] flex px-[8px] items-center bg-primary rounded-[6px] z-2">
                <div className="text-[11px] text-white font-bold whitespace-nowrap">Kritis</div>
              </div>
              <div className="text-[12px] absolute left-[12px] top-[52px] text-danger-dark font-semibold whitespace-nowrap z-3">C-2612/0031</div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[12px] items-start">
              <div className="text-[14px] w-full text-ink font-bold">Respon awal · Canteen</div>
              <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                  <HourglassIcon className="size-[13px] shrink-0 text-ink-2" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Sisa 12 mnt</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                  <FlagIcon className="size-[13px] shrink-0 text-ink-2" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">NEW</div>
                </div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[5px] items-center">
                <ShieldCheckIcon className="size-[13px] shrink-0 text-success" />
                <div className="text-[11px] text-success-dark font-medium whitespace-nowrap">SLA respon 1 jam kerja</div>
              </div>
              <div className="w-full h-fit shrink-0 flex pt-[4px] items-center">
                <div className="text-[11px] flex-1 text-ink-3 font-normal">Ketuk untuk detail</div>
                <div className="w-fit shrink-0 h-[30px] flex px-[14px] justify-center items-center bg-primary rounded-[8px]">
                  <div className="text-[12px] text-white font-bold whitespace-nowrap">Respon</div>
                </div>
              </div>
            </div>
          </Link>
          <div className="w-[232px] shrink-0 h-fit flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px] overflow-hidden snap-start">
            <div className="w-full h-[86px] shrink-0 bg-warning-tint relative">
              <div className="size-[120px] absolute left-[140px] top-[-20px] bg-surface/40 rounded-[50%] z-0" />
              <div className="size-[48px] absolute left-[170px] top-[18px] flex justify-center items-center bg-surface rounded-full z-1">
                <FilePenLineIcon className="size-[22px] shrink-0 text-warning" />
              </div>
              <div className="w-fit h-[22px] absolute left-[12px] top-[12px] flex px-[8px] items-center bg-warning rounded-[6px] z-2">
                <div className="text-[11px] text-white font-bold whitespace-nowrap">MoU</div>
              </div>
              <div className="text-[12px] absolute left-[12px] top-[52px] text-warning-dark font-semibold whitespace-nowrap z-3">MOU-2612-0008</div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[12px] items-start">
              <div className="text-[14px] w-full text-ink font-bold">Mandays belum diisi L3</div>
              <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                  <HourglassIcon className="size-[13px] shrink-0 text-ink-2" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Hari ini</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                  <FlagIcon className="size-[13px] shrink-0 text-ink-2" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">2 CR</div>
                </div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[5px] items-center">
                <ShieldCheckIcon className="size-[13px] shrink-0 text-success" />
                <div className="text-[11px] text-success-dark font-medium whitespace-nowrap">Butuh estimasi Dev</div>
              </div>
              <div className="w-full h-fit shrink-0 flex pt-[4px] items-center">
                <div className="text-[11px] flex-1 text-ink-3 font-normal">Ketuk untuk detail</div>
                <button type="button" className="w-fit shrink-0 h-[30px] flex px-[14px] justify-center items-center bg-primary rounded-[8px] text-left">
                  <div className="text-[12px] text-white font-bold whitespace-nowrap">Isi</div>
                </button>
              </div>
            </div>
          </div>
          <Link href="/t-m05" className="w-[232px] shrink-0 h-fit flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px] overflow-hidden snap-start">
            <div className="w-full h-[86px] shrink-0 bg-info-tint relative">
              <div className="size-[120px] absolute left-[140px] top-[-20px] bg-surface/40 rounded-[50%] z-0" />
              <div className="size-[48px] absolute left-[170px] top-[18px] flex justify-center items-center bg-surface rounded-full z-1">
                <ClipboardCheckIcon className="size-[22px] shrink-0 text-info" />
              </div>
              <div className="w-fit h-[22px] absolute left-[12px] top-[12px] flex px-[8px] items-center bg-info rounded-[6px] z-2">
                <div className="text-[11px] text-white font-bold whitespace-nowrap">UAT</div>
              </div>
              <div className="text-[12px] absolute left-[12px] top-[52px] text-info-dark font-semibold whitespace-nowrap z-3">C-2612/0019</div>
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[12px] items-start">
              <div className="text-[14px] w-full text-ink font-bold">UAT · Car Request</div>
              <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                  <HourglassIcon className="size-[13px] shrink-0 text-ink-2" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Sisa 2 HK</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                  <FlagIcon className="size-[13px] shrink-0 text-ink-2" />
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Customer</div>
                </div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[5px] items-center">
                <ShieldCheckIcon className="size-[13px] shrink-0 text-success" />
                <div className="text-[11px] text-success-dark font-medium whitespace-nowrap">Menunggu customer</div>
              </div>
              <div className="w-full h-fit shrink-0 flex pt-[4px] items-center">
                <div className="text-[11px] flex-1 text-ink-3 font-normal">Ketuk untuk detail</div>
                <div className="w-fit shrink-0 h-[30px] flex px-[14px] justify-center items-center bg-primary rounded-[8px]">
                  <div className="text-[12px] text-white font-bold whitespace-nowrap">Ingatkan</div>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>
      {/* Ringkasan Wrap */}
      <div className="w-full h-fit shrink-0 flex px-[16px] pb-[16px] items-start">
        {/* Ringkasan Strip */}
        <div className="flex-1 h-fit flex py-[14px] px-[6px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px] min-w-0 flex-wrap">
          <div className="flex-1 h-[73px] flex flex-col gap-[4px] items-center border-r border-line-2 -mr-[0.5px] w-[87px] min-w-0">
            <div className="size-[34px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-full">
              <InboxIcon className="size-[16px] shrink-0 text-ink-2" />
            </div>
            <div className="text-[15px] text-warning-dark font-bold whitespace-nowrap">4</div>
            <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Tiket baru</div>
          </div>
          <div className="flex-1 h-[73px] flex flex-col gap-[4px] items-center border-r border-line-2 -mr-[0.5px] w-[87px] min-w-0">
            <div className="size-[34px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-full">
              <TriangleAlertIcon className="size-[16px] shrink-0 text-ink-2" />
            </div>
            <div className="text-[15px] text-primary font-bold whitespace-nowrap">3</div>
            <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">SLA kritis</div>
          </div>
          <div className="flex-1 h-[73px] flex flex-col gap-[4px] items-center border-r border-line-2 -mr-[0.5px] w-[87px] min-w-0">
            <div className="size-[34px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-full">
              <SquareKanbanIcon className="size-[16px] shrink-0 text-ink-2" />
            </div>
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">12</div>
            <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Kartu aktif</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-center min-w-0">
            <div className="size-[34px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-full">
              <CoinsIcon className="size-[16px] shrink-0 text-ink-2" />
            </div>
            <div className="text-[15px] text-success-dark font-bold whitespace-nowrap">28 md</div>
            <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Kredit sisa</div>
          </div>
        </div>
      </div>
      <TimTabBar active="Dashboard" />
    </div>
  );
}
