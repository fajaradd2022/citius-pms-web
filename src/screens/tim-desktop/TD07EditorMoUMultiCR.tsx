import { BellIcon, CalendarDaysIcon, Clock3Icon, EyeIcon, GripVerticalIcon, PlusIcon, SendIcon, TriangleAlertIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D07 · Editor MoU (multi-CR)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node n4siQ2), 1440x748 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD07EditorMoUMultiCR() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="MoU" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar
          breadcrumb="MoU / Draft"
          title="MOU-2612-0008"
          actions={
            <>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-line-2 rounded-full">
                <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">Draft</div>
              </div>
              <ToastButton message={"Membuka pratinjau PDF…"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                <EyeIcon className="size-[14px] shrink-0 text-ink" />
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Pratinjau PDF</div>
              </ToastButton>
            </>
          }
        />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start max-w-full">
          <div className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[16px] items-center bg-warning-tint rounded-[10px] max-w-full">
            <TriangleAlertIcon className="size-[18px] shrink-0 text-warning-dark" />
            <div className="text-[13px] text-warning-dark font-medium">SLA penyusunan MoU C-2612/0035 berakhir besok (3 HK sejak 03-12). Kirim MoU hari ini atau keluarkan tiket ini.</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col max-w-full">
            <div className="flex-1 h-fit flex flex-col gap-[16px] items-start max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <button type="button" className="text-[16px] text-ink font-bold whitespace-nowrap text-left">Item CR (2)</button>
                <div className="flex-1 h-[1px] flex items-start" />
                <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                  <PlusIcon className="size-[14px] shrink-0 text-ink" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Tambah tiket CR</div>
                </button>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <button type="button" className="w-full h-fit shrink-0 flex gap-[10px] items-center text-left flex-wrap">
                  <GripVerticalIcon className="size-[16px] shrink-0 text-ink-3" />
                  <div className="text-[13px] text-primary font-bold whitespace-nowrap">C-2612/0033</div>
                  <div className="text-[14px] text-ink font-semibold">Tambah approval Finance di Consumable/ATK</div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">ATK</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Keluarkan</div>
                </button>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ruang lingkup · L2</div>
                    </div>
                    <label className="w-full h-[72px] shrink-0 flex gap-[8px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <textarea defaultValue={"Tambah step approval Finance untuk pengajuan ATK di atas Rp 1 juta, termasuk notifikasi email."} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                  <div className="w-[240px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Di luar lingkup · L2</div>
                    </div>
                    <label className="w-full h-[72px] shrink-0 flex gap-[8px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <textarea defaultValue={"Perubahan limit per divisi"} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-wrap gap-[12px] items-end">
                  <div className="w-[150px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Mandays · L3</div>
                    </div>
                    <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <input type="text" defaultValue={"2"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                  <div className="w-[240px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Jadwal mulai–selesai · L3</div>
                    </div>
                    <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
                      <input type="text" defaultValue={"10–11 Des 2026"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[8px] pb-[12px] items-center">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">DM</div>
                    </div>
                    <div className="text-[12px] text-success font-normal whitespace-nowrap">Dimas sudah mengisi</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <button type="button" className="w-full h-fit shrink-0 flex gap-[10px] items-center text-left flex-wrap">
                  <GripVerticalIcon className="size-[16px] shrink-0 text-ink-3" />
                  <div className="text-[13px] text-primary font-bold whitespace-nowrap">C-2612/0035</div>
                  <div className="text-[14px] text-ink font-semibold">Ubah format laporan Training per departemen</div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Training</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Keluarkan</div>
                </button>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ruang lingkup · L2</div>
                    </div>
                    <label className="w-full h-[72px] shrink-0 flex gap-[8px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <textarea defaultValue={"Grouping laporan Training per departemen dengan subtotal peserta & biaya."} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                  <div className="w-[240px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Di luar lingkup · L2</div>
                    </div>
                    <label className="w-full h-[72px] shrink-0 flex gap-[8px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <textarea defaultValue={"Grafik / dashboard training"} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-wrap gap-[12px] items-end">
                  <div className="w-[150px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Mandays · L3</div>
                    </div>
                    <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <input type="text" placeholder={"Menunggu L3"} aria-label={"Menunggu L3"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                      <div className="flex-1 h-[1px] flex items-start" />
                      <Clock3Icon className="size-[16px] shrink-0 text-ink-3" />
                    </label>
                  </div>
                  <div className="w-[240px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
                    <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Jadwal mulai–selesai · L3</div>
                    </div>
                    <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
                      <input type="text" placeholder={"Menunggu L3"} aria-label={"Menunggu L3"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[8px] pb-[12px] items-center">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">FJ</div>
                    </div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">WA japri terkirim ke Fajar</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <ToastButton message={"Pengingat dikirim ke L3 via WA"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center rounded-[10px] text-left">
                    <BellIcon className="size-[14px] shrink-0 text-ink-2" />
                    <div className="text-[13px] text-ink-2 font-semibold whitespace-nowrap">Ingatkan L3</div>
                  </ToastButton>
                </div>
              </div>
            </div>
            <div className="w-[360px] h-fit flex flex-col gap-[16px] items-start max-xl:w-full max-w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Ringkasan MoU</div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Jumlah CR</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">2</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Total mandays</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">2 md + (menunggu)</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Jadwal keseluruhan</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">10 Des – ?</div>
                </div>
                <div className="w-full h-[1px] shrink-0 bg-line" />
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Penandatangan</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">PIC DSSP (≤ 5 md)</div>
                </div>
                <div className="text-[12px] text-ink-2 font-normal">{"Jika total > 5 md, otomatis berpindah ke Approver DSSP."}</div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Cek saldo kredit</div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Tersedia sekarang</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">28 md</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Total MoU</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">− 2 md</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Perkiraan setelah rilis</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-success font-semibold whitespace-nowrap">26 md</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-w-full">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">{"Revisi & riwayat"}</div>
                <div className="text-[12px] text-ink-2 font-normal">Revisi 0 · dibuat Sari, 05-12 09:15</div>
              </div>
              <DialogTrigger dialog="kirim-mou" className="w-full h-[46px] shrink-0 opacity-[0.45] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
                <SendIcon className="size-[16px] shrink-0 text-white" />
                <div className="text-[14px] text-white font-semibold">Kirim ke Customer untuk ditandatangani</div>
              </DialogTrigger>
              <div className="text-[12px] text-ink-3 font-normal">{"Tombol aktif setelah semua mandays & jadwal diisi L3."}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
