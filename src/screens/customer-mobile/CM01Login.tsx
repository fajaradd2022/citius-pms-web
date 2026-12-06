import { Suspense } from "react";
import { TicketIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/layout/TopbarControls";
import { StatusBar } from "@/components/layout/StatusBar";
import { LoginForm } from "@/components/app/login-form";

/**
 * C-M01 · Login
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node btuvj), 390x844 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CM01Login() {
  const t = useTranslations("auth");
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* Login Body */}
      <div className="w-full flex-1 flex flex-col gap-[28px] pt-[40px] px-[24px] pb-[24px] items-start">
        {/* Lang Row */}
        <div className="w-full h-fit shrink-0 flex justify-end items-start">
          <LanguageToggle />
        </div>
        {/* Login Head */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] items-center">
          <div className="w-[54px] h-[47px] shrink-0 flex justify-center items-center bg-primary rounded-[16px]">
            <TicketIcon className="size-[28px] shrink-0 text-white" />
          </div>
          <div className="text-[28px] w-full text-ink font-bold tracking-[-0.5px] text-center">Citius PMS</div>
          <div className="text-[15px] leading-[23px] w-full text-ink-2 font-normal text-center">{t("brand.mobileTagline")}</div>
        </div>
        {/* Form */}
        <Suspense fallback={null}>
          <LoginForm variant="mobile" />
        </Suspense>
        <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal text-center">{t("contactAdminShort")}</div>
      </div>
    </div>
  );
}
