import { ChevronDownIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";

/**
 * T-D14 · Audit Log (Super Admin)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node DUKrj), 1440x828 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD14AuditLogSuperAdmin() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Audit Log" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Audit Log" subtitle="Jejak semua perubahan data & pengaturan · hanya-baca, tidak bisa dihapus" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
            <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
              <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua modul</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
            </div>
            <div className="w-[140px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
              <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua aksi</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
            </div>
            <div className="w-[160px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
              <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua pengguna</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
            </div>
            <div className="w-[210px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
              <div className="text-[12px] text-ink font-normal whitespace-nowrap">01-12-2026 – 05-12-2026</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar searchWidth={320} />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1128px] h-[40.5px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">WAKTU</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">PENGGUNA</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MODUL</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] truncate">OBJEK</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">SEBELUM</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">SESUDAH</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">IP / PERANGKAT</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[54.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">05-12-2026 14:02</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Rudi</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Super Admin</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Pengaturan · MoU</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-[#1D4ED8] font-semibold whitespace-nowrap">UBAH</div>
                </div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-medium truncate" title={"Batas UAT"}>Batas UAT</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">4 HK</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink font-semibold whitespace-nowrap">5 HK</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">36.72.10.4 · Chrome</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[54.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">05-12-2026 11:48</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Rudi</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Super Admin</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">{"Role & Hak Akses"}</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-[#1D4ED8] font-semibold whitespace-nowrap">UBAH</div>
                </div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-medium truncate" title={"L2 – Project Supervisor · MoU"}>L2 – Project Supervisor · MoU</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Setujui ✗</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Setujui ✓</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">36.72.10.4 · Chrome</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[54.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">05-12-2026 09:10</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Rudi</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Super Admin</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Pengaturan · Kredit</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-[#1D4ED8] font-semibold whitespace-nowrap">UBAH</div>
                </div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-medium truncate" title={"Saldo awal kredit"}>Saldo awal kredit</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">35 md</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink font-semibold whitespace-nowrap">40 md</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">36.72.10.4 · Chrome</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[54.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">04-12-2026 16:44</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Rudi</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Super Admin</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Pengaturan · API</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-success-tint rounded-full">
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">BUAT</div>
                </div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-medium truncate" title={'API key "Dashboard BI DSSP"'}>API key &quot;Dashboard BI DSSP&quot;</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">—</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink font-semibold whitespace-nowrap">dibuat</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">36.72.10.4 · Chrome</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[54.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">04-12-2026 15:30</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Budi Santoso</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Approver DSSP</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">MoU</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-purple-tint rounded-full">
                  <div className="text-[11px] text-[#5B21B6] font-semibold whitespace-nowrap">SETUJUI</div>
                </div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-medium truncate" title={"MOU-2612-0002 (4 md)"}>MOU-2612-0002 (4 md)</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Menunggu TTD</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Disetujui</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">103.10.66.2 · Android</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[54.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">04-12-2026 10:05</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Reza</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">L1 – Operation</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Tiket</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-[#1D4ED8] font-semibold whitespace-nowrap">UBAH</div>
                </div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-medium truncate" title={"C-2612/0029 · Prioritas"}>C-2612/0029 · Prioritas</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Normal</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Tinggi</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">182.1.9.20 · Chrome</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[54.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">03-12-2026 08:15</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Rudi</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Super Admin</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Pengaturan · SLA</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-[#1D4ED8] font-semibold whitespace-nowrap">UBAH</div>
                </div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-medium truncate" title={"Respon awal"}>Respon awal</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">2 jam</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink font-semibold whitespace-nowrap">1 jam</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">36.72.10.4 · Chrome</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[54.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">02-12-2026 13:22</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Dimas Mahendra</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">L3 – Developer</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Board</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
                  <div className="text-[11px] text-[#1D4ED8] font-semibold whitespace-nowrap">UBAH</div>
                </div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-medium truncate" title={"Kartu C-2612/0014 · Kolom"}>Kartu C-2612/0014 · Kolom</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">In Progress</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Siap UAT</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">10.0.0.12 · Chrome</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[54.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">01-12-2026 07:00</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Sistem</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">—</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Kredit</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-success-tint rounded-full">
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">BUAT</div>
                </div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-medium truncate" title={"TOPUP periode Des 2026"}>TOPUP periode Des 2026</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">—</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink font-semibold whitespace-nowrap">+40 md</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">scheduler</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[54.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
              <div className="w-[140px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">28-11-2026 11:20</div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Rudi</div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Super Admin</div>
                </div>
              </div>
              <div className="w-[170px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-normal whitespace-nowrap">Master Data · User</div>
              </div>
              <div className="w-[104px] shrink-0 h-full flex px-[14px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-primary-tint rounded-full">
                  <div className="text-[11px] text-primary-hover font-semibold whitespace-nowrap">HAPUS</div>
                </div>
              </div>
              <div className="flex-1 min-w-0 h-full flex px-[14px] items-center">
                <div className="text-[13px] text-ink font-medium truncate" title={"User Dewi Lestari"}>User Dewi Lestari</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">Aktif</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Nonaktif</div>
              </div>
              <div className="w-[160px] shrink-0 h-full flex px-[14px] items-center">
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">36.72.10.4 · Chrome</div>
              </div>
            </div>
            </div>
            <TablePagination summary="Menampilkan 1–10 dari 1.284 entri · log disimpan 2 tahun" pageCount={129} />
          </div>
        </div>
      </div>
    </div>
  );
}
