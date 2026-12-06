import { ArrowLeftIcon, CalendarIcon, RocketIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Checkbox } from "@/components/ui/controls";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";
import { ToastButton } from "@/components/ui/toast";

/**
 * T-M12 · Buat Release (pilih tiket)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node D49V0R), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TM12BuatReleasePilihTiket() {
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
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Buat Release</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Draft · Baseline v1.2</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Field Versi */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Versi</div>
            <div className="text-[13px] text-primary font-semibold whitespace-nowrap">*</div>
          </div>
          <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <input type="text" defaultValue={"Baseline v1.2"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </label>
        </div>
        {/* Field Tanggal rilis */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Tanggal rilis</div>
          </div>
          <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
            <input type="text" defaultValue={"12-12-2026"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </label>
        </div>
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">Tiket menunggu rilis (3 dipilih)</div>
        {/* Pick C-2612/0009 */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-center bg-surface outline outline-primary outline-offset-[-0.5px] rounded-[12px]">
          <Checkbox defaultChecked size={18} label="Tiket menunggu rilis (3 dipilih)" />
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[11px] text-primary font-bold whitespace-nowrap">C-2612/0009</div>
            <div className="text-[13px] leading-[18px] w-full text-ink font-medium">Notifikasi email Helpdesk tidak terkirim</div>
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
            <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
          </div>
        </div>
        {/* Pick C-2612/0019 */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-center bg-surface outline outline-primary outline-offset-[-0.5px] rounded-[12px]">
          <Checkbox defaultChecked size={18} label="Bug" />
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[11px] text-primary font-bold whitespace-nowrap">C-2612/0019</div>
            <div className="text-[13px] leading-[18px] w-full text-ink font-medium">Driver tidak muncul di pilihan</div>
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
            <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
          </div>
        </div>
        {/* Pick C-2612/0006 */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-center bg-surface outline outline-primary outline-offset-[-0.5px] rounded-[12px]">
          <Checkbox defaultChecked size={18} label="Bug" />
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[11px] text-primary font-bold whitespace-nowrap">C-2612/0006</div>
            <div className="text-[13px] leading-[18px] w-full text-ink font-medium">Tambah halaman pengumuman HR</div>
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
            <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
          </div>
        </div>
        {/* Pick C-2612/0011 */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <Checkbox size={18} label="CR" />
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[11px] text-ink-3 font-bold whitespace-nowrap">C-2612/0011</div>
            <div className="text-[13px] leading-[18px] w-full text-ink-3 font-medium">Total jam lembur salah dibulatkan</div>
          </div>
          <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Masih UAT</div>
        </div>
      </div>
      <div className="w-full flex-1 flex items-start" />
      {/* Sticky Footer */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[88.5px] shrink-0 flex gap-[10px] pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px] flex-wrap">
        {/* Button Simpan draft */}
        <ToastButton message={"Draft disimpan"} className="flex-1 h-[48px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left min-w-0">
          <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Simpan draft</div>
        </ToastButton>
        {/* Button Publish Rilis */}
        <DialogTrigger dialog="publish-release" className="flex-1 h-[48px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] min-w-0">
          <RocketIcon className="size-[16px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Publish Rilis</div>
        </DialogTrigger>
      </div>
    </div>
  );
}
