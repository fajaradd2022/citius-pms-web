import { BanIcon, BatteryFullIcon, CalendarIcon, CheckIcon, CircleCheckIcon, CopyIcon, EyeIcon, InfoIcon, MessageSquareIcon, PencilIcon, Share2Icon, SignalIcon, WifiIcon, XIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * P-05 · Mobile – Bottom Sheet, Dialog & Toast
 * Sumber: design-mockup-dssp.pen › 05 Pop-up (node R6uo2), 1806x1033 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function P05MobileBottomSheetDialogToast() {
  return (
    <div className="w-fit h-fit flex flex-col gap-[6px] p-[48px] items-start bg-canvas rounded-[24px] min-h-screen">
      <div className="text-[28px] text-ink font-bold whitespace-nowrap">{"Mobile – Bottom Sheet, Dialog & Toast"}</div>
      <div className="text-[15px] leading-[23px] w-full text-ink-2 font-normal">{"Di mobile, menu & filter memakai bottom sheet; konfirmasi memakai dialog tengah dengan tombol penuh."}</div>
      {/* Phones Row */}
      <div className="w-fit h-fit shrink-0 flex gap-[50px] pt-[24px] items-start">
        {/* PM-01 Sheet Menu Tiket (⋯) */}
        <div className="w-[390px] shrink-0 h-[844px] flex flex-col items-start bg-canvas overflow-hidden relative">
          <div className="w-full h-[52px] shrink-0 flex px-[28px] justify-between items-center relative z-0">
            <div className="text-[15px] text-ink font-semibold whitespace-nowrap">09:41</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <SignalIcon className="size-[16px] shrink-0 text-ink" />
              <WifiIcon className="size-[16px] shrink-0 text-ink" />
              <BatteryFullIcon className="size-[16px] shrink-0 text-ink" />
            </div>
          </div>
          <div className="w-full flex-1 flex flex-col gap-[12px] p-[16px] items-start bg-canvas relative z-1">
            <div className="w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[24px] text-ink font-bold whitespace-nowrap">Tiket</div>
              </div>
            </div>
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
          </div>
          <div className="w-[390px] h-[844px] absolute left-0 top-0 flex flex-col justify-end items-start bg-ink/50 z-2">
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] pt-[10px] px-[20px] pb-[32px] items-start bg-surface rounded-[20px_20px_0px_0px]">
              <div className="w-full h-fit shrink-0 flex pb-[6px] justify-center items-start">
                <div className="w-[40px] shrink-0 h-[4px] flex items-start bg-line rounded-full" />
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[2px] pb-[8px] items-start">
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0014</div>
                <div className="text-[16px] leading-[24px] w-full text-ink font-bold">SLP – Ubah flow approval SLP</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[14px] py-[13px] px-[4px] items-center">
                <EyeIcon className="size-[20px] shrink-0 text-ink-2" />
                <div className="text-[15px] text-ink font-normal whitespace-nowrap">Lihat detail</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[14px] py-[13px] px-[4px] items-center">
                <MessageSquareIcon className="size-[20px] shrink-0 text-ink-2" />
                <div className="text-[15px] text-ink font-normal whitespace-nowrap">Balas / tambah info</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[14px] py-[13px] px-[4px] items-center">
                <PencilIcon className="size-[20px] shrink-0 text-ink-2" />
                <div className="text-[15px] text-ink font-normal whitespace-nowrap">Ubah permintaan</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[14px] py-[13px] px-[4px] items-center">
                <CopyIcon className="size-[20px] shrink-0 text-ink-2" />
                <div className="text-[15px] text-ink font-normal whitespace-nowrap">Salin nomor tiket</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[14px] py-[13px] px-[4px] items-center">
                <Share2Icon className="size-[20px] shrink-0 text-ink-2" />
                <div className="text-[15px] text-ink font-normal whitespace-nowrap">Bagikan link</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[14px] py-[13px] px-[4px] items-center">
                <BanIcon className="size-[20px] shrink-0 text-primary" />
                <div className="text-[15px] text-primary font-normal whitespace-nowrap">Batalkan tiket</div>
              </div>
            </div>
          </div>
        </div>
        {/* PM-02 Sheet Filter */}
        <div className="w-[390px] shrink-0 h-[844px] flex flex-col items-start bg-canvas overflow-hidden relative">
          <div className="w-full h-[52px] shrink-0 flex px-[28px] justify-between items-center relative z-0">
            <div className="text-[15px] text-ink font-semibold whitespace-nowrap">09:41</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <SignalIcon className="size-[16px] shrink-0 text-ink" />
              <WifiIcon className="size-[16px] shrink-0 text-ink" />
              <BatteryFullIcon className="size-[16px] shrink-0 text-ink" />
            </div>
          </div>
          <div className="w-full flex-1 flex flex-col gap-[12px] p-[16px] items-start bg-canvas relative z-1">
            <div className="w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[24px] text-ink font-bold whitespace-nowrap">Tiket</div>
              </div>
            </div>
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
          </div>
          <div className="w-[390px] h-[844px] absolute left-0 top-0 flex flex-col justify-end items-start bg-ink/50 z-2">
            <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] pt-[10px] px-[20px] pb-[32px] items-start bg-surface rounded-[20px_20px_0px_0px]">
              <div className="w-full h-fit shrink-0 flex pb-[6px] justify-center items-start">
                <div className="w-[40px] shrink-0 h-[4px] flex items-start bg-line rounded-full" />
              </div>
              <div className="w-full h-fit shrink-0 flex pb-[8px] justify-between items-center">
                <div className="text-[18px] text-ink font-bold whitespace-nowrap">Filter</div>
                <div className="text-[14px] text-primary font-semibold whitespace-nowrap">Reset</div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[6px] items-start">
                <div className="text-[13px] text-ink-2 font-semibold whitespace-nowrap">Status</div>
                <ChoiceGroup defaultIndex={0} className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Aktif</div>
                  </button>
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Perlu Aksi</div>
                  </button>
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Selesai</div>
                  </button>
                </ChoiceGroup>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[6px] items-start">
                <div className="text-[13px] text-ink-2 font-semibold whitespace-nowrap">Jenis</div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-full text-left">
                    <div className="text-[13px] text-primary-hover font-medium whitespace-nowrap">Bug</div>
                  </button>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-primary-tint outline outline-primary outline-offset-[-0.5px] rounded-full text-left">
                    <div className="text-[13px] text-primary-hover font-medium whitespace-nowrap">CR</div>
                  </button>
                  <button type="button" className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap">Pertanyaan</div>
                  </button>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[6px] items-start">
                <div className="text-[13px] text-ink-2 font-semibold whitespace-nowrap">Modul</div>
                <ChoiceGroup defaultIndex={0} className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">SLP</div>
                  </button>
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">HR</div>
                  </button>
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Canteen</div>
                  </button>
                  <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
                    <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">Inventory</div>
                  </button>
                </ChoiceGroup>
              </div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
                <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Periode</div>
                </div>
                <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                  <CalendarIcon className="size-[16px] shrink-0 text-ink-3" />
                  <div className="text-[14px] text-ink font-normal whitespace-nowrap">01-12-2026 – 31-12-2026</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] pt-[12px] items-start">
                <BackButton className="flex-1 h-[46px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Batal</div>
                </BackButton>
                <button type="button" className="flex-1 h-[46px] flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
                  <div className="text-[14px] text-white font-semibold whitespace-nowrap">Terapkan (6)</div>
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* PM-03 Dialog Konfirmasi Mobile */}
        <div className="w-[390px] shrink-0 h-[844px] flex flex-col items-start bg-canvas overflow-hidden relative">
          <div className="w-full h-[52px] shrink-0 flex px-[28px] justify-between items-center relative z-0">
            <div className="text-[15px] text-ink font-semibold whitespace-nowrap">09:41</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <SignalIcon className="size-[16px] shrink-0 text-ink" />
              <WifiIcon className="size-[16px] shrink-0 text-ink" />
              <BatteryFullIcon className="size-[16px] shrink-0 text-ink" />
            </div>
          </div>
          <div className="w-full flex-1 flex flex-col gap-[12px] p-[16px] items-start bg-canvas relative z-1">
            <div className="w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[24px] text-ink font-bold whitespace-nowrap">Tiket</div>
              </div>
            </div>
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
          </div>
          <div className="w-[390px] h-[844px] absolute left-0 top-0 flex p-[20px] justify-center items-center bg-ink/50 z-2">
            <div className="flex-1 h-fit flex flex-col gap-[14px] p-[24px] items-center bg-surface rounded-[20px]">
              <div className="size-[56px] shrink-0 flex justify-center items-center bg-success-tint rounded-full">
                <CheckIcon className="size-[26px] shrink-0 text-success-dark" />
              </div>
              <div className="text-[18px] text-ink font-bold whitespace-nowrap">Setujui ruang lingkup v2?</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal text-center">Developer lalu menentukan mandays & jadwal dan pengerjaan dimulai otomatis. Sebelum Under Development Anda masih bisa membatalkan persetujuan.</div>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] pt-[6px] items-start">
                <button type="button" className="w-full h-[48px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-success rounded-[10px] text-left">
                  <CheckIcon className="size-[16px] shrink-0 text-white" />
                  <div className="text-[14px] text-white font-semibold whitespace-nowrap">Ya, Setujui</div>
                </button>
                <BackButton className="w-full h-[44px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center rounded-[10px] text-left">
                  <div className="text-[14px] text-ink-2 font-semibold whitespace-nowrap">Batal</div>
                </BackButton>
              </div>
            </div>
          </div>
        </div>
        {/* PM-04 Toast & Snackbar Mobile */}
        <div className="w-[390px] shrink-0 h-[844px] flex flex-col items-start bg-canvas overflow-hidden relative">
          <div className="w-full h-[52px] shrink-0 flex px-[28px] justify-between items-center relative z-0">
            <div className="text-[15px] text-ink font-semibold whitespace-nowrap">09:41</div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <SignalIcon className="size-[16px] shrink-0 text-ink" />
              <WifiIcon className="size-[16px] shrink-0 text-ink" />
              <BatteryFullIcon className="size-[16px] shrink-0 text-ink" />
            </div>
          </div>
          <div className="w-full flex-1 flex flex-col gap-[12px] p-[16px] items-start bg-canvas relative z-1">
            <div className="w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[24px] text-ink font-bold whitespace-nowrap">Tiket</div>
              </div>
            </div>
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
            <div className="w-full h-[96px] shrink-0 flex items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]" />
          </div>
          <div className="w-[358px] h-fit absolute left-[16px] top-[52px] flex items-start z-2">
            <div className="w-[358px] shrink-0 h-fit shadow-[0px_8px_24px_#1118271F] flex gap-[12px] p-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
              <CircleCheckIcon className="size-[20px] shrink-0 text-success" />
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
                <div className="text-[14px] leading-[19px] w-full text-ink font-semibold">Hasil cek terkirim</div>
                <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">Terima kasih! Tim akan menyiapkan rilis.</div>
              </div>
              <XIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
          </div>
          <div className="w-[358px] h-fit absolute left-[16px] top-[740px] flex items-start z-3">
            <div className="w-[358px] shrink-0 h-fit shadow-[0px_8px_24px_#1118271F] flex gap-[12px] p-[16px] items-start bg-ink rounded-[12px]">
              <InfoIcon className="size-[20px] shrink-0 text-info" />
              <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
                <div className="text-[14px] leading-[19px] w-full text-white font-semibold">Tiket dibatalkan</div>
                <div className="text-[13px] text-[#FCA5A5] font-semibold whitespace-nowrap">Urungkan</div>
              </div>
              <XIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
