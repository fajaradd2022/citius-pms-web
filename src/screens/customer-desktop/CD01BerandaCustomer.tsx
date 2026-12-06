import Link from "next/link";
import { BadgeCheckIcon, ChevronRightIcon, CircleAlertIcon, CircleCheckIcon, DatabaseIcon, FilePenLineIcon, GitBranchIcon, MessageCircleIcon, RocketIcon, TicketIcon } from "lucide-react";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * C-D01 · Beranda Customer
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node BjXDz), 1440x1066 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD01BerandaCustomer() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="Beranda" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Beranda" subtitle="Jumat, 5 Desember 2026" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[28px] p-[32px] items-start max-w-full">
          <div className="w-fit h-fit shrink-0 flex flex-col gap-[6px] items-start max-w-full">
            <div className="text-[26px] text-ink font-bold tracking-[-0.4px] whitespace-nowrap">Selamat pagi, Pak Andi 👋</div>
            <div className="text-[15px] text-ink-2 font-normal">Ada 3 hal yang menunggu tindakan Anda hari ini.</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[28px] items-start max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Perlu tindakan Anda</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">3 menunggu</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
                <div className="flex-1 h-[204px] flex flex-col gap-[14px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                  <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                    <div className="size-[32px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[8px]">
                      <FilePenLineIcon className="size-[16px] shrink-0 text-warning-dark" />
                    </div>
                    <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">MoU siap ditandatangani</div>
                  </div>
                  <div className="w-full flex-1 flex flex-col gap-[4px] items-start">
                    <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">MOU-2612-0007</div>
                    <div className="text-[15px] leading-[20px] w-full text-ink font-semibold">3 CR · total 6 mandays</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Batas: 12 Des 2026</div>
                  </div>
                  <Link href="/c-d05" className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
                    <div className="text-[14px] text-white font-semibold whitespace-nowrap">Tanda Tangani MoU</div>
                  </Link>
                </div>
                <div className="flex-1 h-[204px] flex flex-col gap-[14px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                  <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                    <div className="size-[32px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[8px]">
                      <MessageCircleIcon className="size-[16px] shrink-0 text-warning-dark" />
                    </div>
                    <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Butuh info Anda</div>
                  </div>
                  <div className="w-full flex-1 flex flex-col gap-[4px] items-start">
                    <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0027</div>
                    <div className="text-[15px] leading-[20px] w-full text-ink font-semibold">Cara input klaim kacamata di modul Medical</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Ditanyakan 2 jam lalu</div>
                  </div>
                  <Link href="/c-d04" className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
                    <div className="text-[14px] text-white font-semibold whitespace-nowrap">Jawab</div>
                  </Link>
                </div>
                <div className="flex-1 h-[204px] flex flex-col gap-[14px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                  <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                    <div className="size-[32px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[8px]">
                      <BadgeCheckIcon className="size-[16px] shrink-0 text-warning-dark" />
                    </div>
                    <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Siap dicek (UAT)</div>
                  </div>
                  <div className="w-full flex-1 flex flex-col gap-[4px] items-start">
                    <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0025</div>
                    <div className="text-[15px] leading-[20px] w-full text-ink font-semibold">Tombol Submit tidak bisa diklik di Car Request</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Sisa 4 HK sebelum otomatis OK</div>
                  </div>
                  <Link href="/c-d06" className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
                    <div className="text-[14px] text-white font-semibold whitespace-nowrap">Mulai UAT</div>
                  </Link>
                </div>
              </div>
              <ChoiceGroup defaultIndex={0} className="w-full h-fit shrink-0 flex gap-[12px] items-center overflow-x-auto no-scrollbar max-w-full min-w-0 flex-wrap">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Tiket aktif</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                  <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Semua</div>
                </button>
                <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                  <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Butuh tindakan</div>
                </button>
                <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                  <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Under Development</div>
                </button>
                <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                  <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Menunggu Rilis</div>
                </button>
                <div className="text-[13px] text-primary font-semibold whitespace-nowrap">Lihat semua →</div>
              </ChoiceGroup>
              <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
                <div className="w-[772px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] px-[20px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="size-[36px] shrink-0 flex justify-center items-center bg-canvas rounded-[10px]">
                    <GitBranchIcon className="size-[16px] shrink-0 text-ink-2" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                    <div className="text-[14px] text-ink font-semibold">Tambah kolom NIK di laporan Overtime</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0018 · Overtime · CR</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-warning-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                    <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Menunggu Persetujuan Anda</div>
                  </div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">05-12-2026</div>
                  <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                </div>
                <div className="w-[772px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] px-[20px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="size-[36px] shrink-0 flex justify-center items-center bg-canvas rounded-[10px]">
                    <MessageCircleIcon className="size-[16px] shrink-0 text-ink-2" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                    <div className="text-[14px] text-ink font-semibold">Cara input klaim kacamata di modul Medical</div>
                    <div className="text-[12px] text-ink-2 font-normal">C-2612/0027 · Medical · Pertanyaan</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-warning-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                    <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Butuh Info Anda</div>
                  </div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">05-12-2026</div>
                  <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                </div>
                <div className="w-[772px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] px-[20px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="size-[36px] shrink-0 flex justify-center items-center bg-canvas rounded-[10px]">
                    <CircleAlertIcon className="size-[16px] shrink-0 text-ink-2" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                    <div className="text-[14px] text-ink font-semibold">Tombol Submit tidak bisa diklik di form Car Request</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0025 · Car Request · Bug</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-warning-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                    <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Siap Dicek (UAT)</div>
                  </div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">04-12-2026</div>
                  <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                </div>
                <div className="w-[772px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] px-[20px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="size-[36px] shrink-0 flex justify-center items-center bg-canvas rounded-[10px]">
                    <GitBranchIcon className="size-[16px] shrink-0 text-ink-2" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">SLP – Ubah flow approval SLP</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0014 · SLP · CR</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-[#E0E7FF] rounded-full">
                    <div className="size-[6px] shrink-0 bg-navy rounded-[50%]" />
                    <div className="text-[12px] text-navy font-semibold whitespace-nowrap">Under Development</div>
                  </div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">03-12-2026</div>
                  <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                </div>
                <div className="w-[772px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] px-[20px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="size-[36px] shrink-0 flex justify-center items-center bg-canvas rounded-[10px]">
                    <CircleAlertIcon className="size-[16px] shrink-0 text-ink-2" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                    <div className="text-[14px] text-ink font-semibold">Error saat export sertifikat Training ke PDF</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0029 · Training · Bug</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-info-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                    <div className="text-[12px] text-info-dark font-semibold whitespace-nowrap">Sedang Ditinjau</div>
                  </div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">05-12-2026</div>
                  <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                </div>
                <div className="w-[772px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] px-[20px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="size-[36px] shrink-0 flex justify-center items-center bg-canvas rounded-[10px]">
                    <DatabaseIcon className="size-[16px] shrink-0 text-ink-2" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                    <div className="text-[14px] text-ink font-semibold">Tambah menu vegetarian di master Canteen</div>
                    <div className="text-[12px] text-ink-2 font-normal">C-2612/0031 · Canteen · Data Master</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-line-2 rounded-full">
                    <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                    <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">Diterima</div>
                  </div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">05-12-2026</div>
                  <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                </div>
                <div className="w-[772px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] px-[20px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="size-[36px] shrink-0 flex justify-center items-center bg-canvas rounded-[10px]">
                    <GitBranchIcon className="size-[16px] shrink-0 text-ink-2" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Ubah aturan saldo Leave Permit</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0022 · Leave Permit · CR</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-warning-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                    <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Menunggu Persetujuan Anda</div>
                  </div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">02-12-2026</div>
                  <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[16px] py-[14px] px-[20px] items-center max-w-full">
                  <div className="size-[36px] shrink-0 flex justify-center items-center bg-canvas rounded-[10px]">
                    <CircleAlertIcon className="size-[16px] shrink-0 text-ink-2" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[3px] items-start">
                    <div className="text-[14px] text-ink font-semibold">Notifikasi email Helpdesk tidak terkirim</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0009 · Helpdesk IT · Bug</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-[#ECFCCB] rounded-full">
                    <div className="size-[6px] shrink-0 bg-[#3F6212] rounded-[50%]" />
                    <div className="text-[12px] text-[#3F6212] font-semibold whitespace-nowrap">Menunggu Rilis</div>
                  </div>
                  <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">01-12-2026</div>
                  <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                </div>
              </div>
            </div>
            <div className="w-[340px] shrink-0 h-fit flex flex-col gap-[20px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex items-center">
                  <div className="text-[14px] text-ink font-bold whitespace-nowrap">Saldo Kredit Mandays</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Des 2026</div>
                  </div>
                </div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-end">
                  <div className="text-[40px] text-ink font-bold tracking-[-1px] whitespace-nowrap">28</div>
                  <div className="text-[14px] text-ink-2 font-normal whitespace-nowrap">/ 40 md tersedia</div>
                </div>
                <div className="w-full h-[10px] shrink-0 flex items-start bg-line-2 rounded-full overflow-hidden">
                  <div className="w-[96px] shrink-0 h-[10px] bg-primary" />
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                  <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Terpakai</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">12 md</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                  <div className="size-[8px] shrink-0 bg-line rounded-[50%]" />
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Tersedia</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">28 md</div>
                </div>
              </div>
              <div className="w-full h-[130px] shrink-0 flex flex-col gap-[14px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[14px] text-ink font-bold whitespace-nowrap">Bulan ini</div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
                  <TicketIcon className="size-[16px] shrink-0 text-ink-3" />
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Tiket dibuat</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">23</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
                  <CircleCheckIcon className="size-[16px] shrink-0 text-ink-3" />
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Selesai</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">14</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[20px] items-start bg-ink rounded-[12px]">
                <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                  <RocketIcon className="size-[16px] shrink-0 text-primary-soft" />
                  <div className="text-[12px] text-primary-soft font-semibold whitespace-nowrap">Rilis terbaru</div>
                </div>
                <div className="text-[20px] text-white font-bold whitespace-nowrap">Baseline v1.1</div>
                <div className="text-[13px] leading-[20px] w-full text-line-strong font-normal">{"5 tiket · dipublish 28 Nov 2026. Perbaikan Helpdesk IT, Overtime & Website."}</div>
                <div className="text-[13px] text-white font-semibold whitespace-nowrap">Unduh Release Doc (PDF) →</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
