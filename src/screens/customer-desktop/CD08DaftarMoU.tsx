import Link from "next/link";
import { ArrowUpDownIcon, EyeIcon, FileTextIcon } from "lucide-react";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * C-D08 · Daftar MoU
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node PXKsS), 1440x582 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD08DaftarMoU() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="MoU" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="MoU" subtitle="Penawaran perubahan (CR) yang perlu & sudah Anda setujui" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
          <ChoiceGroup defaultIndex={0} className="w-fit h-fit shrink-0 flex gap-[8px] items-start overflow-x-auto no-scrollbar max-w-full min-w-0">
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Menunggu persetujuan · 1</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Disetujui · 6</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Tidak disetujui · 1</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Kedaluwarsa · 0</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua · 8</div>
            </button>
          </ChoiceGroup>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1136px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NO. MOU</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TANGGAL</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JUMLAH CR</div>
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TIKET</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TOTAL MD</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">PENANDATANGAN</div>
              </div>
              <div className="w-[230px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">STATUS</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
            </div>
            <Link href="/c-d05" className="w-full min-w-[1136px] h-[60.5px] shrink-0 flex items-start bg-[#FFF7F7] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">MOU-2612-0007</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">05-12-2026</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">3 CR</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">C-2612/0018; C-2612/0022; C-2612/0026</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">6 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Approver</div>
              </div>
              <div className="w-[230px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Menunggu Persetujuan Anda</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/c-d05" className="w-full min-w-[1136px] h-[60.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">MOU-2611-0005</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">20-11-2026</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">1 CR</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">C-2611/0047</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">2 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">PIC</div>
              </div>
              <div className="w-[230px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Disetujui</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/c-d05" className="w-full min-w-[1136px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">MOU-2611-0004</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">18-11-2026</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2 CR</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">C-2611/0042; C-2611/0043</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">7 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Approver</div>
              </div>
              <div className="w-[230px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Tidak disetujui</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/c-d05" className="w-full min-w-[1136px] h-[60.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">MOU-2611-0003</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">10-11-2026</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2 CR</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">C-2611/0041; C-2611/0044</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">3 md</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">PIC</div>
              </div>
              <div className="w-[230px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Disetujui</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            </div>
            <TablePagination summary="Menampilkan 1–4 dari 8 data" pageCount={2} />
          </div>
        </div>
      </div>
    </div>
  );
}
