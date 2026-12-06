import Link from "next/link";
import { ArrowLeftIcon, ChevronRightIcon, CircleCheckIcon, CircleXIcon, ClipboardCheckIcon, ExternalLinkIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * C-M09 · UAT – Cek Hasil
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node Zezhg), 390x776 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM09UATCekHasil() {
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
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Cek Hasil Pekerjaan</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0011 · HR</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* UAT Head */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[16px] items-start bg-warning-tint outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[14px]">
          <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
            <ClipboardCheckIcon className="size-[18px] shrink-0 text-warning-dark" />
            <div className="text-[14px] text-warning-dark font-bold whitespace-nowrap">Siap Anda cek</div>
          </div>
          <div className="text-[13px] leading-[20px] w-full text-warning-dark font-normal">Mohon cek di server UAT, lalu beri tanda Sesuai / Belum Sesuai. Batas 5 HK (s.d. 12 Des 2026); jika tidak dijawab dianggap OK.</div>
        </div>
        <div className="text-[18px] leading-[27px] w-full text-ink font-bold">HR – Export data karyawan per divisi</div>
        {/* Catatan Developer */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">Catatan dari tim</div>
          <div className="text-[13px] leading-[20px] w-full text-ink font-normal">Menu: HR › Karyawan › Export. Pilih divisi lalu klik Export Excel. Sudah diuji dengan 3 divisi.</div>
        </div>
        {/* UAT Link */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] p-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
          <ExternalLinkIcon className="size-[18px] shrink-0 text-primary" />
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Buka server UAT</div>
            <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">uat.intraweb-dssp.co.id</div>
          </div>
          <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
        </div>
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">Hasil pengecekan</div>
        {/* Choice */}
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
          <div className="flex-1 h-fit flex flex-col gap-[6px] p-[14px] items-center bg-success-tint outline-[2px] outline-success outline-offset-[-1px] rounded-[12px] min-w-0">
            <CircleCheckIcon className="size-[24px] shrink-0 text-success-dark" />
            <div className="text-[14px] text-success-dark font-bold whitespace-nowrap">Sesuai</div>
          </div>
          <label className="flex-1 h-fit flex flex-col gap-[6px] p-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <CircleXIcon className="size-[24px] shrink-0 text-ink-2" />
            <textarea defaultValue={"Belum Sesuai"} rows={3} className="text-[14px] font-bold min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </label>
        </div>
        {/* Field Catatan (opsional) */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Catatan (opsional)</div>
          </div>
          <label className="w-full h-[72px] shrink-0 flex gap-[8px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <textarea defaultValue={"Sudah sesuai, terima kasih."} rows={3} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </label>
        </div>
      </div>
      {/* Action Bar */}
      <Link href="/c-m15" className="mt-auto sticky bottom-0 z-20 w-full h-[88.5px] shrink-0 flex pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px]">
        {/* Button Kirim Hasil Cek */}
        <div className="flex-1 h-[48px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] min-w-0">
          <div className="text-[14px] text-white font-semibold whitespace-nowrap">Kirim Hasil Cek</div>
        </div>
      </Link>
    </div>
  );
}
