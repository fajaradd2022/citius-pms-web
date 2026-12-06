import Link from "next/link";
import { EyeIcon, LockIcon, TicketIcon, UserIcon } from "lucide-react";
import { StatusBar } from "@/components/layout/StatusBar";
import { Checkbox } from "@/components/ui/controls";

/**
 * C-M01 · Login
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node btuvj), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM01Login() {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* Login Body */}
      <div className="w-full flex-1 flex flex-col gap-[28px] pt-[40px] px-[24px] pb-[24px] items-start">
        {/* Lang Row */}
        <div className="w-full h-fit shrink-0 flex justify-end items-start">
          <div className="w-fit shrink-0 h-fit flex gap-[2px] p-[3px] items-start bg-line-2 rounded-[8px]">
            <div className="w-fit shrink-0 h-fit flex py-[4px] px-[10px] items-start bg-surface rounded-[6px]">
              <div className="text-[12px] text-ink font-semibold whitespace-nowrap">ID</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex py-[4px] px-[10px] items-start rounded-[6px]">
              <div className="text-[12px] text-ink-3 font-semibold whitespace-nowrap">EN</div>
            </div>
          </div>
        </div>
        {/* Login Head */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] items-center">
          <div className="w-[54px] h-[47px] shrink-0 flex justify-center items-center bg-primary rounded-[16px]">
            <TicketIcon className="size-[28px] shrink-0 text-white" />
          </div>
          <div className="text-[28px] w-full text-ink font-bold tracking-[-0.5px] text-center">Citius PMS</div>
          <div className="text-[15px] leading-[23px] w-full text-ink-2 font-normal text-center">{"Layanan tiket & perubahan Intraweb DSSP"}</div>
        </div>
        {/* Form */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] items-start">
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Username</div>
            </div>
            <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
              <UserIcon className="size-[16px] shrink-0 text-ink-3" />
              <input type="text" defaultValue={"budi.s"} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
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
          <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
            <Checkbox defaultChecked size={18} label="Password" />
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">Tetap masuk di perangkat ini</div>
          </div>
        </div>
        <div className="w-full flex-1 flex items-start" />
        {/* Button Masuk */}
        <Link href="/c-m02" className="w-full h-[52px] shrink-0 flex gap-[8px] py-[14px] px-[24px] justify-center items-center bg-primary rounded-[10px]">
          <div className="text-[16px] text-white font-semibold whitespace-nowrap">Masuk</div>
        </Link>
        <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal text-center">Belum punya akun? Hubungi Admin.</div>
      </div>
    </div>
  );
}
