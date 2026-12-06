import Link from "next/link";
import { ArrowUpDownIcon, EyeIcon, PencilIcon, PlusIcon, RotateCcwIcon, Trash2Icon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D10 · Master Data – User & Modul
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node h7fKBe), 1440x774 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD10MasterDataUserModul() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Master Data" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Master Data" subtitle="Dikelola Super Admin" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
          <div className="h-[37.5px] shrink-0 flex gap-[4px] items-start border-b border-line -mb-[0.5px] overflow-x-auto no-scrollbar max-w-full min-w-0 w-full">
            <button type="button" className="w-[61px] shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px] text-left">
              <div className="text-[14px] text-primary font-bold whitespace-nowrap">User</div>
            </button>
            <Link href="/t-d10d" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">{"Role & Hak Akses"}</div>
            </Link>
            <Link href="/t-d10b" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">{"Modul & Kata Kunci"}</div>
            </Link>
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
                    <div className="text-[13px] text-white font-semibold whitespace-nowrap">Tambah User</div>
                  </button>
                </>
              }
            />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1128px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NAMA</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">USERNAME</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">ORGANISASI</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">PERAN</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NO. WA</div>
              </div>
              <div className="w-[70px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">BAHASA</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">SESI AKTIF</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">STATUS</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">AW</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Andi Wijaya</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">andi.wijaya</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">DSSP</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                  <div className="size-[6px] shrink-0 bg-[#115E59] rounded-[50%]" />
                  <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">Approver DSSP</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">62812-7788-1020</div>
              </div>
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">ID</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2 perangkat</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <ToastButton message={"Password sementara dikirim via WA"} aria-label="Reset password" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                  <RotateCcwIcon className="size-[14px] shrink-0 text-ink-soft" />
                </ToastButton>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">BS</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Budi Santoso</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">budi.s</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">DSSP</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                  <div className="size-[6px] shrink-0 bg-[#115E59] rounded-[50%]" />
                  <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">Approver DSSP</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">62813-1122-3344</div>
              </div>
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">ID</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">1 perangkat</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <ToastButton message={"Password sementara dikirim via WA"} aria-label="Reset password" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                  <RotateCcwIcon className="size-[14px] shrink-0 text-ink-soft" />
                </ToastButton>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#2563EB] rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">RZ</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Reza Pratama</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">reza</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Citius</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">L1 – Operation</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">62811-2020-1111</div>
              </div>
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">ID</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">1 perangkat</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <ToastButton message={"Password sementara dikirim via WA"} aria-label="Reset password" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                  <RotateCcwIcon className="size-[14px] shrink-0 text-ink-soft" />
                </ToastButton>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Sari Rahma</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">sari</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Citius</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">L2 – SPV</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">62811-3030-2222</div>
              </div>
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">ID</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2 perangkat</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <ToastButton message={"Password sementara dikirim via WA"} aria-label="Reset password" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                  <RotateCcwIcon className="size-[14px] shrink-0 text-ink-soft" />
                </ToastButton>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">DM</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Dimas Aryo</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">dimas</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Citius</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-purple-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-[#5B21B6] rounded-[50%]" />
                  <div className="text-[11px] text-[#5B21B6] font-semibold whitespace-nowrap">L3 – Sr. Developer</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">62811-4040-3333</div>
              </div>
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">EN</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">1 perangkat</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <ToastButton message={"Password sementara dikirim via WA"} aria-label="Reset password" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                  <RotateCcwIcon className="size-[14px] shrink-0 text-ink-soft" />
                </ToastButton>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-ink-soft rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">HD</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Hendra</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">hendra</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Citius</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-strong rounded-full">
                  <div className="size-[6px] shrink-0 bg-ink rounded-[50%]" />
                  <div className="text-[11px] text-ink font-semibold whitespace-nowrap">L4 – PM</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">62811-5050-4444</div>
              </div>
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">ID</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">0</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <ToastButton message={"Password sementara dikirim via WA"} aria-label="Reset password" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                  <RotateCcwIcon className="size-[14px] shrink-0 text-ink-soft" />
                </ToastButton>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="size-[24px] shrink-0 flex justify-center items-center bg-ink-3 rounded-full">
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">JK</div>
                </div>
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Joko Susilo</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">joko.s</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">DSSP</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                  <div className="size-[6px] shrink-0 bg-[#115E59] rounded-[50%]" />
                  <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">PIC DSSP</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">62813-9988-7766</div>
              </div>
              <div className="w-[70px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">ID</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">0</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Nonaktif</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </button>
                <ToastButton message={"Password sementara dikirim via WA"} aria-label="Reset password" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                  <RotateCcwIcon className="size-[14px] shrink-0 text-ink-soft" />
                </ToastButton>
                <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                  <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                </DialogTrigger>
              </div>
            </div>
            </div>
            <TablePagination summary="Menampilkan 1–7 dari 14 data" pageCount={2} />
          </div>
          <div className="w-fit h-fit shrink-0 flex gap-[16px] items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <RotateCcwIcon className="size-[14px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Reset password</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <Trash2Icon className="size-[14px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Cabut sesi / nonaktifkan</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
