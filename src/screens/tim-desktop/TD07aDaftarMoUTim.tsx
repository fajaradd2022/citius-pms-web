import Link from "next/link";
import { ArrowUpDownIcon, CircleCheckIcon, EyeIcon, FilePenLineIcon, FileTextIcon, PencilIcon, PlusIcon, SignatureIcon, TimerIcon, Trash2Icon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * T-D07a · Daftar MoU (Tim)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node dg00E), 1680x789 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD07aDaftarMoUTim() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="MoU" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="MoU" subtitle="Semua MoU multi-CR · PT DSSP Power Sumsel" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <ChoiceGroup defaultIndex={0} className="w-full h-fit shrink-0 flex gap-[8px] items-center overflow-x-auto no-scrollbar max-w-full min-w-0 flex-wrap">
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua · 12</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Draft · 2</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Menunggu TTD · 1</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Revisi / Sengketa · 1</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Menunggu Kredit · 0</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Disetujui · 8</div>
            </button>
            <div className="flex-1 h-[1px] flex items-start" />
            <Link href="/t-d07" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
              <PlusIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Buat MoU</div>
            </Link>
          </ChoiceGroup>
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <FilePenLineIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Draft</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">2</div>
              <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">1 menunggu mandays L3</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <SignatureIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Menunggu tanda tangan</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">1</div>
              <div className="text-[12px] text-warning-dark font-medium whitespace-nowrap">Batas 12-12-2026</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <CircleCheckIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Disetujui bulan ini</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">4</div>
              <div className="text-[12px] text-success font-medium whitespace-nowrap">10 md · 7 CR</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <TimerIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">SLA penyusunan (≤ 3 HK)</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">100%</div>
              <div className="text-[12px] text-success font-medium whitespace-nowrap">3/3 tepat waktu</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1368px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NO. MOU</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TANGGAL</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TIKET CR</div>
              </div>
              <div className="w-[80px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JML CR</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TOTAL MD</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">PENANDATANGAN</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">DIBUAT</div>
              </div>
              <div className="w-[190px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">STATUS</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
            </div>
            <Link href="/t-d07" className="w-full min-w-[1368px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">MOU-2612-0007</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">05-12-2026</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">C-2612/0018, 0022, 0026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Overtime · Leave Permit · SLP</div>
              </div>
              <div className="w-[80px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">3</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">6 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Approver DSSP</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sari</div>
              </div>
              <div className="w-[190px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Menunggu TTD</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
              </div>
            </Link>
            <Link href="/t-d07" className="w-full min-w-[1368px] h-[60.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">MOU-2612-0008</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">05-12-2026</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">C-2612/0033, 0035</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">ATK · Training</div>
              </div>
              <div className="w-[80px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2 md + ?</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">PIC DSSP</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sari</div>
              </div>
              <div className="w-[190px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Draft</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
              </div>
            </Link>
            <Link href="/t-d07" className="w-full min-w-[1368px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">MOU-2612-0006</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">04-12-2026</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">C-2612/0017</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Medical</div>
              </div>
              <div className="w-[80px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">1</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">3 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">PIC DSSP</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sari</div>
              </div>
              <div className="w-[190px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-purple-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-[#5B21B6] rounded-[50%]" />
                  <div className="text-[11px] text-[#5B21B6] font-semibold whitespace-nowrap">Revisi ke-1</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
              </div>
            </Link>
            <Link href="/t-d07" className="w-full min-w-[1368px] h-[60.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">MOU-2612-0002</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">04-12-2026</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">C-2612/0006, 0014</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Website · SLP</div>
              </div>
              <div className="w-[80px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">4 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">PIC DSSP</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sari</div>
              </div>
              <div className="w-[190px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Disetujui</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/t-d07" className="w-full min-w-[1368px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">MOU-2611-0011</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">20-11-2026</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">C-2611/0049, 0051, 0058</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Overtime · Car Request · ATK</div>
              </div>
              <div className="w-[80px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">3</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">8 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Approver DSSP</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sari</div>
              </div>
              <div className="w-[190px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Disetujui</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            </div>
            <TablePagination summary="Menampilkan 1–5 dari 12 data" pageCount={3} />
          </div>
        </div>
      </div>
    </div>
  );
}
