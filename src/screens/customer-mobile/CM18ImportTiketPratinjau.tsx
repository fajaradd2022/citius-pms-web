import { ArrowLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ImportWizard } from "@/components/customer/ImportWizard";

/**
 * C-M18 · Import Tiket – Pratinjau
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node T2RFWq), 390x844 px.
 * Wizard yang sama dengan C-D10 (`ImportWizard mobile`) - validasi & commit lewat `/api/import`.
 */
export default function CM18ImportTiketPratinjau({ canCreate }: { canCreate: boolean }) {
  const t = useTranslations("CM18");
  const tc = useTranslations("common");
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        {/* Icon Button arrow-left */}
        <BackButton aria-label={tc("back")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("subtitle")}</div>
        </div>
      </div>
      <ImportWizard mobile listHref="/c-m06" canCreate={canCreate} />
    </div>
  );
}
