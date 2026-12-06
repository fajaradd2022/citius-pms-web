import Link from "next/link";
import { ArrowUpDownIcon, CalendarDaysIcon, CalendarIcon, CircleCheckIcon, EyeIcon, LightbulbIcon, MessageCircleIcon, PencilIcon, TriangleAlertIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";

/**
 * T-D06 · Tugas Saya
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node j3NRh), 1440x770 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD06TugasSaya() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Tugas Saya" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Tugas Saya" subtitle="Semua tugas lintas tiket, MoU & board untuk Sari (L2)" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-start flex-wrap">
            <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="size-[40px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[10px]">
                <TriangleAlertIcon className="size-[18px] shrink-0 text-danger-dark" />
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[22px] text-ink font-bold whitespace-nowrap">1</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Terlambat</div>
              </div>
            </div>
            <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="size-[40px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[10px]">
                <CalendarIcon className="size-[18px] shrink-0 text-warning-dark" />
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[22px] text-ink font-bold whitespace-nowrap">3</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Hari ini</div>
              </div>
            </div>
            <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="size-[40px] shrink-0 flex justify-center items-center bg-info-tint rounded-[10px]">
                <CalendarDaysIcon className="size-[18px] shrink-0 text-info-dark" />
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[22px] text-ink font-bold whitespace-nowrap">6</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Minggu ini</div>
              </div>
            </div>
            <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="size-[40px] shrink-0 flex justify-center items-center bg-success-tint rounded-[10px]">
                <CircleCheckIcon className="size-[18px] shrink-0 text-success-dark" />
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[22px] text-ink font-bold whitespace-nowrap">11</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Selesai minggu ini</div>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1128px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[170px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TUGAS</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">REFERENSI</div>
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JUDUL</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">SUMBER</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">DUE / SLA</div>
                <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">STATUS</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
            </div>
            <Link href="/t-d05" className="w-full min-w-[1128px] h-[64.5px] shrink-0 flex items-start bg-[#FFF7F7] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[170px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Analisis Bug vs Baseline</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">dari L1 · Reza</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0029</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Error export sertifikat Training ke PDF</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Tiket</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Lewat 2 jam</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">ANALYSIS</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[6px]">
                  <LightbulbIcon className="size-[14px] shrink-0 text-[#A16207]" />
                </div>
              </div>
            </Link>
            <Link href="/t-d05" className="w-full min-w-[1128px] h-[64.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[170px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Susun ruang lingkup MoU</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">2 tiket CR</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">MOU draft</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">C-2612/0033; C-2612/0035</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">MoU</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Sisa 1 HK</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">MOU_DRAFTING</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px]">
                  <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                </div>
              </div>
            </Link>
            <Link href="/t-d05" className="w-full min-w-[1128px] h-[64.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[170px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Review kartu</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Dimas · Review/Testing</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">#479</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Total jam lembur salah dibulatkan</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Board</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Hari ini</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-purple-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-[#5B21B6] rounded-[50%]" />
                  <div className="text-[11px] text-[#5B21B6] font-semibold whitespace-nowrap">Review</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
              </div>
            </Link>
            <Link href="/t-d05" className="w-full min-w-[1128px] h-[64.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[170px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tindak lanjut UAT gagal</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">catatan customer</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0025</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Tombol Submit tidak bisa diklik di Car Request</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Tiket</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Hari ini</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#E0E7FF] rounded-full">
                  <div className="size-[6px] shrink-0 bg-navy rounded-[50%]" />
                  <div className="text-[11px] text-navy font-semibold whitespace-nowrap">IN_DEVELOPMENT</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <MessageCircleIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
              </div>
            </Link>
            <Link href="/t-d05" className="w-full min-w-[1128px] h-[64.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[170px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Publish Release</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">2 tiket siap</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">Baseline v1.2</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{"Helpdesk IT & Car Request"}</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Release</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">12 Des</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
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
              </div>
            </Link>
            <Link href="/t-d05" className="w-full min-w-[1128px] h-[64.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[170px] shrink-0 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Pantau sign MoU</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">reminder H+3 terkirim</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">MOU-2612-0007</div>
              </div>
              <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{"Perubahan Approval & Laporan HR"}</div>
              </div>
              <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">MoU</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">12 Des</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">MOU_WAITING_SIGN</div>
                </div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="size-[28px] shrink-0 flex justify-center items-center bg-success-tint rounded-[6px]">
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </div>
              </div>
            </Link>
            </div>
            <TablePagination summary="Menampilkan 1–6 dari 10 data" pageCount={2} />
          </div>
        </div>
      </div>
    </div>
  );
}
