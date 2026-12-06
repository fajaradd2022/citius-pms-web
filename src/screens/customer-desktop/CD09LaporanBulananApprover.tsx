import { BellRingIcon, CalendarDaysIcon, ChevronDownIcon, CircleCheckIcon, FileSpreadsheetIcon, LayersIcon, TicketIcon, WalletIcon } from "lucide-react";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-D09 · Laporan Bulanan (Approver)
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node C3ADpM), 1440x943 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD09LaporanBulananApprover() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="Laporan" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Laporan" subtitle="Ringkasan layanan M&E Intraweb DSSP" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
            <div className="w-[200px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
              <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] flex-wrap">
                <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[14px] text-ink font-normal whitespace-nowrap">Desember 2026</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
              </div>
            </div>
            <div className="w-[200px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
              <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] flex-wrap">
                <LayersIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[14px] text-ink font-normal whitespace-nowrap">Semua modul</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
              </div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            <ToastButton message={"Export Excel dimulai"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-success rounded-[10px] text-left">
              <FileSpreadsheetIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Export Excel</div>
            </ToastButton>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <TicketIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Tiket masuk</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">23</div>
              <div className="text-[12px] text-success font-medium whitespace-nowrap">+4 dari Nov</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <CircleCheckIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Selesai</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">14</div>
              <div className="text-[12px] text-success font-medium whitespace-nowrap">61% dari tiket masuk</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <BellRingIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Perlu tindakan Anda</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">3</div>
              <div className="text-[12px] text-warning-dark font-medium whitespace-nowrap">2 MoU · 1 UAT</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <WalletIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Kredit terpakai</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">12 md</div>
              <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">28 md tersedia</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[16px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Tiket per bulan</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[16px] items-start">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                    <div className="size-[10px] shrink-0 bg-primary rounded-[3px]" />
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{"Bug & lainnya"}</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                    <div className="size-[10px] shrink-0 bg-[#FCA5A5] rounded-[3px]" />
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">CR</div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
                <div className="w-[672px] h-[180.5px] shrink-0 flex gap-[20px] items-end border-b border-line -mb-[0.5px] flex-wrap max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">11</div>
                    <div className="w-[36px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[19px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[50px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">15</div>
                    <div className="w-[36px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[25px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[69px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">15</div>
                    <div className="w-[36px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[38px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[56px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">19</div>
                    <div className="w-[36px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[31px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[88px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">19</div>
                    <div className="w-[36px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[44px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[75px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">23</div>
                    <div className="w-[36px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[50px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[94px] shrink-0 bg-primary" />
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[20px] items-start">
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Jul</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Agu</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Sep</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Okt</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Nov</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Des</div>
                </div>
              </div>
            </div>
            <div className="w-[400px] shrink-0 h-fit flex flex-col gap-[16px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full max-w-full">
              <div className="text-[16px] text-ink font-bold whitespace-nowrap">Tiket menurut jenis</div>
              <div className="w-full h-fit shrink-0 flex gap-[24px] items-center">
                <div className="size-[140px] shrink-0 relative">
                  <div className="size-[140px] absolute left-0 top-0 bg-primary [clip-path:path('M70_0_C108.66_0_140_31.34_140_70_C140_91.063_130.515_111.007_114.176_124.3_L100.04_106.924_C111.15_97.885_117.6_84.323_117.6_70_C117.6_43.711_96.289_22.4_70_22.4_L70_0_Z')] z-0" />
                  <div className="size-[140px] absolute left-0 top-0 bg-info [clip-path:path('M114.176_124.3_C101.693_134.455_86.092_140_70_140_C33.194_140_2.675_111.497_0.163_74.777_L22.511_73.248_C24.219_98.218_44.972_117.6_70_117.6_C80.943_117.6_91.551_113.83_100.04_106.924_L114.176_124.3_Z')] z-1" />
                  <div className="size-[140px] absolute left-0 top-0 bg-teal [clip-path:path('M0.163_74.777_C0.054_73.187_0_71.594_0_70_C0_45.56_12.747_22.889_33.629_10.191_L45.268_29.33_C31.068_37.965_22.4_53.381_22.4_70_C22.4_71.084_22.437_72.167_22.511_73.248_L0.163_74.777_Z')] z-2" />
                  <div className="size-[140px] absolute left-0 top-0 bg-purple [clip-path:path('M33.629_10.191_C44.59_3.525_57.172_0_70_0_L70_22.4_C61.277_22.4_52.721_24.797_45.268_29.33_L33.629_10.191_Z')] z-3" />
                  <div className="w-[80px] h-fit absolute left-[30px] top-[44px] flex flex-col items-center z-4">
                    <div className="text-[24px] text-ink font-bold whitespace-nowrap">23</div>
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">tiket</div>
                  </div>
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[10px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                    <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
                    <div className="text-[13px] text-ink font-normal whitespace-nowrap">Bug</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[13px] text-ink font-bold whitespace-nowrap">9</div>
                  </div>
                  <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                    <div className="size-[8px] shrink-0 bg-info rounded-[50%]" />
                    <div className="text-[13px] text-ink font-normal whitespace-nowrap">CR</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[13px] text-ink font-bold whitespace-nowrap">8</div>
                  </div>
                  <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                    <div className="size-[8px] shrink-0 bg-teal rounded-[50%]" />
                    <div className="text-[13px] text-ink font-normal whitespace-nowrap">Pertanyaan</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[13px] text-ink font-bold whitespace-nowrap">4</div>
                  </div>
                  <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                    <div className="size-[8px] shrink-0 bg-purple rounded-[50%]" />
                    <div className="text-[13px] text-ink font-normal whitespace-nowrap">Data Master</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[13px] text-ink font-bold whitespace-nowrap">2</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[16px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex items-center">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Tiket per modul · Des 2026</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="text-[13px] w-[110px] shrink-0 text-ink font-normal">Overtime</div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full">
                  <div className="w-[71px] shrink-0 h-[8px] bg-primary rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">3/4 selesai</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="text-[13px] w-[110px] shrink-0 text-ink font-normal">SLP</div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full">
                  <div className="w-[48px] shrink-0 h-[8px] bg-primary rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">2/3 selesai</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="text-[13px] w-[110px] shrink-0 text-ink font-normal">Car Request</div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full">
                  <div className="w-[71px] shrink-0 h-[8px] bg-primary rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">3/3 selesai</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="text-[13px] w-[110px] shrink-0 text-ink font-normal">Training</div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full">
                  <div className="w-[24px] shrink-0 h-[8px] bg-primary rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">1/3 selesai</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="text-[13px] w-[110px] shrink-0 text-ink font-normal">Medical</div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full">
                  <div className="w-[48px] shrink-0 h-[8px] bg-primary rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">2/2 selesai</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="text-[13px] w-[110px] shrink-0 text-ink font-normal">Lainnya</div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full">
                  <div className="w-[71px] shrink-0 h-[8px] bg-primary rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">3/8 selesai</div>
              </div>
            </div>
            <div className="w-[400px] shrink-0 h-fit flex flex-col gap-[14px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full max-w-full">
              <div className="text-[16px] text-ink font-bold whitespace-nowrap">Pemakaian kredit · Des 2026</div>
              <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
                <div className="w-[352px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px] max-w-full">
                  <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TANGGAL</div>
                  </div>
                  <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TRANSAKSI</div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MD</div>
                  </div>
                </div>
                <div className="w-[352px] h-[44.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">01-12</div>
                  </div>
                  <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">TOPUP · saldo awal</div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-success font-bold">+40</div>
                  </div>
                </div>
                <div className="w-[352px] h-[44.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">01-12</div>
                  </div>
                  <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">CARRY_OVER · sisa Nov</div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">+3</div>
                  </div>
                </div>
                <div className="w-[352px] h-[44.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">02-12</div>
                  </div>
                  <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">EXPIRE · koreksi sisa Nov</div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">−3</div>
                  </div>
                </div>
                <div className="w-[352px] h-[44.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">05-12</div>
                  </div>
                  <div className="flex-1 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">CONSUME · Baseline v1.1 + CR dihentikan</div>
                  </div>
                  <div className="w-[60px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">−12</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
