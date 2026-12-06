import { useTranslations } from "next-intl";
import { CheckIcon, TicketIcon } from "lucide-react";
import { StatusBar } from "@/components/layout/StatusBar";
import { LanguageToggle } from "@/components/layout/TopbarControls";
import { InstallOfferActions } from "@/components/customer-mobile/install-offer";

/**
 * C-M12 · Tawaran Install App (dari link WA)
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node vI1YT), 390x844 px.
 * Muncul untuk link WA yang dibuka di browser Android tanpa aplikasi (PRD §10.5) - tidak perlu login.
 */
export default function CM12TawaranInstallAppDariLinkWA({ apkUrl, next, intentUrl }: { apkUrl: string; next: string; intentUrl: string }) {
  const t = useTranslations("CM12");
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* Backdrop Content (kerangka halaman tujuan) */}
      <div aria-hidden className="w-full flex-1 flex flex-col gap-[12px] p-[20px] items-start bg-canvas relative z-1">
        <div className="w-full h-[56px] shrink-0 flex items-start bg-line-2 rounded-[12px]" />
        <div className="w-full h-[90px] shrink-0 flex items-start bg-line-2 rounded-[12px]" />
        <div className="w-full h-[90px] shrink-0 flex items-start bg-line-2 rounded-[12px]" />
      </div>
      {/* Overlay */}
      <div className="absolute inset-0 flex flex-col justify-end items-start bg-ink/60 z-2">
        {/* Bottom Sheet */}
        <div role="dialog" aria-label={t("title")} className="relative w-full h-fit shrink-0 flex flex-col gap-[16px] pt-[12px] px-[20px] pb-[32px] items-center bg-surface rounded-[20px_20px_0px_0px] animate-sheet-in">
          <div className="absolute right-[16px] top-[16px]">
            <LanguageToggle />
          </div>
          <div className="w-[40px] h-[4px] shrink-0 flex items-start bg-line rounded-full" />
          <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
            <div className="size-[34px] shrink-0 flex justify-center items-center bg-primary rounded-[9px]">
              <TicketIcon className="size-[18px] shrink-0 text-white" />
            </div>
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">Citius PMS</div>
          </div>
          <h1 className="text-[18px] text-ink font-bold text-center">{t("title")}</h1>
          <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal text-center">{t("body")}</div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-canvas rounded-[12px]">
            {(["point1", "point2", "point3"] as const).map((k) => (
              <div key={k} className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <CheckIcon className="size-[14px] shrink-0 text-success" />
                <div className="text-[13px] text-ink font-normal">{t(k)}</div>
              </div>
            ))}
          </div>
          <InstallOfferActions apkUrl={apkUrl} next={next} intentUrl={intentUrl} />
        </div>
      </div>
    </div>
  );
}
