import Link from "next/link";
import { Building2Icon, ChartColumnIcon, CheckIcon, ChevronDownIcon, CopyIcon, FilePenLineIcon, HistoryIcon, InboxIcon, InfoIcon, KanbanIcon, LayoutDashboardIcon, LightbulbIcon, ListChecksIcon, LockIcon, PlusIcon, RocketIcon, RotateCcwIcon, SettingsIcon, ShieldCheckIcon, ShieldIcon, Trash2Icon, UploadIcon, UserCogIcon, UsersIcon, WalletIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Checkbox } from "@/components/ui/controls";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D10d · Master Data – Role & Hak Akses
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node bqDRH), 1680x1355 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD10dMasterDataRoleHakAkses() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Master Data" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Master Data" subtitle="Dikelola Super Admin" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
          <div className="h-[37.5px] shrink-0 flex gap-[4px] items-start border-b border-line -mb-[0.5px] overflow-x-auto no-scrollbar max-w-full min-w-0 w-full">
            <Link href="/t-d10" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">User</div>
            </Link>
            <button type="button" className="w-[147px] shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px] text-left">
              <div className="text-[14px] text-primary font-bold whitespace-nowrap">{"Role & Hak Akses"}</div>
            </button>
            <Link href="/t-d10b" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">{"Modul & Kata Kunci"}</div>
            </Link>
            <Link href="/t-d11b" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Hari Libur</div>
            </Link>
            <Link href="/t-d10c" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Template WA</div>
            </Link>
            <Link href="/t-d10c" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">Status WAHA</div>
            </Link>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[20px] items-start max-xl:flex-col">
            <div className="w-[300px] shrink-0 h-fit flex flex-col gap-[4px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex pt-[4px] px-[6px] pb-[10px] items-center">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Role</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[7px] px-[12px] justify-center items-center bg-primary rounded-[9px] text-left">
                  <PlusIcon className="size-[15px] shrink-0 text-white" />
                  <div className="text-[13px] text-white font-semibold whitespace-nowrap">Role baru</div>
                </button>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center rounded-[9px]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-[#CCFBF1] rounded-[8px]">
                  <Building2Icon className="size-[15px] shrink-0 text-[#115E59]" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">PIC DSSP</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Customer · 9 user</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center rounded-[9px]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-purple-tint rounded-[8px]">
                  <Building2Icon className="size-[15px] shrink-0 text-[#5B21B6]" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Approver DSSP</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Customer · 2 user</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center rounded-[9px]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px]">
                  <UserCogIcon className="size-[15px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">L1 – Operation</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Citius · 3 user</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-[9px]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-[#FFEDD5] rounded-[8px]">
                  <UserCogIcon className="size-[15px] shrink-0 text-[#9A3412]" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-primary-hover font-bold whitespace-nowrap">L2 – Project Supervisor</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Citius · 2 user</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center rounded-[9px]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-[#E0E7FF] rounded-[8px]">
                  <UserCogIcon className="size-[15px] shrink-0 text-navy" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">L3 – Developer</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Citius · 5 user</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center rounded-[9px]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-line rounded-[8px]">
                  <UserCogIcon className="size-[15px] shrink-0 text-ink" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">L4 – Management</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Citius · 2 user</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center rounded-[9px]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[8px]">
                  <ShieldIcon className="size-[15px] shrink-0 text-primary-hover" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Super Admin</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Citius · 1 user</div>
                </div>
                <LockIcon className="size-[13px] shrink-0 text-ink-3" />
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center rounded-[9px]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-line-2 rounded-[8px]">
                  <Building2Icon className="size-[15px] shrink-0 text-ink-soft" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Auditor DSSP</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">Customer · 0 user</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Custom</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[6px] pt-[10px] px-[6px] pb-[4px] items-start">
                <InfoIcon className="size-[13px] shrink-0 text-ink-3" />
                <div className="text-[11px] leading-[16px] flex-1 text-ink-3 font-normal">Role bawaan bisa diedit. Super Admin terkunci agar sistem tidak kehilangan admin.</div>
              </div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[16px] items-start max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[20px] py-[18px] px-[22px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="flex-1 h-fit flex gap-[14px] items-end">
                  <div className="w-[260px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
                    <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Nama role</div>
                    <label className="w-full h-[40px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <input type="text" defaultValue={"L2 – Project Supervisor"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
                    <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Deskripsi</div>
                    <label className="w-full h-[40px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] max-w-full focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                      <input type="text" defaultValue={"Analisis vs Baseline, putuskan Bug/CR, susun MoU, kelola board & release"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                    </label>
                  </div>
                  <div className="w-[150px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
                    <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Pihak</div>
                    <div className="w-full h-[40px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px]">
                      <div className="text-[14px] text-ink font-normal whitespace-nowrap">Tim Citius</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[14px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                <div className="w-fit shrink-0 h-fit flex gap-[8px] items-start">
                  <ToastButton message={"Disalin ke clipboard"} aria-label="Salin" className="w-fit shrink-0 h-fit flex gap-[8px] py-[7px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] text-left">
                    <CopyIcon className="size-[15px] shrink-0 text-ink" />
                  </ToastButton>
                  <DialogTrigger dialog="hapus" aria-label="Hapus" className="w-fit shrink-0 h-fit flex gap-[8px] py-[7px] px-[12px] justify-center items-center bg-primary-tint rounded-[9px] text-left">
                    <Trash2Icon className="size-[15px] shrink-0 text-danger-dark" />
                  </DialogTrigger>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] py-[11px] px-[16px] items-center bg-info-tint rounded-[10px]">
                <InfoIcon className="size-[16px] shrink-0 text-info-dark" />
                <div className="text-[13px] leading-[19px] flex-1 text-info-dark font-normal">{"Centang untuk memberi akses. Menu tanpa akses LIHAT otomatis disembunyikan dari sidebar & bottom nav. Perubahan berlaku saat user membuka/refresh aplikasi dan tercatat di Audit Log."}</div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
                <div className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[16px] items-center flex-wrap">
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">{"Hak akses per menu & fitur"}</div>
                  <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">31 dari 48 aktif</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[7px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] text-left">
                    <RotateCcwIcon className="size-[15px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Reset ke default</div>
                  </button>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[7px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] text-left">
                    <CopyIcon className="size-[15px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Salin dari role…</div>
                  </button>
                </div>
                <div data-table-scroll className="w-full overflow-x-auto">
                <div className="w-full min-w-[1048px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
                  <div className="flex-1 h-full flex gap-[6px] px-[16px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">MENU / FITUR</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[6px] justify-center items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">LIHAT</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[6px] justify-center items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">BUAT</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[6px] justify-center items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">UBAH</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[6px] justify-center items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">HAPUS</div>
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex gap-[6px] justify-center items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">SETUJUI</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex gap-[6px] justify-center items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">EXPORT</div>
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex gap-[6px] items-center">
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">CAKUPAN DATA</div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[34.5px] shrink-0 flex px-[16px] items-center bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
                  <div className="text-[11px] text-ink-3 font-bold tracking-[0.5px] whitespace-nowrap">OPERASIONAL</div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <LayoutDashboardIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Dashboard</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Dashboard" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <InboxIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Tiket / Inbox</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Tiket / Inbox" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Tiket / Inbox" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} />
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <UploadIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Import Tiket</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Import Tiket" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Import Tiket" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <LightbulbIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{"Klasifikasi & Analisis"}</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <KanbanIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Board Kanban</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Board Kanban" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Board Kanban" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <ListChecksIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Tugas Saya</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Tugas Saya" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Milik sendiri</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                
                <div className="w-full min-w-[1048px] h-[34.5px] shrink-0 flex px-[16px] items-center bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
                  <div className="text-[11px] text-ink-3 font-bold tracking-[0.5px] whitespace-nowrap">{"DOKUMEN & KREDIT"}</div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <FilePenLineIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">MoU</div>
                      <div className="text-[11px] text-ink-3 font-normal">Setujui = tanda tangan (customer)</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Setujui = tanda tangan (customer)" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Setujui = tanda tangan (customer)" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} />
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <WalletIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Kredit Mandays</div>
                      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Buat = Top-up manual</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Buat = Top-up manual" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} label="Buat = Top-up manual" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <RocketIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Release</div>
                      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Setujui = Publish Rilis</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Setujui = Publish Rilis" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Setujui = Publish Rilis" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} />
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <ChartColumnIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{"Laporan (SLA & respon)"}</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} />
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                
                <div className="w-full min-w-[1048px] h-[34.5px] shrink-0 flex px-[16px] items-center bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
                  <div className="text-[11px] text-ink-3 font-bold tracking-[0.5px] whitespace-nowrap">ADMINISTRASI</div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <UsersIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Master Data – User</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox defaultChecked size={20} label="Master Data – User" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} label="Master Data – User" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} />
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} />
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                      <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
                    </div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start bg-[#FAFAFA] border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <ShieldCheckIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink-3 font-semibold whitespace-nowrap">{"Role & Hak Akses"}</div>
                      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Hanya Super Admin</div>
                    </button>
                    <LockIcon className="size-[12px] shrink-0 text-ink-3" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="size-[20px] shrink-0 flex justify-center items-center bg-line-2 outline-[1.5px] outline-line-strong outline-offset-[-0.75px] rounded-[5px]" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="size-[20px] shrink-0 flex justify-center items-center bg-line-2 outline-[1.5px] outline-line-strong outline-offset-[-0.75px] rounded-[5px]" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="size-[20px] shrink-0 flex justify-center items-center bg-line-2 outline-[1.5px] outline-line-strong outline-offset-[-0.75px] rounded-[5px]" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="size-[20px] shrink-0 flex justify-center items-center bg-line-2 outline-[1.5px] outline-line-strong outline-offset-[-0.75px] rounded-[5px]" />
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="text-[13px] text-ink-3 font-normal whitespace-nowrap">—</div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <SettingsIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Pengaturan</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} label="Pengaturan" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="text-[13px] text-ink-3 font-normal whitespace-nowrap">—</div>
                  </div>
                </div>
                <div className="w-full min-w-[1048px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                  <div className="flex-1 h-full flex gap-[10px] px-[16px] items-center">
                    <HistoryIcon className="size-[16px] shrink-0 text-ink-2" />
                    <button type="button" className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start text-left">
                      <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Audit Log</div>
                    </button>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} label="Audit Log" />
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[90px] shrink-0 h-full flex justify-center items-center">
                    <div className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[80px] shrink-0 h-full flex justify-center items-center">
                    <Checkbox size={20} />
                  </div>
                  <div className="w-[170px] shrink-0 h-full flex items-center">
                    <div className="text-[13px] text-ink-3 font-normal whitespace-nowrap">—</div>
                  </div>
                </div>
                
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center max-w-full flex-wrap">
                <HistoryIcon className="size-[14px] shrink-0 text-ink-3" />
                <div className="text-[12px] text-ink-3 font-normal">Terakhir diubah Rudi (Super Admin) · 03-12-2026 10:21</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center rounded-[9px] text-left">
                  <div className="text-[14px] text-ink-2 font-semibold whitespace-nowrap">Batalkan</div>
                </BackButton>
                <ToastButton message={"Hak akses disimpan"} description={"Berlaku saat user membuka/refresh aplikasi · tercatat di Audit Log."} className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[9px] text-left">
                  <CheckIcon className="size-[15px] shrink-0 text-white" />
                  <div className="text-[14px] text-white font-semibold whitespace-nowrap">Simpan hak akses</div>
                </ToastButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
