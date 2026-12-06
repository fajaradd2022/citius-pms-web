import Link from "next/link";
import { ArrowUpDownIcon, EyeIcon, FilePenLineIcon, FileTextIcon, FunnelIcon, LightbulbIcon, PaperclipIcon, PencilIcon, PlusIcon, RocketIcon, Trash2Icon, UploadIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { Checkbox, ChoiceGroup } from "@/components/ui/controls";

/**
 * T-D02 · Inbox Tiket (15 kolom + aksi massal)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node kYPDf), 2720x939 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD02InboxTiket15KolomAksiMassal() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Inbox Tiket" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Inbox Tiket" subtitle="31 tiket aktif · urut: butuh tindakan lalu terbaru" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] p-[24px] items-start">
          <ChoiceGroup defaultIndex={0} className="w-full h-fit shrink-0 flex gap-[8px] items-center overflow-x-auto no-scrollbar max-w-full min-w-0 flex-wrap">
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Semua aktif</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">31</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Belum direspon</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">2</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Level L1</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">9</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Level L2</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">7</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Level L3 (Kanban)</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">12</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">SLA ≤ 20%</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">3</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Menunggu customer</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">10</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Selesai</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">236</div>
            </button>
            <div className="flex-1 h-[1px] flex items-start" />
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <FunnelIcon className="size-[16px] shrink-0 text-ink" />
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Filter</div>
            </button>
            <Link href="/c-d02" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
              <PlusIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Buat Tiket (atas nama customer)</div>
            </Link>
          </ChoiceGroup>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar updatedAt="Diperbarui 14:30" searchWidth={320}
              actions={
                <>
                  <Link href="/c-d10" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <UploadIcon className="size-[14px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Import</div>
                  </Link>
                  <div className="w-fit shrink-0 h-fit flex gap-[8px] pt-[4px] pr-[4px] pb-[4px] pl-[12px] items-center bg-primary-tint rounded-[10px]">
                    <div className="text-[12px] text-primary-hover font-bold whitespace-nowrap">2 tiket CR dipilih</div>
                    <Link href="/t-d07" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px]">
                      <FilePenLineIcon className="size-[14px] shrink-0 text-white" />
                      <div className="text-[13px] text-white font-semibold whitespace-nowrap">Buat MoU dari terpilih</div>
                    </Link>
                    <Link href="/t-d09" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                      <RocketIcon className="size-[14px] shrink-0 text-ink" />
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Buat Release dari terpilih</div>
                    </Link>
                  </div>
                </>
              }
            />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[2424px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <Checkbox size={18} label="Buat Release dari terpilih" />
              </div>
              <div className="w-[112px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NO. TIKET</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TGL / JAM</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[104px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MODUL</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JUDUL TIKET</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">DESKRIPSI MASALAH</div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">HASIL DIHARAPKAN</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">ACUAN BASELINE / CR</div>
              </div>
              <div className="w-[60px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">LAMP.</div>
              </div>
              <div className="w-[124px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">STATUS RESPON</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">STATUS TIKET</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">CATATAN TINDAK LANJUT</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">UPDATE TERAKHIR</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">KLASIFIKASI</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">ANALISIS DEVELOPER</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
            </div>
            <Link href="/t-d03" className="w-full min-w-[2424px] h-[68.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox size={18} label="AKSI" />
              </div>
              <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0018</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">05-12-2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">10:12 WIB</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Overtime</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tambah kolom NIK di laporan Overtime</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Budi Santoso</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Laporan Overtime belum ada NIK, HR perlu untuk payroll</div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{"Kolom NIK di laporan & export Excel"}</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">MOU-2612-0007</div>
              </div>
              <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">2</div>
              </div>
              <div className="w-[124px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Tepat Waktu</div>
                </div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">MOU_WAITING_SIGN</div>
                </div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">MoU dikirim ke Approver</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">05-12 14:10 · Sari</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] justify-center items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                </div>
                <div className="text-[11px] text-success font-semibold whitespace-nowrap">final</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Tambah field nik di query report_overtime; ±1 md</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[6px]">
                  <LightbulbIcon className="size-[14px] shrink-0 text-[#A16207]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/t-d03" className="w-full min-w-[2424px] h-[68.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox size={18} />
              </div>
              <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0027</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">05-12-2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">09:40 WIB</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Medical</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Cara input klaim kacamata di modul Medical</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Budi Santoso</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Bagaimana input klaim kacamata, menu tidak ketemu</div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Panduan langkah input klaim</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">1</div>
              </div>
              <div className="w-[124px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Tepat Waktu</div>
                </div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">NEED_INFO</div>
                </div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Ditanya via WA japri, menunggu screenshot</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">05-12 11:30 · Reza</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] justify-center items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                  <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">Pertanyaan</div>
                </div>
                <div className="text-[11px] text-ink-3 font-semibold whitespace-nowrap">awal</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">—</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[6px]">
                  <LightbulbIcon className="size-[14px] shrink-0 text-[#A16207]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/t-d03" className="w-full min-w-[2424px] h-[68.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox size={18} />
              </div>
              <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0025</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">04-12-2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">15:22 WIB</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Car Request</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tombol Submit tidak bisa diklik di form Car Request</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Rina Oktavia</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{"Klik Submit tidak ada respon di Chrome & Edge"}</div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{"Submit berhasil & masuk approval"}</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Baseline v1.0 – Car Req §2.1</div>
              </div>
              <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">3</div>
              </div>
              <div className="w-[124px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Tepat Waktu</div>
                </div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">UAT</div>
                </div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Sudah di UAT, menunggu cek customer</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">05-12 13:40 · Reza</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] justify-center items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                </div>
                <div className="text-[11px] text-success font-semibold whitespace-nowrap">final</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Validasi JS form error saat field opsional kosong</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[6px]">
                  <LightbulbIcon className="size-[14px] shrink-0 text-[#A16207]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/t-d03" className="w-full min-w-[2424px] h-[68.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox size={18} />
              </div>
              <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0014</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">03-12-2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">08:51 WIB</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">SLP</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">SLP – Ubah flow approval SLP</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Budi Santoso</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{"Approval langsung ke HR tanpa atasan & Dept Head"}</div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Atasan → Dept Head → HR</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Baseline v1.0 – SLP §3.2</div>
              </div>
              <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">2</div>
              </div>
              <div className="w-[124px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#FFEDD5] rounded-full">
                  <div className="size-[6px] shrink-0 bg-[#9A3412] rounded-[50%]" />
                  <div className="text-[11px] text-[#9A3412] font-semibold whitespace-nowrap">Terlambat</div>
                </div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#E0E7FF] rounded-full">
                  <div className="size-[6px] shrink-0 bg-navy rounded-[50%]" />
                  <div className="text-[11px] text-navy font-semibold whitespace-nowrap">IN_DEVELOPMENT</div>
                </div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Dikerjakan Dimas, target 11 Des</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">05-12 17:28 · Reza</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] justify-center items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                </div>
                <div className="text-[11px] text-success font-semibold whitespace-nowrap">final</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{"Ubah workflow approval_slp & seed dept head"}</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[6px]">
                  <LightbulbIcon className="size-[14px] shrink-0 text-[#A16207]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/t-d03" className="w-full min-w-[2424px] h-[68.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox size={18} />
              </div>
              <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0029</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">05-12-2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">13:05 WIB</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Training</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Error saat export sertifikat Training ke PDF</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Rina Oktavia</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Export sertifikat error 500</div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Sertifikat bisa diunduh PDF</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Baseline v1.0 – Training §4</div>
              </div>
              <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">1</div>
              </div>
              <div className="w-[124px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Tepat Waktu</div>
                </div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">TRIAGE</div>
                </div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Dicek L1, eskalasi ke L2</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">05-12 13:20 · Reza</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] justify-center items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                </div>
                <div className="text-[11px] text-ink-3 font-semibold whitespace-nowrap">awal</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{"Timeout generate PDF > 30 dtk; pakai queue"}</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[6px]">
                  <LightbulbIcon className="size-[14px] shrink-0 text-[#A16207]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/t-d03" className="w-full min-w-[2424px] h-[68.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox size={18} />
              </div>
              <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0031</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">05-12-2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">14:30 WIB</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Canteen</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tambah menu vegetarian di master Canteen</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Dewi Lestari</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Menu vegetarian belum ada di pilihan</div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Menu vegetarian tersedia</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <PaperclipIcon className="size-[14px] shrink-0 text-ink-3" />
                <div className="text-[13px] text-ink-3 font-normal whitespace-nowrap">0</div>
              </div>
              <div className="w-[124px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Belum Direspon</div>
                </div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">NEW</div>
                </div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">—</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">05-12 14:30 · Sistem</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] justify-center items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-purple-tint rounded-full">
                  <div className="text-[11px] text-[#5B21B6] font-semibold whitespace-nowrap">Data Master</div>
                </div>
                <div className="text-[11px] text-ink-3 font-semibold whitespace-nowrap">awal</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">—</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[6px]">
                  <LightbulbIcon className="size-[14px] shrink-0 text-[#A16207]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/t-d03" className="w-full min-w-[2424px] h-[68.5px] shrink-0 flex items-start bg-[#FFF7F7] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox defaultChecked size={18} />
              </div>
              <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0033</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">05-12-2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">08:02 WIB</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">ATK</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tambah approval Finance di Consumable/ATK</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Dewi Lestari</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{"Pengajuan ATK > 1 jt perlu approval Finance"}</div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{"Approval Finance untuk > 1 jt"}</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <PaperclipIcon className="size-[14px] shrink-0 text-ink-3" />
                <div className="text-[13px] text-ink-3 font-normal whitespace-nowrap">0</div>
              </div>
              <div className="w-[124px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Tepat Waktu</div>
                </div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">MOU_DRAFTING</div>
                </div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Menunggu bobot mandays L3</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">05-12 09:15 · Sari</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] justify-center items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                </div>
                <div className="text-[11px] text-success font-semibold whitespace-nowrap">final</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Tambah step approval role FINANCE</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[6px]">
                  <LightbulbIcon className="size-[14px] shrink-0 text-[#A16207]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/t-d03" className="w-full min-w-[2424px] h-[68.5px] shrink-0 flex items-start bg-[#FFF7F7] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox defaultChecked size={18} />
              </div>
              <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0035</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">04-12-2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">10:44 WIB</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Training</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Ubah format laporan Training per departemen</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Rina Oktavia</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Laporan Training perlu grouping departemen</div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Laporan per departemen + subtotal</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">1</div>
              </div>
              <div className="w-[124px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Tepat Waktu</div>
                </div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">MOU_DRAFTING</div>
                </div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Menunggu bobot mandays L3</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">04-12 16:00 · Sari</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] justify-center items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                </div>
                <div className="text-[11px] text-success font-semibold whitespace-nowrap">final</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Query group by department_id</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[6px]">
                  <LightbulbIcon className="size-[14px] shrink-0 text-[#A16207]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            <Link href="/t-d03" className="w-full min-w-[2424px] h-[68.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox size={18} />
              </div>
              <div className="w-[112px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0009</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">01-12-2026</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">16:02 WIB</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Helpdesk IT</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Notifikasi email Helpdesk tidak terkirim</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Andi Wijaya</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Email notifikasi tiket Helpdesk tidak terkirim</div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Email terkirim ke requester</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Baseline v1.0 – Helpdesk §5</div>
              </div>
              <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">2</div>
              </div>
              <div className="w-[124px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Tepat Waktu</div>
                </div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#ECFCCB] rounded-full">
                  <div className="size-[6px] shrink-0 bg-[#3F6212] rounded-[50%]" />
                  <div className="text-[11px] text-[#3F6212] font-semibold whitespace-nowrap">READY_RELEASE</div>
                </div>
              </div>
              <div className="w-[180px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Masuk rilis v1.2</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">03-12 10:00 · Dimas</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] justify-center items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                </div>
                <div className="text-[11px] text-success font-semibold whitespace-nowrap">final</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">SMTP credential expired</div>
              </div>
              <div className="w-[176px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px]">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[6px]">
                  <LightbulbIcon className="size-[14px] shrink-0 text-[#A16207]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px]">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </div>
              </div>
            </Link>
            </div>
            <TablePagination summary="Menampilkan 1–9 dari 31 data" pageCount={4} />
          </div>
        </div>
      </div>
    </div>
  );
}
