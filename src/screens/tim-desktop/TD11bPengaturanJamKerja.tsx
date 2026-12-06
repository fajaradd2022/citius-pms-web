import Link from "next/link";
import { ArrowRightIcon, BotIcon, CheckIcon, ChevronDownIcon, Clock3Icon, CoffeeIcon, DownloadIcon, InfoIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Switch } from "@/components/ui/controls";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-D11b · Pengaturan – Jam Kerja
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node U9koZL), 1440x1342 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD11bPengaturanJamKerja() {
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
            <button type="button" className="w-[97px] shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px] text-left">
              <div className="text-[14px] text-primary font-bold whitespace-nowrap">Jam Kerja</div>
            </button>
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
            <Link href="/t-d11i" className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start">
              <div className="text-[14px] text-ink-2 font-medium whitespace-nowrap">API</div>
            </Link>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[16px] items-center bg-info-tint rounded-[10px] max-w-full">
            <InfoIcon className="size-[16px] shrink-0 text-info-dark" />
            <div className="text-[13px] text-info-dark font-normal">{"Jam kerja & hari libur dipakai untuk menghitung semua SLA (jam kerja / HK). Perubahan berlaku untuk tahap yang dimulai setelah disimpan."}</div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[20px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[16px] items-start max-xl:w-full min-w-0">
              <div className="w-full h-fit shrink-0 flex flex-col py-[16px] px-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[15px] text-ink font-bold whitespace-nowrap">{"Hari & jam kerja"}</div>
                    <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Hari non-aktif tidak dihitung dalam SLA.</div>
                  </div>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Senin</div>
                  </div>
                  <Switch defaultChecked label="Senin" />
                  <label className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"08:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">s.d.</div>
                  <label className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"17:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <label className="w-[150px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <CoffeeIcon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"12:00–13:00"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Selasa</div>
                  </div>
                  <Switch defaultChecked label="Selasa" />
                  <label className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"08:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">s.d.</div>
                  <label className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"17:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <label className="w-[150px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <CoffeeIcon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"12:00–13:00"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Rabu</div>
                  </div>
                  <Switch defaultChecked label="Rabu" />
                  <label className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"08:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">s.d.</div>
                  <label className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"17:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <label className="w-[150px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <CoffeeIcon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"12:00–13:00"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Kamis</div>
                  </div>
                  <Switch defaultChecked label="Kamis" />
                  <label className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"08:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">s.d.</div>
                  <label className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"17:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <label className="w-[150px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <CoffeeIcon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"12:00–13:00"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Jumat</div>
                  </div>
                  <Switch defaultChecked label="Jumat" />
                  <label className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"08:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">s.d.</div>
                  <label className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"17:00"} className="text-[14px] font-semibold min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                  <label className="w-[150px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
                    <CoffeeIcon className="size-[15px] shrink-0 text-ink-3" />
                    <input type="text" defaultValue={"12:00–13:00"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
                  </label>
                </div>
                <div className="w-[720px] h-[68.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Sabtu</div>
                  </div>
                  <Switch label="Sabtu" />
                  <div className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">—</div>
                  </div>
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">s.d.</div>
                  <div className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[150px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <CoffeeIcon className="size-[15px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-normal whitespace-nowrap">—</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[16px] py-[14px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Minggu</div>
                  </div>
                  <Switch label="Minggu" />
                  <div className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">—</div>
                  </div>
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">s.d.</div>
                  <div className="w-[110px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <Clock3Icon className="size-[15px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">—</div>
                  </div>
                  <div className="w-[150px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <CoffeeIcon className="size-[15px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-normal whitespace-nowrap">—</div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col py-[16px] px-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[15px] text-ink font-bold whitespace-nowrap">Zona waktu</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[16px] py-[14px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Zona waktu sistem</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">{"Dipakai untuk jam di WA, laporan & SLA."}</div>
                  </div>
                  <div className="w-[260px] shrink-0 h-[40px] flex gap-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                    <div className="text-[13px] text-ink font-normal whitespace-nowrap">WIB (UTC+7) · Asia/Jakarta</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <ChevronDownIcon className="size-[14px] shrink-0 text-ink-3" />
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col py-[16px] px-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[15px] text-ink font-bold whitespace-nowrap">Master hari libur</div>
                    <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">{"Libur nasional & cuti bersama — tidak dihitung dalam SLA."}</div>
                  </div>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                    <DownloadIcon className="size-[14px] shrink-0 text-ink" />
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Import libur nasional</div>
                  </button>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px] text-left">
                    <PlusIcon className="size-[14px] shrink-0 text-white" />
                    <div className="text-[13px] text-white font-semibold whitespace-nowrap">Tambah</div>
                  </button>
                </div>
                <div className="w-[720px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">25-12-2026</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">Hari Raya Natal</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">Libur nasional</div>
                  </div>
                  <button type="button" aria-label="Ubah" className="size-[32px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px] text-left">
                    <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                  </button>
                  <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[32px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[8px] text-left">
                    <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                  </DialogTrigger>
                </div>
                <div className="w-[720px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">26-12-2026</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">Cuti bersama Natal</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
                    <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">Cuti bersama</div>
                  </div>
                  <button type="button" aria-label="Ubah" className="size-[32px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px] text-left">
                    <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                  </button>
                  <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[32px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[8px] text-left">
                    <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                  </DialogTrigger>
                </div>
                <div className="w-[720px] h-[64.5px] shrink-0 flex gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px] max-w-full">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">01-01-2027</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">Tahun Baru 2027</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">Libur nasional</div>
                  </div>
                  <button type="button" aria-label="Ubah" className="size-[32px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px] text-left">
                    <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                  </button>
                  <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[32px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[8px] text-left">
                    <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                  </DialogTrigger>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[16px] py-[14px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[14px] text-ink font-semibold whitespace-nowrap">16-02-2027</div>
                    <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">Tahun Baru Imlek</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">Libur nasional</div>
                  </div>
                  <button type="button" aria-label="Ubah" className="size-[32px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px] text-left">
                    <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                  </button>
                  <DialogTrigger dialog="hapus" aria-label="Hapus" className="size-[32px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[8px] text-left">
                    <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                  </DialogTrigger>
                </div>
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
            <div className="w-[340px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-xl:w-full max-w-full">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">Riwayat perubahan</div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] p-[12px] items-start bg-canvas rounded-[10px]">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Batas UAT</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">04-12 16:20</div>
                  </div>
                  <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                    <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">7 HK</div>
                    <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[12px] text-ink font-bold whitespace-nowrap">5 HK</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Super Admin</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] p-[12px] items-start bg-canvas rounded-[10px]">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Saldo awal kredit</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">01-12 09:00</div>
                  </div>
                  <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                    <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">30 md</div>
                    <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[12px] text-ink font-bold whitespace-nowrap">40 md</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Super Admin</div>
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] p-[12px] items-start bg-canvas rounded-[10px]">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Respon awal</div>
                    <div className="flex-1 h-[1px] flex items-start" />
                    <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">28-11 10:15</div>
                  </div>
                  <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                    <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">2 jam</div>
                    <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[12px] text-ink font-bold whitespace-nowrap">1 jam</div>
                    <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· Super Admin</div>
                  </div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[20px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <BotIcon className="size-[16px] shrink-0 text-ink-2" />
                  <div className="text-[14px] text-ink font-bold whitespace-nowrap">AI intake (fase berikutnya)</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <Switch label="AI intake (fase berikutnya)" />
                </div>
                <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">Nonaktif. Fase 1 memakai deteksi kata kunci tanpa AI; data tiket tidak keluar dari server Citius.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
