import Link from "next/link";
import { ArrowLeftIcon, CheckIcon, ChevronDownIcon, ChevronUpIcon, CopyIcon, EllipsisVerticalIcon, InboxIcon, LayoutDashboardIcon, PencilIcon, PlusIcon, RotateCcwIcon, UserCogIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Switch } from "@/components/ui/controls";

/**
 * SA-M18 · Edit Hak Akses
 * Sumber: design-mockup-dssp.pen › 04b Mobile Super Admin (node UI65T), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function SAM18EditHakAkses() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        {/* Icon Button arrow-left */}
        <BackButton aria-label="Kembali" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[1px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Edit Hak Akses</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">L2 – Project Supervisor</div>
        </div>
        {/* Header Btn more */}
        <Link href="/sa-m00" aria-label="Menu lainnya" className="size-[40px] shrink-0 flex justify-center items-center rounded-full">
          <EllipsisVerticalIcon className="size-[20px] shrink-0 text-ink" />
        </Link>
      </div>
      {/* Content */}
      <div className="w-full flex-1 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Role Card */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="size-[40px] shrink-0 flex justify-center items-center bg-[#FFEDD5] rounded-[10px]">
              <UserCogIcon className="size-[19px] shrink-0 text-[#9A3412]" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[15px] text-ink font-bold whitespace-nowrap">L2 – Project Supervisor</div>
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Tim Citius · 2 user · 31/48 izin</div>
            </div>
            <PencilIcon className="size-[16px] shrink-0 text-ink-2" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
            <button type="button" className="flex-1 h-fit flex gap-[8px] py-[7px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] text-left min-w-0">
              <CopyIcon className="size-[15px] shrink-0 text-ink" />
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Salin dari…</div>
            </button>
            <button type="button" className="flex-1 h-fit flex gap-[8px] py-[7px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] text-left min-w-0">
              <RotateCcwIcon className="size-[15px] shrink-0 text-ink" />
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Reset default</div>
            </button>
          </div>
        </div>
        {/* Module OPERASIONAL */}
        <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px] overflow-hidden">
          <div className="w-full h-[40.5px] shrink-0 flex gap-[8px] py-[12px] px-[14px] items-center bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
            <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">OPERASIONAL</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">6 menu · 16 izin</div>
            <ChevronUpIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="w-full h-[129.5px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
            <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
              <LayoutDashboardIcon className="size-[17px] shrink-0 text-ink-2" />
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Dashboard</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <Switch defaultChecked label="Dashboard" />
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
              <button type="button" className="w-full h-fit shrink-0 flex gap-[6px] items-start text-left flex-wrap">
                <div className="flex-1 h-fit flex gap-[4px] py-[6px] px-[8px] justify-center items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-full min-w-0">
                  <CheckIcon className="size-[12px] shrink-0 text-primary" />
                  <div className="text-[12px] text-primary-hover font-semibold whitespace-nowrap">Lihat</div>
                </div>
                <div className="flex-1 h-fit flex gap-[4px] py-[6px] px-[8px] justify-center items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-full min-w-0">
                  <CheckIcon className="size-[12px] shrink-0 text-primary" />
                  <div className="text-[12px] text-primary-hover font-semibold whitespace-nowrap">Export</div>
                </div>
                <div className="flex-1 h-[1px] flex items-start" />
              </button>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Cakupan data</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
              </div>
            </div>
          </div>
          <div className="w-full h-[162.5px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-b border-line-2 -mb-[0.5px]">
            <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
              <InboxIcon className="size-[17px] shrink-0 text-ink-2" />
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Tiket / Inbox</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <Switch defaultChecked label="Tiket / Inbox" />
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
              <button type="button" className="w-full h-fit shrink-0 flex gap-[6px] items-start text-left flex-wrap">
                <div className="flex-1 h-fit flex gap-[4px] py-[6px] px-[8px] justify-center items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-full min-w-0">
                  <CheckIcon className="size-[12px] shrink-0 text-primary" />
                  <div className="text-[12px] text-primary-hover font-semibold whitespace-nowrap">Lihat</div>
                </div>
                <div className="flex-1 h-fit flex gap-[4px] py-[6px] px-[8px] justify-center items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-full min-w-0">
                  <CheckIcon className="size-[12px] shrink-0 text-primary" />
                  <div className="text-[12px] text-primary-hover font-semibold whitespace-nowrap">Buat</div>
                </div>
                <div className="flex-1 h-fit flex gap-[4px] py-[6px] px-[8px] justify-center items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-full min-w-0">
                  <CheckIcon className="size-[12px] shrink-0 text-primary" />
                  <div className="text-[12px] text-primary-hover font-semibold whitespace-nowrap">Ubah</div>
                </div>
              </button>
              <button type="button" className="w-full h-fit shrink-0 flex gap-[6px] items-start text-left flex-wrap">
                <div className="flex-1 h-fit flex gap-[4px] py-[6px] px-[8px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full min-w-0">
                  <PlusIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Hapus</div>
                </div>
                <div className="flex-1 h-fit flex gap-[4px] py-[6px] px-[8px] justify-center items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-full min-w-0">
                  <CheckIcon className="size-[12px] shrink-0 text-primary" />
                  <div className="text-[12px] text-primary-hover font-semibold whitespace-nowrap">Export</div>
                </div>
                <div className="flex-1 h-[1px] flex items-start" />
              </button>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Cakupan data</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="w-[150px] shrink-0 h-[34px] flex gap-[6px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                <div className="text-[12px] text-ink font-normal whitespace-nowrap">Semua</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <ChevronDownIcon className="size-[13px] shrink-0 text-ink-3" />
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex py-[11px] px-[14px] justify-center items-start">
            <div className="text-[13px] text-primary font-semibold whitespace-nowrap">+4 menu lainnya</div>
          </div>
        </div>
        {/* Module DOKUMEN & KREDIT */}
        <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px] overflow-hidden">
          <div className="w-full h-fit shrink-0 flex gap-[8px] py-[12px] px-[14px] items-center">
            <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{"DOKUMEN & KREDIT"}</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">4 menu · 13 izin</div>
            <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
        </div>
        {/* Module ADMINISTRASI */}
        <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px] overflow-hidden">
          <div className="w-full h-fit shrink-0 flex gap-[8px] py-[12px] px-[14px] items-center">
            <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">ADMINISTRASI</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">6 menu · 2 izin</div>
            <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
        </div>
        <div className="w-full flex-1 flex items-start" />
        {/* Save Bar */}
        <div className="w-full h-fit shrink-0 flex gap-[8px] pt-[4px] items-start">
          <BackButton className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] text-left">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
          </BackButton>
          <Link href="/sa-m17" className="flex-1 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[9px] min-w-0">
            <CheckIcon className="size-[15px] shrink-0 text-white" />
            <div className="text-[14px] text-white font-semibold whitespace-nowrap">Simpan hak akses</div>
          </Link>
        </div>
      </div>
    </div>
  );
}
