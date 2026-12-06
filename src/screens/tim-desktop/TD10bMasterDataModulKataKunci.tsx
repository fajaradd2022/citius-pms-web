import Link from "next/link";
import { ArrowUpDownIcon, EyeIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";

/**
 * T-D10b · Master Data – Modul & Kata Kunci
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node L4oBk), 1440x960 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD10bMasterDataModulKataKunci() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Master Data" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Master Data" subtitle="Dikelola Super Admin" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start max-w-full">
          <div className="h-[37.5px] shrink-0 flex gap-[4px] items-start border-b border-line -mb-[0.5px] overflow-x-auto no-scrollbar max-w-full min-w-0 w-full">
            <Link href="/t-d10" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">User</div>
            </Link>
            <Link href="/t-d10d" className="w-[147px] shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px]">
              <div className="text-[14px] text-primary font-bold whitespace-nowrap">{"Role & Hak Akses"}</div>
            </Link>
            <button type="button" className="w-[161px] shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px] text-left">
              <div className="text-[14px] text-primary font-bold whitespace-nowrap">{"Modul & Kata Kunci"}</div>
            </button>
            <Link href="/t-d11b" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Hari Libur</div>
            </Link>
            <Link href="/t-d10c" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Template WA</div>
            </Link>
            <Link href="/t-d10c" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Status WAHA</div>
            </Link>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar
              actions={
                <>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px] text-left">
                    <PlusIcon className="size-[14px] shrink-0 text-white" />
                    <div className="text-[13px] text-white font-semibold whitespace-nowrap">Tambah Modul</div>
                  </button>
                </>
              }
            />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1128px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px] max-w-full">
              <div className="w-[200px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MODUL</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px]">KATA KUNCI (untuk deteksi di Buat Tiket)</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">STATUS</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TIKET BLN INI</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">SLP</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">slp</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">saldo leave</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">cuti tahunan</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">leave balance</div>
                </div>
                <div className="text-[12px] text-primary font-semibold whitespace-nowrap">+ tambah</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">12</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">Leave Permit</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">izin</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">leave permit</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">cuti</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">permit</div>
                </div>
                <div className="text-[12px] text-primary font-semibold whitespace-nowrap">+ tambah</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">9</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">Overtime</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">lembur</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">overtime</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">spl</div>
                </div>
                <div className="text-[12px] text-primary font-semibold whitespace-nowrap">+ tambah</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">15</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">Car Request</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">mobil</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">car</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">kendaraan</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">driver</div>
                </div>
                <div className="text-[12px] text-primary font-semibold whitespace-nowrap">+ tambah</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">6</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">Medical</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">klaim</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">medical</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">berobat</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">kacamata</div>
                </div>
                <div className="text-[12px] text-primary font-semibold whitespace-nowrap">+ tambah</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">8</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">Training</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">training</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">pelatihan</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">sertifikat</div>
                </div>
                <div className="text-[12px] text-primary font-semibold whitespace-nowrap">+ tambah</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">7</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">Consumable / ATK</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">atk</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">consumable</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">alat tulis</div>
                </div>
                <div className="text-[12px] text-primary font-semibold whitespace-nowrap">+ tambah</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">5</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[200px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">Canteen</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">kantin</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">canteen</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">menu makan</div>
                </div>
                <div className="text-[12px] text-primary font-semibold whitespace-nowrap">+ tambah</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">4</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            </div>
            <TablePagination summary="Menampilkan 1–8 dari 14 modul" pageCount={2} />
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
            <div className="text-[15px] text-ink font-bold">Kata kunci jenis permintaan (Pengaturan → Tiket)</div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[13px] w-[280px] shrink-0 text-ink font-semibold">Ada error / tidak jalan → Bug</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">error</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">gagal</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">tidak bisa</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">tidak muncul</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">lemot</div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[13px] w-[280px] shrink-0 text-ink font-semibold">Minta perubahan / tambahan → CR</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">ubah</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">rubah</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">tambah</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">ganti</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">hapus kolom</div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[13px] w-[280px] shrink-0 text-ink font-semibold">Tanya / minta panduan → Pertanyaan</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">cara</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">bagaimana</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">gimana</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">panduan</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
