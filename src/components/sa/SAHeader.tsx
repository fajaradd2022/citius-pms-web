import { ArrowLeftIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { BackButton } from "@/components/BackButton";

/**
 * Header aplikasi layar Super Admin mobile (menempel di bawah status bar): tombol kembali + judul.
 * `eyebrow` = teks kecil di atas judul (mis. "Pengaturan"), `subtitle` = teks kecil di bawah judul.
 */
export function SAHeader({
  title,
  subtitle,
  eyebrow,
  back,
  actions,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  /** Tujuan bila tidak ada riwayat (buka langsung dari URL). */
  back: string;
  actions?: React.ReactNode;
}) {
  const tc = useTranslations("common");
  return (
    <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
      <BackButton aria-label={tc("back")} fallback={back} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
        <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
      </BackButton>
      <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
        {eyebrow && <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{eyebrow}</div>}
        <div className="text-[18px] text-ink font-bold truncate max-w-full">{title}</div>
        {subtitle && <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">{subtitle}</div>}
      </div>
      {actions}
    </div>
  );
}

/** Banner info biru / peringatan kuning di atas konten. */
export function Banner({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "warning" }) {
  const warn = tone === "warning";
  const Icon = warn ? TriangleAlertIcon : InfoIcon;
  return (
    <div className={`w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-start rounded-[10px] ${warn ? "bg-warning-tint" : "bg-info-tint"}`}>
      <Icon className={`size-[15px] mt-[1px] shrink-0 ${warn ? "text-warning-dark" : "text-info-dark"}`} />
      <div className={`text-[12px] leading-[17px] flex-1 font-normal ${warn ? "text-warning-dark" : "text-info-dark"}`}>{children}</div>
    </div>
  );
}

/** Kerangka halaman SA-M: status bar disediakan pemanggil; ini hanya pembungkus konten. */
export const SCREEN_CLASS = "w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative";
export const CONTENT_CLASS = "w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start";
