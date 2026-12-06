import Link from "next/link";
import { BadgeCheckIcon, BellIcon, EllipsisVerticalIcon, FilePenLineIcon, LifeBuoyIcon, MessageCircleIcon, PlusIcon, UserRoundIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";

/**
 * C-M00 · Menu ⋮ (Customer)
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node ZlVzm), 390x913 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM00MenuCustomer() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center relative z-1">
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Jumat, 5 Des</div>
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">Halo, Pak Budi</div>
        </div>
        {/* Header Btn bell */}
        <Link href="/c-m11" aria-label="Notifikasi" className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
          <BellIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
          <div className="size-[9px] absolute left-[23px] top-[9px] bg-primary outline-[2px] outline-white outline-offset-[-1px] rounded-[50%] z-1" />
        </Link>
        {/* Header Btn more */}
        <BackButton aria-label="Menu lainnya" className="size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative text-left">
          <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
        </BackButton>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[22px] pt-[4px] px-[16px] pb-[24px] items-start relative z-2">
        {/* Need Action */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">Perlu tindakan Anda</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-warning-tint rounded-full">
              <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">3</div>
            </div>
          </div>
          <Link href="/c-m08" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-center bg-surface outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[14px]">
            <div className="size-[40px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[12px]">
              <FilePenLineIcon className="size-[18px] shrink-0 text-warning-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[11px] text-warning-dark font-bold whitespace-nowrap">MoU siap ditandatangani</div>
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">3 CR · total 6 mandays</div>
              <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">MOU-2612-0007</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px]">
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">Tanda Tangani</div>
            </div>
          </Link>
          <Link href="/c-m08" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-center bg-surface outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[14px]">
            <div className="size-[40px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[12px]">
              <MessageCircleIcon className="size-[18px] shrink-0 text-warning-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[11px] text-warning-dark font-bold whitespace-nowrap">Butuh info Anda</div>
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Cara input klaim kacamata</div>
              <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">C-2612/0027</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px]">
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">Jawab</div>
            </div>
          </Link>
          <Link href="/c-m08" className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-center bg-surface outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[14px]">
            <div className="size-[40px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[12px]">
              <BadgeCheckIcon className="size-[18px] shrink-0 text-warning-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[11px] text-warning-dark font-bold whitespace-nowrap">Siap dicek (UAT)</div>
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Tombol Submit Car Request</div>
              <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">C-2612/0025</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px]">
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">Mulai UAT</div>
            </div>
          </Link>
        </div>
        {/* Active Tickets */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">Tiket aktif</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[13px] text-primary font-semibold whitespace-nowrap">Lihat semua</div>
          </div>
          <Link href="/c-m07" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">C-2612/0014</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">SLP</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
            </div>
            <div className="text-[15px] leading-[20px] w-full text-ink font-semibold">SLP – Ubah flow approval SLP</div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-[#E0E7FF] rounded-full">
                <div className="size-[6px] shrink-0 bg-navy rounded-[50%]" />
                <div className="text-[12px] text-navy font-semibold whitespace-nowrap">Under Development</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">03-12-2026</div>
            </div>
          </Link>
          <Link href="/c-m07" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">C-2612/0029</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Training</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
            </div>
            <div className="text-[15px] leading-[20px] w-full text-ink font-semibold">Error saat export sertifikat Training ke PDF</div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-info-tint rounded-full">
                <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                <div className="text-[12px] text-info-dark font-semibold whitespace-nowrap">Sedang Ditinjau</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12-2026</div>
            </div>
          </Link>
          <Link href="/c-m07" className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">C-2612/0031</div>
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Canteen</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
            </div>
            <div className="text-[15px] leading-[20px] w-full text-ink font-semibold">Tambah menu vegetarian di master Canteen</div>
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center bg-line-2 rounded-full">
                <div className="size-[6px] shrink-0 bg-ink-soft rounded-[50%]" />
                <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">Diterima</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">05-12-2026</div>
            </div>
          </Link>
        </div>
      </div>
      <CustomerTabBar active="Beranda" />
      <div className="w-full h-[913px] absolute left-0 top-0 flex items-start bg-ink/30 z-5" />
      {/* Kebab Menu */}
      <div className="w-[260px] h-fit [filter:drop-shadow(0px_12px_16px_#11182740)] absolute right-[12px] top-[96px] flex flex-col py-[6px] items-start bg-surface rounded-[14px] z-6 origin-top-right animate-pop-in">
        {/* Item Akun */}
        <Link href="/c-m10" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center">
          <UserRoundIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] text-ink font-medium whitespace-nowrap">Akun</div>
        </Link>
        <div className="w-full h-[1px] shrink-0 bg-line-2" />
        {/* Item Bantuan */}
        <button type="button" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center text-left">
          <LifeBuoyIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] text-ink font-medium whitespace-nowrap">Bantuan</div>
        </button>
        <div className="w-full h-[1px] shrink-0 bg-line-2" />
      </div>
    </div>
  );
}
