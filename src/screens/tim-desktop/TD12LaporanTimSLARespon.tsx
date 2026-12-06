import { CalendarIcon, ChevronDownIcon, CircleCheckIcon, Clock3Icon, FileSpreadsheetIcon, LayersIcon, LockIcon, TicketIcon, TimerIcon, UsersIcon, WalletIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D12 · Laporan Tim (SLA & Respon)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node kmBw6), 1440x927 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD12LaporanTimSLARespon() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Laporan" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Laporan" subtitle="Kinerja layanan M&E · khusus Tim Citius" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center flex-wrap">
            <div className="w-[200px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
              <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] flex-wrap">
                <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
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
            <div className="w-[220px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
              <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] flex-wrap">
                <UsersIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[14px] text-ink font-normal whitespace-nowrap">Semua layer (L1–L4)</div>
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
                <TimerIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Respon awal tepat waktu</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">96%</div>
              <div className="text-[12px] text-success font-medium whitespace-nowrap">22/23 · target ≤ 1 jam kerja</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <Clock3Icon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Rata-rata respon awal</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">18 mnt</div>
              <div className="text-[12px] text-success font-medium whitespace-nowrap">−6 mnt dari Nov</div>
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
            <div className="flex-1 h-fit flex flex-col gap-[14px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Kepatuhan SLA</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                  <LockIcon className="size-[12px] shrink-0 text-ink-soft" />
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Hanya Tim Citius</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
                <div className="w-full h-fit shrink-0 flex items-center">
                  <div className="text-[13px] text-ink font-normal whitespace-nowrap">Respon awal (≤ 1 jam kerja)</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-success-dark font-bold whitespace-nowrap">22/23 · 96%</div>
                </div>
                <div className="w-full h-[8px] shrink-0 flex items-start bg-line-2 rounded-full">
                  <div className="w-[614px] shrink-0 h-[8px] bg-success rounded-full max-w-full" />
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
                <div className="w-full h-fit shrink-0 flex items-center">
                  <div className="text-[13px] text-ink font-normal whitespace-nowrap">Klasifikasi (≤ 1 HK)</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-success-dark font-bold whitespace-nowrap">21/23 · 91%</div>
                </div>
                <div className="w-full h-[8px] shrink-0 flex items-start bg-line-2 rounded-full">
                  <div className="w-[582px] shrink-0 h-[8px] bg-success rounded-full max-w-full" />
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
                <div className="w-full h-fit shrink-0 flex items-center">
                  <div className="text-[13px] text-ink font-normal whitespace-nowrap">Penyusunan MoU (≤ 3 HK)</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-success-dark font-bold whitespace-nowrap">3/3 · 100%</div>
                </div>
                <div className="w-full h-[8px] shrink-0 flex items-start bg-line-2 rounded-full">
                  <div className="w-[640px] shrink-0 h-[8px] bg-success rounded-full max-w-full" />
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
                <div className="w-full h-fit shrink-0 flex items-center">
                  <div className="text-[13px] text-ink font-normal whitespace-nowrap">Perbaikan Bug Kritis</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-success-dark font-bold whitespace-nowrap">2/2 · 100%</div>
                </div>
                <div className="w-full h-[8px] shrink-0 flex items-start bg-line-2 rounded-full">
                  <div className="w-[640px] shrink-0 h-[8px] bg-success rounded-full max-w-full" />
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
                <div className="w-full h-fit shrink-0 flex items-center">
                  <div className="text-[13px] text-ink font-normal whitespace-nowrap">Perbaikan Bug Tinggi</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-warning-dark font-bold whitespace-nowrap">3/4 · 75%</div>
                </div>
                <div className="w-full h-[8px] shrink-0 flex items-start bg-line-2 rounded-full">
                  <div className="w-[480px] shrink-0 h-[8px] bg-warning rounded-full max-w-full" />
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
                <div className="w-full h-fit shrink-0 flex items-center">
                  <div className="text-[13px] text-ink font-normal whitespace-nowrap">Perbaikan Bug Normal</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-warning-dark font-bold whitespace-nowrap">6/7 · 86%</div>
                </div>
                <div className="w-full h-[8px] shrink-0 flex items-start bg-line-2 rounded-full">
                  <div className="w-[550px] shrink-0 h-[8px] bg-warning rounded-full max-w-full" />
                </div>
              </div>
            </div>
            <div className="w-[420px] shrink-0 h-fit flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Respon awal per L1</div>
                <div className="flex-1 h-[1px] flex items-start" />
              </div>
              <div className="w-[380px] h-[49.5px] shrink-0 flex gap-[10px] py-[8px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                  <div className="text-[11px] text-white font-semibold whitespace-nowrap">RZ</div>
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Reza (L1)</div>
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">12 tiket · rata-rata 14 mnt</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">100%</div>
                </div>
              </div>
              <div className="w-[380px] h-[49.5px] shrink-0 flex gap-[10px] py-[8px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                  <div className="text-[11px] text-white font-semibold whitespace-nowrap">MN</div>
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Maya (L1)</div>
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">9 tiket · rata-rata 21 mnt</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">100%</div>
                </div>
              </div>
              <div className="w-[380px] h-[49.5px] shrink-0 flex gap-[10px] py-[8px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[11px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Sari (L2)</div>
                  <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">2 tiket · rata-rata 48 mnt</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">50%</div>
                </div>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full min-w-0">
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
                <div className="w-[652px] h-[150.5px] shrink-0 flex gap-[14px] items-end border-b border-line -mb-[0.5px] flex-wrap max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">11</div>
                    <div className="w-[28px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[21px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[37px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">15</div>
                    <div className="w-[28px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[26px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[52px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">15</div>
                    <div className="w-[28px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[31px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[47px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">19</div>
                    <div className="w-[28px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[31px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[68px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">19</div>
                    <div className="w-[28px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[37px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[63px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">23</div>
                    <div className="w-[28px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[42px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[78px] shrink-0 bg-primary" />
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Jul</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Agu</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Sep</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Okt</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Nov</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">Des</div>
                </div>
              </div>
            </div>
            <div className="w-[420px] shrink-0 h-fit flex flex-col gap-[10px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Beban developer (L3)</div>
                <div className="flex-1 h-[1px] flex items-start" />
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] py-[6px] items-center">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                  <div className="text-[11px] text-white font-semibold whitespace-nowrap">DM</div>
                </div>
                <div className="text-[13px] w-[70px] shrink-0 text-ink font-semibold">Dimas</div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full">
                  <div className="w-[150px] shrink-0 h-[8px] bg-info rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">5 kartu · 6 md</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] py-[6px] items-center">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                  <div className="text-[11px] text-white font-semibold whitespace-nowrap">FJ</div>
                </div>
                <div className="text-[13px] w-[70px] shrink-0 text-ink font-semibold">Fajar</div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full">
                  <div className="w-[120px] shrink-0 h-[8px] bg-info rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">4 kartu · 4 md</div>
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">1 lewat</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] py-[6px] items-center">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-[#D97706] rounded-full">
                  <div className="text-[11px] text-white font-semibold whitespace-nowrap">NN</div>
                </div>
                <div className="text-[13px] w-[70px] shrink-0 text-ink font-semibold">Nanda</div>
                <div className="flex-1 h-[8px] flex items-start bg-line-2 rounded-full">
                  <div className="w-[90px] shrink-0 h-[8px] bg-info rounded-full" />
                </div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">3 kartu · 2 md</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
