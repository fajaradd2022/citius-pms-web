import Link from "next/link";
import { CheckIcon, EyeIcon, LockIcon, TicketIcon, UserRoundIcon } from "lucide-react";
import { Checkbox } from "@/components/ui/controls";

/**
 * C-D00 · Login (Desktop)
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node lq2sv), 1440x900 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD00LoginDesktop() {
  return (
    <div className="w-full min-h-screen flex items-stretch bg-surface">
      {/* Brand Panel */}
      <div className="w-[620px] max-xl:w-[480px] shrink-0 min-h-screen flex flex-col max-lg:hidden gap-[24px] p-[56px] justify-between items-start [background-image:linear-gradient(-165.924deg,_#B91C1C_7.417%,_#DC2626_58.517%,_#EF4444_92.583%)] bg-no-repeat bg-[length:100%_100%]">
        {/* Brand Logo */}
        <div className="w-fit h-fit shrink-0 flex gap-[12px] items-center">
          <div className="size-[40px] shrink-0 flex justify-center items-center bg-surface rounded-[10px]">
            <TicketIcon className="size-[22px] shrink-0 text-primary" />
          </div>
          <div className="text-[20px] text-white font-bold whitespace-nowrap">Citius PMS</div>
        </div>
        {/* Brand Copy */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] items-start">
          <div className="text-[34px] leading-[41px] w-full text-white font-bold">Project Management System untuk Intraweb PT DSSP Power Sumsel.</div>
          <div className="text-[16px] leading-[24px] w-full text-primary-tint font-normal">Notifikasi langsung via WhatsApp.</div>
          <div className="w-fit h-fit shrink-0 flex flex-col gap-[10px] pt-[8px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
              <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface/20 rounded-full">
                <CheckIcon className="size-[13px] shrink-0 text-white" />
              </div>
              <div className="text-[14px] text-white font-normal whitespace-nowrap">Buat tiket lewat chat, 1 menit selesai</div>
            </div>
            <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
              <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface/20 rounded-full">
                <CheckIcon className="size-[13px] shrink-0 text-white" />
              </div>
              <div className="text-[14px] text-white font-normal whitespace-nowrap">Setujui MoU dengan 1 klik</div>
            </div>
            <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
              <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface/20 rounded-full">
                <CheckIcon className="size-[13px] shrink-0 text-white" />
              </div>
              <div className="text-[14px] text-white font-normal whitespace-nowrap">Pantau kredit mandays real-time</div>
            </div>
          </div>
        </div>
        <div className="text-[12px] text-[#FECACA] font-normal whitespace-nowrap">© 2026 PT Citius Solusi Indonesia</div>
      </div>
      {/* Form Side */}
      <div className="flex-1 min-h-screen flex flex-col p-[24px] sm:p-[56px] justify-center items-center relative">
        {/* Lang Switch */}
        <div className="w-fit h-fit absolute left-[640px] top-[32px] flex gap-[4px] p-[4px] items-start bg-line-2 rounded-[10px] z-0">
          <div className="w-fit shrink-0 h-fit flex py-[6px] px-[12px] items-start bg-surface rounded-[8px]">
            <div className="text-[12px] text-ink font-semibold whitespace-nowrap">ID</div>
          </div>
          <div className="w-fit shrink-0 h-fit flex py-[6px] px-[12px] items-start rounded-[8px]">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">EN</div>
          </div>
        </div>
        {/* Login Form */}
        <div className="w-full max-w-[400px] h-fit shrink-0 flex flex-col gap-[20px] items-start relative z-1 animate-dialog-in">
          <div className="w-fit h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="text-[28px] text-ink font-bold whitespace-nowrap">Masuk</div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Username</div>
            </div>
            <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <UserRoundIcon className="size-[16px] shrink-0 text-ink-3" />
              <input type="text" defaultValue={"andi.wijaya"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
            </label>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Password</div>
            </div>
            <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-[10px]">
              <LockIcon className="size-[16px] shrink-0 text-ink-3" />
              <input type="password" defaultValue="rahasia123" aria-label="Password" autoComplete="current-password" className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none" />
              <div className="flex-1 h-[1px] flex items-start" />
              <EyeIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex justify-between items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[8px] items-center">
              <Checkbox defaultChecked size={18} />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Tetap masuk di perangkat ini</div>
            </div>
            <div className="text-[13px] text-primary font-semibold whitespace-nowrap">Lupa password?</div>
          </div>
          <Link href="/c-d01" className="w-full h-[48px] shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
            <div className="text-[14px] text-white font-semibold whitespace-nowrap">Masuk</div>
          </Link>
          {/* PRD §11.6: login hanya username + password (tanpa OTP/email); reset password oleh Super Admin/L1. */}
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal text-center">
            Belum punya akun atau lupa password? Hubungi Admin Citius untuk dibuatkan / direset.
          </div>
        </div>
      </div>
    </div>
  );
}
