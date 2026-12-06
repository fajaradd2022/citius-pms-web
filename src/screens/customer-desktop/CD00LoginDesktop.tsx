import { Suspense } from "react";
import { CheckIcon, TicketIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/layout/TopbarControls";
import { LoginForm } from "@/components/app/login-form";

/**
 * C-D00 · Login (Desktop)
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node lq2sv), 1440x900 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD00LoginDesktop() {
  const t = useTranslations("auth");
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
          <div className="text-[34px] leading-[41px] w-full text-white font-bold">{t("brand.headline")}</div>
          <div className="text-[16px] leading-[24px] w-full text-primary-tint font-normal">{t("brand.tagline")}</div>
          <div className="w-fit h-fit shrink-0 flex flex-col gap-[10px] pt-[8px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
              <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface/20 rounded-full">
                <CheckIcon className="size-[13px] shrink-0 text-white" />
              </div>
              <div className="text-[14px] text-white font-normal whitespace-nowrap">{t("brand.point1")}</div>
            </div>
            <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
              <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface/20 rounded-full">
                <CheckIcon className="size-[13px] shrink-0 text-white" />
              </div>
              <div className="text-[14px] text-white font-normal whitespace-nowrap">{t("brand.point2")}</div>
            </div>
            <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
              <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface/20 rounded-full">
                <CheckIcon className="size-[13px] shrink-0 text-white" />
              </div>
              <div className="text-[14px] text-white font-normal whitespace-nowrap">{t("brand.point3")}</div>
            </div>
          </div>
        </div>
        <div className="text-[12px] text-[#FECACA] font-normal whitespace-nowrap">© 2026 PT Citius Solusi Indonesia</div>
      </div>
      {/* Form Side */}
      <div className="flex-1 min-h-screen flex flex-col p-[24px] sm:p-[56px] justify-center items-center relative">
        {/* Lang Switch */}
        <div className="absolute right-[32px] top-[32px] z-0">
          <LanguageToggle />
        </div>
        {/* Login Form */}
        <div className="w-full max-w-[400px] h-fit shrink-0 flex flex-col gap-[20px] items-start relative z-1 animate-dialog-in">
          <div className="w-fit h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="text-[28px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
            <div className="text-[14px] text-ink-2">{t("subtitle")}</div>
          </div>
          <Suspense fallback={null}>
            <LoginForm variant="desktop" />
          </Suspense>
          {/* PRD §11.6: login hanya username + password (tanpa OTP/email); reset password oleh Super Admin/L1. */}
          <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal text-center">
            {t("contactAdmin")}
          </div>
        </div>
      </div>
    </div>
  );
}
