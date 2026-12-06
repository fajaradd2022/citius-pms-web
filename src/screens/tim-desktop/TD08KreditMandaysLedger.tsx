import Link from "next/link";
import { ArrowUpDownIcon, BadgeCheckIcon, CalendarDaysIcon, ChevronDownIcon, CircleCheckIcon, EyeIcon, FileTextIcon, PlusIcon, WalletIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";

/**
 * T-D08 · Kredit Mandays (Ledger)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node vs8V4), 1440x936 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD08KreditMandaysLedger() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Kredit" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar
          title="Kredit Mandays"
          subtitle="Ledger kredit PT DSSP Power Sumsel"
          actions={
            <>
              <Link href="/t-d11d" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px]">
                <PlusIcon className="size-[14px] shrink-0 text-white" />
                <div className="text-[13px] text-white font-semibold whitespace-nowrap">Top-up (PO)</div>
              </Link>
            </>
          }
        />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start max-w-full">
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-center max-w-full">
            <div className="w-[300px] shrink-0 h-fit flex flex-col gap-[6px] items-start max-w-full">
              <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] flex-wrap">
                <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[14px] text-ink font-normal whitespace-nowrap">Periode: Desember 2026 (bulanan)</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
              </div>
            </div>
            <div className="text-[12px] text-ink-2 font-normal">Sisa kredit akhir periode: dibawa ke periode berikutnya (maks. 10 md)</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <WalletIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Saldo awal</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">40 md</div>
              <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">TOPUP otomatis 01-12</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <CircleCheckIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Terpakai (CONSUME)</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">12 md</div>
              <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">1 rilis + 1 CR dihentikan</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <BadgeCheckIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Tersedia</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">28 md</div>
              <div className="text-[12px] text-success font-medium whitespace-nowrap">70% dari saldo</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1128px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[110px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TANGGAL</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JENIS</div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MANDAYS</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">REFERENSI</div>
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">KETERANGAN</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">SALDO TERSEDIA</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">OLEH</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">01-12-2026</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">TOPUP</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-success font-bold">+40</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Periode Des 2026</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Saldo awal periode (Pengaturan)</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">40 md</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Sistem</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">01-12-2026</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                  <div className="size-[6px] shrink-0 bg-[#115E59] rounded-[50%]" />
                  <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">CARRY_OVER</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-success font-bold">+3</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Periode Nov 2026</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Sisa Nov dibawa (maks 10 md)</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">43 md</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Sistem</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">02-12-2026</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">EXPIRE</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">−3</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Periode Nov 2026</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{"Koreksi: kebijakan hangus untuk sisa < 1 md"}</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">40 md</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Admin</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">04-12-2026</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">ALOKASI MoU</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink-3 font-bold">—</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">MOU-2612-0002</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">2 CR · ditandatangani Budi · 4 md dialokasikan (saldo tetap)</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">40 md</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Sistem</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Dokumen" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </button>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">05-12-2026</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">CONSUME</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">−8</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">Baseline v1.1</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Release dipublish · 3 CR</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">32 md</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Sari</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Dokumen" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </button>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">05-12-2026</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">LEPAS ALOKASI</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink-3 font-bold">—</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0021</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">CR dibatalkan di tahap MoU · alokasi 1 md dilepas</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">32 md</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Sistem</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[56.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">05-12-2026</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">CONSUME</div>
                </div>
              </div>
              <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">−4</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2611/0058</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">CR Dihentikan (Tutup CR) · potong penuh sesuai MoU</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-semibold">28 md</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Sari</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label="Lihat" className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px] text-left">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                <button type="button" aria-label="Dokumen" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                  <FileTextIcon className="size-[14px] shrink-0 text-ink-soft" />
                </button>
              </div>
            </div>
            </div>
            <TablePagination summary="Menampilkan 1–7 dari 7 data" pageCount={1} />
          </div>
        </div>
      </div>
    </div>
  );
}
