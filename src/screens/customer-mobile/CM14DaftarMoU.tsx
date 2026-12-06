import { useTranslations } from "next-intl";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { BellButton, MoreMenuButton } from "@/components/customer-mobile/header";
import { MouList, MouSearchButton, MouSearchProvider, type MouRow } from "@/components/customer-mobile/mou-list";

/**
 * C-M14 · Daftar MoU
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node hQQKe), 390x844 px.
 * Data: `listMous` (menunggu tanda tangan paling atas) → tap kartu ke C-M08 Tinjau & Setujui.
 */
export default function CM14DaftarMoU({ rows }: { rows: MouRow[] }) {
  const t = useTranslations("CM14");
  return (
    <MouSearchProvider>
      <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
        <StatusBar />
        {/* App Header */}
        <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <h1 className="text-[24px] text-ink font-bold whitespace-nowrap">{t("title")}</h1>
          </div>
          <MouSearchButton />
          <BellButton />
          <MoreMenuButton />
        </div>
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start relative z-2">
          <MouList rows={rows} />
        </div>
        <div className="w-full flex-1 flex items-start relative z-3" />
        <CustomerTabBar active="MoU" />
      </div>
    </MouSearchProvider>
  );
}
