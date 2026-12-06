import { ArrowLeftIcon, CalendarIcon, EllipsisIcon, SendIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";

/**
 * T-M15 · Detail MoU (isi mandays)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node NcXil), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM15DetailMoUIsiMandays() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">MOU-2612-0008</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Draft · revisi 0</div>
        </div>
        {/* Header Btn ellipsis */}
        <DialogTrigger dialog="ticket-actions" aria-label="Menu lainnya" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <EllipsisIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </DialogTrigger>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex items-start">
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Jumlah CR</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">2</div>
          </div>
          <div className="w-full h-fit shrink-0 flex items-start">
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Total mandays</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">2 md + (menunggu)</div>
          </div>
          <div className="w-full h-fit shrink-0 flex items-start">
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Penandatangan</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">PIC DSSP (≤ 5 md)</div>
          </div>
          <div className="w-full h-fit shrink-0 flex items-start">
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Saldo tersedia</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">28 md</div>
          </div>
        </div>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">C-2612/0033</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Lengkap</div>
            </div>
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">ATK – Tambah approval Finance</div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Mandays</div>
              </div>
              <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                <input type="text" defaultValue={"2"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
              </label>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Jadwal</div>
              </div>
              <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
                <input type="text" defaultValue={"10–11 Des"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
              </label>
            </div>
          </div>
        </div>
        {/* Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline-[1.5px] outline-warning outline-offset-[-0.75px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
            <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">C-2612/0035</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
              <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
              <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Perlu diisi L3</div>
            </div>
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">Training – Laporan per departemen</div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Mandays</div>
              </div>
              <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-[10px]">
                <div className="text-[14px] text-ink-3 font-normal whitespace-nowrap">0</div>
              </div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
              <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Jadwal</div>
              </div>
              <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
                <input type="text" placeholder={"Pilih tanggal"} aria-label={"Pilih tanggal"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
              </label>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
      {/* Sticky Footer */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[107.5px] shrink-0 flex flex-col gap-[6px] pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px]">
        {/* Button Kirim ke Customer */}
        <DialogTrigger dialog="kirim-mou" className="w-full h-[48px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
          <SendIcon className="size-[16px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Kirim ke Customer</div>
        </DialogTrigger>
        <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{"Aktif setelah semua mandays & jadwal diisi."}</div>
      </div>
    </div>
  );
}
