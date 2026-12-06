import Link from "next/link";
import { CheckIcon, CircleCheckIcon, CircleXIcon, FileSpreadsheetIcon, HistoryIcon, ListIcon, PencilIcon, Trash2Icon, TriangleAlertIcon, UploadIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { Checkbox } from "@/components/ui/controls";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";

/**
 * C-D10 · Import Tiket – Pratinjau & Validasi
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node IKEZc), 1680x982 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD10ImportTiketPratinjauValidasi() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="Tiket" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar
          breadcrumb="Tiket / Import"
          title="Import Tiket"
          actions={
            <>
              <Link href="/c-d03" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center rounded-[10px]">
                <HistoryIcon className="size-[14px] shrink-0 text-ink-2" />
                <div className="text-[13px] text-ink-2 font-semibold whitespace-nowrap">Riwayat batch</div>
              </Link>
            </>
          }
        />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center flex-wrap">
            <div className="w-fit shrink-0 h-fit flex gap-[10px] items-center">
              <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                <CheckIcon className="size-[14px] shrink-0 text-white" />
              </div>
              <div className="text-[14px] text-ink font-medium whitespace-nowrap">Unduh template</div>
            </div>
            <div className="flex-1 h-[2px] bg-primary" />
            <div className="w-fit shrink-0 h-fit flex gap-[10px] items-center">
              <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                <CheckIcon className="size-[14px] shrink-0 text-white" />
              </div>
              <div className="text-[14px] text-ink font-medium whitespace-nowrap">Upload file</div>
            </div>
            <div className="flex-1 h-[2px] bg-primary" />
            <div className="w-fit shrink-0 h-fit flex gap-[10px] items-center">
              <div className="size-[30px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-full">
                <div className="text-[13px] text-primary font-bold whitespace-nowrap">3</div>
              </div>
              <div className="text-[14px] text-ink font-bold whitespace-nowrap">{"Pratinjau & validasi"}</div>
            </div>
            <div className="flex-1 h-[2px] bg-line" />
            <div className="w-fit shrink-0 h-fit flex gap-[10px] items-center">
              <div className="size-[30px] shrink-0 flex justify-center items-center bg-surface outline-[2px] outline-line outline-offset-[-1px] rounded-full">
                <div className="text-[13px] text-ink-3 font-bold whitespace-nowrap">4</div>
              </div>
              <div className="text-[14px] text-ink-3 font-medium whitespace-nowrap">Hasil</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[14px] p-[16px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-success-tint rounded-[10px]">
              <FileSpreadsheetIcon className="size-[22px] shrink-0 text-[#15803D]" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">template-import-tiket-customer.xlsx</div>
              <div className="text-[12px] text-ink-2 font-normal">86 KB · diupload 14:22 · template versi customer</div>
            </div>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <UploadIcon className="size-[14px] shrink-0 text-ink" />
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ganti file</div>
            </button>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-start flex-wrap">
            <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-line-2 rounded-[12px]">
              <ListIcon className="size-[20px] shrink-0 text-ink-soft" />
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[22px] text-ink-soft font-bold whitespace-nowrap">120</div>
                <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">Total baris</div>
              </div>
            </div>
            <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-success-tint rounded-[12px]">
              <CircleCheckIcon className="size-[20px] shrink-0 text-success-dark" />
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[22px] text-success-dark font-bold whitespace-nowrap">112</div>
                <div className="text-[12px] text-success-dark font-semibold whitespace-nowrap">Valid</div>
              </div>
            </div>
            <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-warning-tint rounded-[12px]">
              <TriangleAlertIcon className="size-[20px] shrink-0 text-warning-dark" />
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[22px] text-warning-dark font-bold whitespace-nowrap">3</div>
                <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Peringatan</div>
              </div>
            </div>
            <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-primary-tint rounded-[12px]">
              <CircleXIcon className="size-[20px] shrink-0 text-danger-dark" />
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[22px] text-danger-dark font-bold whitespace-nowrap">5</div>
                <div className="text-[12px] text-danger-dark font-semibold whitespace-nowrap">Error</div>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar
              actions={
                <>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[12px] items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-full text-left">
                    <div className="text-[13px] text-primary-hover font-medium whitespace-nowrap">Semua</div>
                  </button>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap">Error</div>
                  </button>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap">Peringatan</div>
                  </button>
                </>
              }
            />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1376px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[70px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">BARIS</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">STATUS</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">PELAPOR</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MODUL</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JENIS</div>
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JUDUL TIKET</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">URGENSI</div>
              </div>
              <div className="w-[270px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">PESAN VALIDASI</div>
              </div>
              <div className="w-[96px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
            </div>
            <div className="w-full min-w-[1376px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Valid</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Budi Santoso</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">SLP</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Minta perubahan</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Tambah kolom alasan di form SLP</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Normal</div>
              </div>
              <div className="w-[270px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink-3 font-normal">—</div>
              </div>
              <div className="w-[96px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1376px] h-[60.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">3</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Valid</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Rina Oktavia</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Car Request</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Ada error</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Driver tidak muncul di pilihan</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Mendesak</div>
              </div>
              <div className="w-[270px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink-3 font-normal">—</div>
              </div>
              <div className="w-[96px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1376px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">4</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Peringatan</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">pak joko (HRGA)</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Overtime</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Tanya</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Cara approve lembur susulan</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Normal</div>
              </div>
              <div className="w-[270px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Pelapor tidak cocok dengan user → disimpan sebagai “Pelapor (eksternal)”</div>
              </div>
              <div className="w-[96px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1376px] h-[60.5px] shrink-0 flex items-start bg-[#FFF7F7] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">5</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Error</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Dewi Lestari</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">Kantin</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Minta perubahan</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Tambah menu sarapan</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Normal</div>
              </div>
              <div className="w-[270px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Modul “Kantin” tidak ada di master. Maksud Anda “Canteen”?</div>
              </div>
              <div className="w-[96px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1376px] h-[60.5px] shrink-0 flex items-start bg-[#FFF7F7] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">6</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Error</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Budi Santoso</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Leave Permit</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Minta perubahan</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-primary font-semibold">(kosong)</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Normal</div>
              </div>
              <div className="w-[270px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Judul Tiket wajib diisi</div>
              </div>
              <div className="w-[96px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1376px] h-[60.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">7</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Valid</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Andi Wijaya</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Training</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Ada error</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Sertifikat tidak bisa diunduh</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Normal</div>
              </div>
              <div className="w-[270px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink-3 font-normal">—</div>
              </div>
              <div className="w-[96px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            </div>
            <TablePagination summary="Menampilkan 1–6 dari 120 baris · filter: Semua" pageCount={20} />
          </div>
        </div>
        {/* Sticky Action Bar */}
        <div className="w-[1440px] h-[78.5px] shrink-0 flex gap-[12px] py-[16px] px-[32px] items-center bg-surface border-t border-line -mt-[0.5px] max-w-full">
          <div className="w-fit h-fit flex gap-[20px] items-center min-w-0">
            <div className="w-fit h-fit flex gap-[8px] items-center min-w-0">
              <Checkbox defaultChecked size={18} />
              <div className="text-[13px] text-ink font-normal">Kirim 1 pesan ringkasan ke grup WA</div>
            </div>
            <div className="size-[14px] shrink-0 flex gap-[6px] items-center" />
          </div>
          <div className="flex-1 h-[1px] flex items-start" />
          <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center rounded-[10px] text-left">
            <div className="text-[14px] text-ink-2 font-semibold whitespace-nowrap">Batal</div>
          </BackButton>
          <Link href="/c-d03" className="w-fit shrink-0 h-[46px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
            <UploadIcon className="size-[16px] shrink-0 text-white" />
            <div className="text-[14px] text-white font-semibold whitespace-nowrap">Import</div>
          </Link>
        </div>
      </div>
    </div>
  );
}
