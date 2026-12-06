import { ArrowLeftIcon, InfoIcon, PenLineIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { DialogTrigger } from "@/components/dialogs/DialogTrigger";

/**
 * C-M08 · MoU – Tinjau & Setujui
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node D7MjEI), 390x837 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM08MoUTinjauSetujui() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">MOU-2612-0007</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Menunggu persetujuan Anda</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* MoU Summary */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
          <div className="w-fit h-fit shrink-0 flex gap-[6px] py-[4px] px-[10px] items-center bg-warning-tint rounded-full">
            <div className="size-[6px] shrink-0 bg-warning-dark rounded-[50%]" />
            <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">Menunggu Persetujuan Anda</div>
          </div>
          <div className="w-full h-fit shrink-0 flex justify-between items-end">
            <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Total estimasi</div>
              <div className="text-[24px] text-ink font-bold whitespace-nowrap">6 mandays</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-end">
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Tersedia → setelah rilis</div>
              <div className="text-[14px] text-success-dark font-bold whitespace-nowrap">28 → 22 md</div>
            </div>
          </div>
        </div>
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">3 Change Request dalam MoU ini</div>
        {/* CR C-2612/0026 */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex justify-between items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0026</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">SLP</div>
              </div>
            </div>
            <div className="text-[14px] text-ink font-bold whitespace-nowrap">2 md</div>
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">Tampilkan sisa saldo SLP di form pengajuan</div>
          <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Lihat rincian ruang lingkup</div>
        </div>
        {/* CR C-2612/0022 */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex justify-between items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0022</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Leave Permit</div>
              </div>
            </div>
            <div className="text-[14px] text-ink font-bold whitespace-nowrap">3 md</div>
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">Ubah aturan saldo Leave Permit</div>
          <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Lihat rincian ruang lingkup</div>
        </div>
        {/* CR C-2612/0018 */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="w-full h-fit shrink-0 flex justify-between items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0018</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Overtime</div>
              </div>
            </div>
            <div className="text-[14px] text-ink font-bold whitespace-nowrap">1 md</div>
          </div>
          <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">Tambah kolom NIK di laporan Overtime</div>
          <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Lihat rincian ruang lingkup</div>
        </div>
        {/* Note */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-start bg-info-tint rounded-[12px]">
          <InfoIcon className="size-[16px] shrink-0 text-info-dark" />
          <div className="text-[12px] leading-[18px] flex-1 text-info-dark font-normal">Dengan menyetujui, 6 mandays dialokasikan ke MoU ini dan pengerjaan dimulai. Kredit baru dipotong saat rilis.</div>
        </div>
      </div>
      {/* Action Bar */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-[140.5px] shrink-0 flex flex-col gap-[8px] pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px]">
        {/* Button Setujui & Tanda Tangani */}
        <DialogTrigger dialog="setujui-mou" className="w-full h-[48px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
          <PenLineIcon className="size-[16px] shrink-0 text-white" />
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Setujui & Tanda Tangani</div>
        </DialogTrigger>
        {/* Button Tidak Setuju */}
        <DialogTrigger dialog="tidak-setuju-mou" className="w-full h-[44px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
          <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Tidak Setuju</div>
        </DialogTrigger>
      </div>
    </div>
  );
}
