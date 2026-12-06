import Link from "next/link";
import { ArrowUpDownIcon, EyeIcon, FilePenLineIcon, FileTextIcon, PackageIcon, PencilIcon, PlusIcon, RocketIcon, Trash2Icon, WalletIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * T-D09a · Daftar Release (Tim)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node NvaLR), 1440x729 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD09aDaftarReleaseTim() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Release" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Release" subtitle="Dokumen Version Release ke production" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <PackageIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Tiket menunggu rilis</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">4</div>
              <div className="text-[12px] text-warning-dark font-medium whitespace-nowrap">UAT OK · siap dimasukkan</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <FilePenLineIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Release draft</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">1</div>
              <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">Baseline v1.2</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <RocketIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Dipublish bulan ini</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">1</div>
              <div className="text-[12px] text-success font-medium whitespace-nowrap">Baseline v1.1 · 3 tiket</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <WalletIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Kredit dipotong (CONSUME)</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">8 md</div>
              <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">dari rilis bulan ini</div>
            </div>
          </div>
          <ChoiceGroup defaultIndex={0} className="w-full h-fit shrink-0 flex gap-[8px] items-center overflow-x-auto no-scrollbar max-w-full min-w-0 flex-wrap">
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua · 6</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Draft · 1</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Dipublish · 5</div>
            </button>
            <div className="flex-1 h-[1px] flex items-start" />
            <Link href="/t-d09" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
              <PlusIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Buat Release</div>
            </Link>
          </ChoiceGroup>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1128px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">VERSI</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TANGGAL RILIS</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">RINGKASAN</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TIKET</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MANDAYS</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">DIBUAT</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">STATUS</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
            </div>
            <Link href="/t-d09" className="w-full min-w-[1128px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">Baseline v1.2</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">12-12-2026</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">{"Perbaikan Helpdesk IT, Car Request & halaman HR"}</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Rencana rilis</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">3 tiket</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">2 Bug · 1 CR</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2 md</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sari</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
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
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
              </div>
            </Link>
            <Link href="/t-d09" className="w-full min-w-[1128px] h-[60.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">Baseline v1.1</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">28-11-2026</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">{"Perbaikan Helpdesk IT, Overtime & Website"}</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Dipublish oleh Sari</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">3 tiket</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">1 Bug · 2 CR</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">8 md</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sari</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Dipublish</div>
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
            <Link href="/t-d09" className="w-full min-w-[1128px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">Baseline v1.0.3</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">14-11-2026</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Hotfix approval Leave Permit</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Dipublish oleh Sari</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">1 tiket</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">1 Bug</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sari</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Dipublish</div>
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
            <Link href="/t-d09" className="w-full min-w-[1128px] h-[60.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">Baseline v1.0.2</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">01-11-2026</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tambah laporan Training per divisi</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Dipublish oleh Sari</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">2 tiket</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">2 CR</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">5 md</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sari</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Dipublish</div>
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
            <TablePagination summary="Menampilkan 1–4 dari 6 data" pageCount={2} />
          </div>
        </div>
      </div>
    </div>
  );
}
