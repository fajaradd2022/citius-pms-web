import { CalendarDaysIcon, CircleCheckIcon, RocketIcon, UploadIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { Checkbox } from "@/components/ui/controls";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D09 · Buat Release (multi-tiket)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node Etapi), 1440x997 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD09BuatReleaseMultiTiket() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Release" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar
          breadcrumb="Release / Draft"
          title="Buat Release"
          actions={
            <>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-line-2 rounded-full">
                <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">Draft</div>
              </div>
            </>
          }
        />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start max-w-full">
          <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="w-full h-fit shrink-0 flex gap-[16px] items-start">
              <div className="w-[220px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
                <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Versi</div>
                  <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
                </div>
                <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"Baseline v1.2"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
              </div>
              <div className="w-[200px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
                <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Tanggal rilis</div>
                </div>
                <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
                  <input type="text" defaultValue={"12-12-2026"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ringkasan</div>
                  <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
                </div>
                <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] max-w-full focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                  <input type="text" defaultValue={"Perbaikan Helpdesk IT, Car Request & penambahan halaman pengumuman HR"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                </label>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center max-w-full">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">Tiket dalam rilis (3 dipilih)</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[12px] text-ink-2 font-normal">Hanya tiket berstatus Menunggu Rilis (READY_RELEASE) yang bisa dipilih</div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden max-w-full">
            <TableToolbar searchWidth={240} />
            <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1128px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px] max-w-full">
              <div className="w-[44px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <Checkbox size={18} label="Hanya tiket berstatus Menunggu Rilis (READY_RELEASE) yang bisa dipilih" />
              </div>
              <div className="w-[118px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NO. TIKET</div>
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JUDUL</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">JENIS</div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NO. MOU</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MANDAYS</div>
              </div>
              <div className="w-[320px] h-full flex gap-[4px] px-[12px] items-center min-w-0">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px]">CATATAN PERUBAHAN (dari Catatan UAT)</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[64.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox defaultChecked size={18} label="CATATAN PERUBAHAN (dari Catatan UAT)" />
              </div>
              <div className="w-[118px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0009</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Notifikasi email Helpdesk tidak terkirim</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Helpdesk IT</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[320px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">{"Perbarui kredensial SMTP & retry pengiriman"}</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[64.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox defaultChecked size={18} />
              </div>
              <div className="w-[118px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0019</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Driver tidak muncul di pilihan</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Car Request</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[320px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Filter driver aktif per lokasi diperbaiki</div>
              </div>
            </div>
            <div className="w-full min-w-[1128px] h-[64.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox defaultChecked size={18} label="Filter driver aktif per lokasi diperbaiki" />
              </div>
              <div className="w-[118px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0006</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Tambah halaman pengumuman HR</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Website</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">MOU-2612-0002</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">2 md</div>
              </div>
              <div className="w-[320px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Halaman pengumuman + editor konten HR</div>
              </div>
            </div>
            </div>
            <div className="w-[1128px] h-[64.5px] shrink-0 opacity-[0.5] flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px] overflow-x-auto max-w-full min-w-0">
              <div className="w-[44px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <Checkbox size={18} label="Halaman pengumuman + editor konten HR" />
              </div>
              <div className="w-[118px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[17px] flex-1 text-primary font-semibold">C-2612/0011</div>
              </div>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Total jam lembur salah dibulatkan</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Overtime</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                  <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                </div>
              </div>
              <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">—</div>
              </div>
              <div className="w-[320px] shrink-0 h-full flex gap-[6px] px-[12px] items-center max-w-full">
                <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal">Masih Review/Testing — belum bisa dipilih</div>
              </div>
            </div>
            <div className="w-full h-fit shrink-0 flex py-[12px] px-[16px] items-center max-w-full">
              <div className="text-[12px] text-ink-2 font-normal">3 dari 3 tiket Menunggu Rilis dipilih</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                <div className="size-[30px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[7px]">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">«</div>
                </div>
                <div className="size-[30px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[7px]">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">‹</div>
                </div>
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary rounded-[7px]">
                  <div className="text-[12px] text-white font-semibold whitespace-nowrap">1</div>
                </div>
                <div className="size-[30px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[7px]">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">2</div>
                </div>
                <div className="size-[30px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[7px]">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">3</div>
                </div>
                <div className="size-[30px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[7px]">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">…</div>
                </div>
                <div className="size-[30px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[7px]">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">25</div>
                </div>
                <div className="size-[30px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[7px]">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">›</div>
                </div>
                <div className="size-[30px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-[7px]">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">»</div>
                </div>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-xl:flex-col max-w-full">
            <div className="flex-1 h-fit flex flex-col gap-[10px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full min-w-0">
              <div className="text-[15px] text-ink font-bold">Saat Publish Rilis, sistem akan:</div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
                <div className="text-[13px] leading-[20px] flex-1 text-ink-2 font-normal">Mengubah 3 tiket menjadi Selesai (CLOSED) + mencatat No. Release</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
                <div className="text-[13px] leading-[20px] flex-1 text-ink-2 font-normal">Memotong kredit CR secara final: 2 md (CONSUME) · Bug tidak memotong kredit</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
                <div className="text-[13px] leading-[20px] flex-1 text-ink-2 font-normal">Membuat PDF Release Doc otomatis</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
                <div className="text-[13px] leading-[20px] flex-1 text-ink-2 font-normal">Mengirim WA ke grup Support + japri ke pelapor tiap tiket</div>
              </div>
            </div>
            <div className="w-[420px] h-fit flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full max-w-full min-w-0">
              <div className="text-[15px] text-ink font-bold whitespace-nowrap">Lampiran tambahan (opsional)</div>
              <label className="w-full h-[110px] shrink-0 flex flex-col gap-[6px] justify-center items-center bg-canvas outline-[1.5px] outline-dashed outline-line outline-offset-[-0.75px] rounded-[12px] max-w-full focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                <UploadIcon className="size-[20px] shrink-0 text-ink-3" />
                <textarea defaultValue={"Seret file ke sini atau klik untuk memilih"} rows={3} className="text-[12px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
              </label>
            </div>
          </div>
        </div>
        {/* Sticky Action Bar */}
        <div className="w-[1192px] h-[78.5px] shrink-0 flex gap-[12px] py-[16px] px-[32px] items-center bg-surface border-t border-line -mt-[0.5px] max-w-full">
          <div className="text-[13px] text-ink-2 font-normal">Pastikan sudah deploy ke production sebelum publish.</div>
          <div className="flex-1 h-[1px] flex items-start" />
          <ToastButton message={"Draft disimpan"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Simpan draft</div>
          </ToastButton>
          <DialogTrigger dialog="publish-release" className="w-fit shrink-0 h-[46px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
            <RocketIcon className="size-[16px] shrink-0 text-white" />
            <div className="text-[14px] text-white font-semibold whitespace-nowrap">Publish Rilis</div>
          </DialogTrigger>
        </div>
      </div>
    </div>
  );
}
