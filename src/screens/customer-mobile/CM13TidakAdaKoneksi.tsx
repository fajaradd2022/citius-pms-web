import { useTranslations } from "next-intl";
import { WifiOffIcon } from "lucide-react";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { buttonClass } from "@/components/ui/button";
import { MoreMenuButton } from "@/components/customer-mobile/header";
import { RetryButton } from "@/components/customer-mobile/retry-button";

/**
 * C-M13 · Tidak Ada Koneksi
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node AX3oC), 390x844 px.
 * Halaman statis (bisa dibuka tanpa login); "Coba Lagi" memuat ulang, otomatis dimuat ulang saat online kembali.
 */
export default function CM13TidakAdaKoneksi() {
  const t = useTranslations("CM13");
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">{t("tickets")}</div>
        </div>
        <MoreMenuButton />
      </div>
      {/* Offline Banner */}
      <div role="status" className="w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[16px] items-center bg-warning-tint relative z-2">
        <WifiOffIcon className="size-[16px] shrink-0 text-warning-dark" />
        <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">{t("banner")}</div>
      </div>
      {/* Empty Center */}
      <div className="w-full flex-1 flex flex-col gap-[14px] p-[32px] justify-center items-center relative z-3">
        <div className="size-[96px] shrink-0 flex justify-center items-center bg-line-2 rounded-full">
          <WifiOffIcon className="size-[40px] shrink-0 text-ink-3" />
        </div>
        <h1 className="text-[18px] text-ink font-bold text-center">{t("title")}</h1>
        <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal text-center">{t("body")}</div>
        <RetryButton className={buttonClass("primary", "md", "w-[180px] h-[44px]")} />
      </div>
      <CustomerTabBar active="Tiket" />
    </div>
  );
}
