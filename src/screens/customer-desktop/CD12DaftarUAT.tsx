import Link from "next/link";
import { ArrowUpDownIcon, CircleCheckIcon, CircleXIcon, ClipboardCheckIcon, EyeIcon, FileTextIcon, InfoIcon, TimerIcon } from "lucide-react";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * C-D12 · Daftar UAT
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node F1PcG), 1440x823 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD12DaftarUAT() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="UAT" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="UAT" subtitle="Cek hasil perbaikan / perubahan sebelum dirilis" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-w-full">
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <ClipboardCheckIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Perlu dicek</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">2</div>
              <div className="text-[12px] text-warning-dark font-medium whitespace-nowrap">1 hampir lewat batas</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <CircleCheckIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Sesuai bulan ini</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">5</div>
              <div className="text-[12px] text-success font-medium whitespace-nowrap">Lanjut ke Menunggu Rilis</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <CircleXIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Belum sesuai</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">1</div>
              <div className="text-[12px] text-danger-dark font-medium whitespace-nowrap">Dikembalikan ke developer</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <TimerIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Batas UAT</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">5 HK</div>
              <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">Lewat batas → dianggap OK</div>
            </div>
          </div>
          <ChoiceGroup defaultIndex={0} className="w-full h-fit shrink-0 flex gap-[8px] items-start">
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Perlu dicek · 2</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Sudah dicek · 6</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua</div>
            </button>
          </ChoiceGroup>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1136px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NO. TIKET</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JUDUL TIKET</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MODUL</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JENIS</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">SIAP DICEK</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[160px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">SISA WAKTU</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">HASIL UAT</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
            </div>
            <Link href="/c-d06" className="w-full min-w-[1136px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0025</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tombol Submit tidak bisa diklik di form Car Request</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Catatan UAT: validasi tombol diperbaiki</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Car Request</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                </div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">04-12-2026</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">Sisa 4 HK</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Belum dicek</div>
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
            <Link href="/c-d06" className="w-full min-w-[1136px] h-[60.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0019</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Driver tidak muncul di pilihan</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Catatan UAT: filter driver per lokasi</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Car Request</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                </div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">02-12-2026</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Sisa 2 HK</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Belum dicek</div>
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
            <Link href="/c-d06" className="w-full min-w-[1136px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0009</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Notifikasi email Helpdesk tidak terkirim</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Dicek Andi · 03-12</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Helpdesk IT</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                </div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">01-12-2026</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Sesuai</div>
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
            <Link href="/c-d06" className="w-full min-w-[1136px] h-[60.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0011</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Total jam lembur salah dibulatkan</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Dicek Budi · 03-12</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Overtime</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                </div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">01-12-2026</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Belum sesuai</div>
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
            <Link href="/c-d06" className="w-full min-w-[1136px] h-[60.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0006</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tambah halaman pengumuman HR</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Dicek Budi · 02-12</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Website</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                </div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">30-11-2026</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Sesuai</div>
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
            <TablePagination summary="Menampilkan 1–5 dari 8 data" pageCount={2} />
          </div>
          <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center max-w-full">
            <InfoIcon className="size-[14px] shrink-0 text-ink-3" />
            <div className="text-[12px] text-ink-3 font-normal">Klik baris → halaman UAT – Cek Hasil (Sesuai / Belum Sesuai).</div>
          </div>
        </div>
      </div>
    </div>
  );
}
