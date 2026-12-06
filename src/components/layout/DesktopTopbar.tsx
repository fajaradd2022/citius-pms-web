import { ArrowLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { BackButton } from "@/components/BackButton";
import { GlobalSearch, LanguageToggle, NotificationBell } from "./TopbarControls";
import { DrawerButton } from "./sidebar-controls";

export { LanguageToggle, NotificationBell };

type DesktopTopbarProps = {
  title: string;
  /** Teks kecil di bawah judul (halaman daftar). */
  subtitle?: string;
  /**
   * Remah roti di atas judul (halaman detail, mis. "Tiket / Detail").
   * Bila diisi, topbar menampilkan tombol Kembali dan tidak menampilkan pencarian global.
   */
  breadcrumb?: string;
  /** Elemen tambahan di ujung kanan (badge status, tombol aksi halaman). */
  actions?: React.ReactNode;
};

/** Topbar halaman desktop (Customer & Tim) - menempel di atas saat halaman di-scroll. */
export function DesktopTopbar({ title, subtitle, breadcrumb, actions }: DesktopTopbarProps) {
  const isDetail = breadcrumb !== undefined;
  const t = useTranslations("topbar");
  return (
    <header className="sticky top-0 z-30 -mb-[0.5px] flex h-[68.5px] w-full shrink-0 items-center gap-[12px] border-b border-line bg-surface/85 px-[16px] backdrop-blur-md md:gap-[16px] md:px-[32px]">
      <DrawerButton />
      {isDetail && (
        <BackButton
          aria-label={t("back")}
          className="flex size-[36px] shrink-0 items-center justify-center rounded-[8px] outline outline-offset-[-0.5px] outline-line hover:bg-canvas"
        >
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink-2" />
        </BackButton>
      )}
      <div className="flex min-w-0 flex-col items-start gap-[2px] whitespace-nowrap">
        {isDetail && <div className="max-w-full truncate text-[12px] text-ink-2">{breadcrumb}</div>}
        <h1 className="max-w-full truncate text-[18px] font-bold text-ink">{title}</h1>
        {subtitle && <div className="max-w-full truncate text-[12px] text-ink-2 max-md:hidden">{subtitle}</div>}
      </div>
      <div className="flex-1" />
      {!isDetail && <GlobalSearch />}
      <LanguageToggle />
      <NotificationBell />
      {actions}
    </header>
  );
}
