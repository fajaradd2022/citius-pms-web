import Link from "next/link";
import { AlarmClockIcon, Clock3Icon, FilePenLineIcon, InboxIcon, TriangleAlertIcon, WalletIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";

/**
 * T-D01 · Dashboard Tim
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node J55k3), 1440x992 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD01DashboardTim() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Dashboard" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Dashboard" subtitle="Jumat, 5 Desember 2026 · 14:30 WIB" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <InboxIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Tiket aktif</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">31</div>
              <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">+6 minggu ini</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <Clock3Icon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Belum direspon</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">2</div>
              <div className="text-[12px] text-primary font-medium whitespace-nowrap">1 hampir lewat SLA</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <TriangleAlertIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">SLA terlewat</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">1</div>
              <div className="text-[12px] text-primary font-medium whitespace-nowrap">C-2612/0014 · Respon awal</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <FilePenLineIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">MoU menunggu sign</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">3</div>
              <div className="text-[12px] text-warning-dark font-medium whitespace-nowrap">MOU-2612-0007 sisa 5 HK</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[8px] p-[18px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <WalletIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Kredit tersedia</div>
              </div>
              <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">28 md</div>
              <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">dari 40 md · Des 2026</div>
            </div>
          </div>
          <Link href="/t-d03" className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[16px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Alur tiket aktif</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">per status internal</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">NEW</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]">
                  <div className="w-[120px] shrink-0 h-[18px] bg-ink-soft rounded-[5px]" />
                </div>
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">2</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">TRIAGE</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]">
                  <div className="w-[240px] shrink-0 h-[18px] bg-info-dark rounded-[5px]" />
                </div>
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">4</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">NEED_INFO</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]">
                  <div className="w-[180px] shrink-0 h-[18px] bg-warning-dark rounded-[5px]" />
                </div>
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">3</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">ANALYSIS</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]">
                  <div className="w-[180px] shrink-0 h-[18px] bg-info-dark rounded-[5px]" />
                </div>
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">3</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">MOU_DRAFTING</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]">
                  <div className="w-[120px] shrink-0 h-[18px] bg-info-dark rounded-[5px]" />
                </div>
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">2</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">MOU_WAITING_SIGN</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]">
                  <div className="w-[180px] shrink-0 h-[18px] bg-warning-dark rounded-[5px]" />
                </div>
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">3</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">DISPUTE</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]" />
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">0</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">WAITING_CREDIT</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]" />
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">0</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">IN_DEVELOPMENT</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]">
                  <div className="w-[480px] shrink-0 h-[18px] bg-navy rounded-[5px] max-w-full" />
                </div>
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">8</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">UAT</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]">
                  <div className="w-[240px] shrink-0 h-[18px] bg-warning-dark rounded-[5px]" />
                </div>
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">4</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[12px] w-[150px] shrink-0 text-ink-2 font-semibold">READY_RELEASE</div>
                <div className="flex-1 h-[18px] flex items-start bg-line-2 rounded-[5px]">
                  <div className="w-[120px] shrink-0 h-[18px] bg-[#3F6212] rounded-[5px]" />
                </div>
                <div className="text-[13px] w-[24px] shrink-0 text-ink font-bold text-right">2</div>
              </div>
            </div>
            <div className="w-[420px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[16px] text-ink font-bold whitespace-nowrap">SLA perlu perhatian</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">3</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center bg-canvas rounded-[10px]">
                  <AlarmClockIcon className="size-[16px] shrink-0 text-primary" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">C-2612/0031 · Respon awal</div>
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">L1 · Reza</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">sisa 12 mnt</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center bg-canvas rounded-[10px]">
                  <AlarmClockIcon className="size-[16px] shrink-0 text-warning-dark" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">C-2612/0029 · Klasifikasi</div>
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">L1 · Reza</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                    <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">sisa 3 jam</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center bg-canvas rounded-[10px]">
                  <AlarmClockIcon className="size-[16px] shrink-0 text-warning-dark" />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">C-2612/0010 · Penyusunan MoU</div>
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">L2 · Sari</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                    <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">sisa 1 HK</div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Beban developer</div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                    <div className="text-[11px] text-white font-semibold whitespace-nowrap">DM</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
                    <div className="w-full h-fit shrink-0 flex items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Dimas (Sr. Dev)</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">4 kartu aktif</div>
                    </div>
                    <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
                      <div className="w-[200px] shrink-0 h-[6px] bg-primary rounded-full" />
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                    <div className="text-[11px] text-white font-semibold whitespace-nowrap">FJ</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
                    <div className="w-full h-fit shrink-0 flex items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Fajar</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">3 kartu aktif</div>
                    </div>
                    <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
                      <div className="w-[150px] shrink-0 h-[6px] bg-primary rounded-full" />
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                  <div className="size-[28px] shrink-0 flex justify-center items-center bg-[#D97706] rounded-full">
                    <div className="text-[11px] text-white font-semibold whitespace-nowrap">NN</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
                    <div className="w-full h-fit shrink-0 flex items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Nina</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">2 kartu aktif</div>
                    </div>
                    <div className="w-full h-[6px] shrink-0 flex items-start bg-line-2 rounded-full">
                      <div className="w-[100px] shrink-0 h-[6px] bg-primary rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Link>
          <Link href="/t-d03" className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[16px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">Tiket masuk 14 hari terakhir</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="w-fit shrink-0 h-fit flex gap-[16px] items-start">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                    <div className="size-[10px] shrink-0 bg-primary rounded-[3px]" />
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Bug / lainnya</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                    <div className="size-[10px] shrink-0 bg-[#FCA5A5] rounded-[3px]" />
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">CR</div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
                <div className="w-[644px] h-[150.5px] shrink-0 flex gap-[8px] items-end border-b border-line -mb-[0.5px] flex-wrap max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">3</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[20px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[40px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">3</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[60px] shrink-0 bg-primary rounded-[4px_4px_0px_0px]" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">2</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[20px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[20px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">4</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[40px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[40px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">5</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[20px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[80px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">0</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-0 shrink-0 bg-primary rounded-[4px_4px_0px_0px]" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">0</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-0 shrink-0 bg-primary rounded-[4px_4px_0px_0px]" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">4</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[20px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[60px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">4</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[40px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[40px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">6</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[20px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[100px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">5</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[40px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[60px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">3</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[20px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[40px] shrink-0 bg-primary" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">4</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[80px] shrink-0 bg-primary rounded-[4px_4px_0px_0px]" />
                    </div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-center">
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">5</div>
                    <div className="w-[22px] h-fit shrink-0 flex flex-col items-start">
                      <div className="w-full h-[40px] shrink-0 bg-[#FCA5A5] rounded-[4px_4px_0px_0px]" />
                      <div className="w-full h-[60px] shrink-0 bg-primary" />
                    </div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">22</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">23</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">24</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">25</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">26</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">27</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">28</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">29</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">30</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">1</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">2</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">3</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">4</div>
                  <div className="text-[11px] flex-1 text-ink-3 font-normal text-center">5</div>
                </div>
              </div>
            </div>
            <div className="w-[420px] shrink-0 h-fit flex flex-col gap-[12px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full max-w-full">
              <div className="text-[15px] text-ink font-bold whitespace-nowrap">Aktivitas terbaru</div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="size-[26px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
                  <div className="text-[10px] text-white font-semibold whitespace-nowrap">BS</div>
                </div>
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Budi membuat tiket C-2612/0031</div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">14:30</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="size-[26px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                  <div className="text-[10px] text-white font-semibold whitespace-nowrap">DM</div>
                </div>
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Dimas memindah kartu #482 ke Review</div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">14:12</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="size-[26px] shrink-0 flex justify-center items-center bg-[#2563EB] rounded-full">
                  <div className="text-[10px] text-white font-semibold whitespace-nowrap">RZ</div>
                </div>
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Reza menjawab C-2612/0027</div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">13:48</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="size-[26px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
                  <div className="text-[10px] text-white font-semibold whitespace-nowrap">AW</div>
                </div>
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Budi menyetujui MOU-2612-0002</div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">11:05</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                <div className="size-[26px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                  <div className="text-[10px] text-white font-semibold whitespace-nowrap">SR</div>
                </div>
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">Sari publish Baseline v1.1</div>
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">28-11</div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
