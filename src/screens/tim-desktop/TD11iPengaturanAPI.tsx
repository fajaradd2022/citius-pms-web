import Link from "next/link";
import { BookOpenIcon, CheckIcon, InfoIcon, PencilIcon, PlusIcon, RefreshCwIcon, RotateCcwIcon, Trash2Icon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { Checkbox, Switch } from "@/components/ui/controls";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D11i · Pengaturan – API
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node kfj05), 1440x990 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD11iPengaturanAPI() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Pengaturan" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Pengaturan" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start max-w-full">
          <div className="h-[37.5px] shrink-0 flex gap-[4px] items-start border-b border-line -mb-[0.5px] overflow-x-auto no-scrollbar max-w-full min-w-0 w-full">
            <Link href="/t-d11" className="w-[55px] shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px]">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">SLA</div>
            </Link>
            <Link href="/t-d11b" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Jam Kerja</div>
            </Link>
            <Link href="/t-d11c" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">MoU</div>
            </Link>
            <Link href="/t-d11d" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Kredit</div>
            </Link>
            <Link href="/t-d11e" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Tiket</div>
            </Link>
            <Link href="/t-d11f" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">WhatsApp</div>
            </Link>
            <Link href="/t-d11g" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Umum</div>
            </Link>
            <Link href="/t-d11h" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">AI (opsional)</div>
            </Link>
            <button type="button" className="w-[52px] shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px] text-left">
              <div className="text-[14px] text-primary font-bold whitespace-nowrap">API</div>
            </button>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[16px] items-center bg-info-tint rounded-[10px] max-w-full">
            <InfoIcon className="size-[16px] shrink-0 text-info-dark" />
            <div className="text-[13px] text-info-dark font-normal">{"API key dipakai sistem lain (mis. Intraweb DSSP) untuk membuat tiket & membaca status. Key hanya ditampilkan sekali saat dibuat."}</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[20px] items-start">
            <div className="flex-1 h-fit flex flex-col gap-[16px] items-start min-w-0">
              <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
                <TableToolbar searchWidth={200}
                  actions={
                    <>
                      <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px] text-left">
                        <PlusIcon className="size-[14px] shrink-0 text-white" />
                        <div className="text-[13px] text-white font-semibold whitespace-nowrap">Buat API Key</div>
                      </button>
                    </>
                  }
                />
                <div data-table-scroll className="w-full overflow-x-auto">
                <div className="w-full min-w-[1128px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
                  <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">NAMA</div>
                  </div>
                  <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">PREFIX</div>
                  </div>
                  <div className="w-[140px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSES</div>
                  </div>
                  <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">DIBUAT</div>
                  </div>
                  <div className="w-[130px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">TERAKHIR DIPAKAI</div>
                  </div>
                  <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">STATUS</div>
                  </div>
                  <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">AKSI</div>
                  </div>
                </div>
                <div className="w-full min-w-[1128px] h-[52.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                    <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Intraweb DSSP – HR</div>
                    <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Buat tiket dari modul HR</div>
                  </div>
                  <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">pms_live_7Hk2</div>
                  </div>
                  <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                      <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                      <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">tickets:write</div>
                    </div>
                  </div>
                  <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">01-12-2026</div>
                  </div>
                  <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">05-12 14:22</div>
                  </div>
                  <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                      <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                      <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                    </div>
                  </div>
                  <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                      <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                    </button>
                    <button type="button" aria-label="Rotate key" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                      <RotateCcwIcon className="size-[14px] shrink-0 text-ink-soft" />
                    </button>
                    <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                      <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                    </DialogTrigger>
                  </div>
                </div>
                <div className="w-full min-w-[1128px] h-[52.5px] shrink-0 flex items-start bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                    <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Dashboard BI DSSP</div>
                    <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Baca laporan bulanan</div>
                  </div>
                  <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">pms_live_Qa91</div>
                  </div>
                  <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-[#CCFBF1] rounded-full">
                      <div className="size-[6px] shrink-0 bg-[#115E59] rounded-[50%]" />
                      <div className="text-[11px] text-[#115E59] font-semibold whitespace-nowrap">reports:read</div>
                    </div>
                  </div>
                  <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">15-11-2026</div>
                  </div>
                  <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">05-12 06:00</div>
                  </div>
                  <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                      <div className="size-[6px] shrink-0 bg-success-dark rounded-[50%]" />
                      <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">Aktif</div>
                    </div>
                  </div>
                  <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <button type="button" aria-label="Ubah" className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left">
                      <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                    </button>
                    <button type="button" aria-label="Rotate key" className="size-[28px] shrink-0 flex justify-center items-center bg-line-2 rounded-[6px] text-left">
                      <RotateCcwIcon className="size-[14px] shrink-0 text-ink-soft" />
                    </button>
                    <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                      <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                    </DialogTrigger>
                  </div>
                </div>
                <div className="w-full min-w-[1128px] h-[52.5px] shrink-0 flex items-start bg-surface border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start">
                    <div className="text-[13px] leading-[17px] w-full text-ink font-medium">Uji coba vendor</div>
                    <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">Kedaluwarsa 30-11-2026</div>
                  </div>
                  <div className="w-[120px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">pms_test_0pZx</div>
                  </div>
                  <div className="w-[140px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                      <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                      <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">tickets:read</div>
                    </div>
                  </div>
                  <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">01-11-2026</div>
                  </div>
                  <div className="w-[130px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">28-11 10:04</div>
                  </div>
                  <div className="w-[100px] shrink-0 h-full flex gap-[6px] px-[12px] items-center">
                    <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                      <div className="size-[6px] shrink-0 bg-danger-dark rounded-[50%]" />
                      <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Dicabut</div>
                    </div>
                  </div>
                  <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                    <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left">
                      <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                    </DialogTrigger>
                  </div>
                </div>
                </div>
                <TablePagination summary="Menampilkan 1–3 dari 3 data" pageCount={1} />
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col py-[16px] px-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[15px] text-ink font-bold whitespace-nowrap">Webhook</div>
                    <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Kirim event ke sistem lain saat status tiket berubah.</div>
                  </div>
                  <Switch defaultChecked label="Kirim event ke sistem lain saat status tiket berubah." />
                </div>
                <div className="w-[1080px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">URL endpoint</div>
                  </div>
                  <label className="w-[380px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] max-w-full focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <input type="text" defaultValue={"https://intraweb.dssp.co.id/api/pms-webhook"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
                <div className="w-[1080px] h-[46.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Event</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                    <Checkbox defaultChecked size={18} label="Event" />
                    <div className="text-[12px] text-ink font-normal whitespace-nowrap">ticket.created</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                    <Checkbox defaultChecked size={18} label="ticket.created" />
                    <div className="text-[12px] text-ink font-normal whitespace-nowrap">ticket.status_changed</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                    <Checkbox defaultChecked size={18} label="ticket.status_changed" />
                    <div className="text-[12px] text-ink font-normal whitespace-nowrap">mou.signed</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                    <Checkbox size={18} label="mou.signed" />
                    <div className="text-[12px] text-ink font-normal whitespace-nowrap">release.published</div>
                  </div>
                </div>
                <div className="w-[1080px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Signing secret</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">Header X-PMS-Signature (HMAC-SHA256).</div>
                  </div>
                  <label className="w-[220px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <input type="text" defaultValue={"whsec_••••••••••a71c"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <ToastButton message={"Signing secret dibuat ulang"} description={"Simpan secret baru di sistem penerima webhook."} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                    <RefreshCwIcon className="size-[14px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Buat ulang</div>
                  </ToastButton>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[16px] py-[14px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batas permintaan API</div>
                  </div>
                  <div className="w-[160px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">60</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">req / menit</div>
                  </div>
                </div>
              </div>
              <div className="w-fit h-fit shrink-0 flex gap-[8px] px-[4px] items-center max-w-full">
                <BookOpenIcon className="size-[16px] shrink-0 text-primary" />
                <div className="text-[13px] text-primary font-semibold">Dokumentasi API (OpenAPI) · /api/docs</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
                <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center rounded-[10px] text-left">
                  <div className="text-[14px] text-ink-2 font-semibold whitespace-nowrap">Batalkan perubahan</div>
                </BackButton>
                <ToastButton message={"Pengaturan disimpan"} description={"Berlaku untuk tahap yang dimulai setelah ini · tercatat di Audit Log."} className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
                  <CheckIcon className="size-[16px] shrink-0 text-white" />
                  <div className="text-[14px] text-white font-semibold whitespace-nowrap">Simpan pengaturan</div>
                </ToastButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
