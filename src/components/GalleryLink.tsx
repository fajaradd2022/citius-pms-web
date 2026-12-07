"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGridIcon } from "lucide-react";
import { useTranslations } from "next-intl";

/** "/t-d09a" → "T-D09a", "/sa-m03" → "SA-M03" (kode layar PRD). */
export function screenCode(pathname: string): string {
  const [prefix, rest = ""] = pathname.replace(/^\//, "").split("/")[0].split("-");
  return rest ? `${prefix.toUpperCase()}-${rest.charAt(0).toUpperCase()}${rest.slice(1)}` : prefix;
}

/** Tombol "Semua layar" ke galeri mockup - hanya saat bingkai perangkat aktif (pengembangan). */
export function GalleryLink() {
  const t = useTranslations("common");
  const code = screenCode(usePathname());
  return (
    <Link
      href="/layar"
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full bg-ink/90 py-2 pl-3 pr-4 text-[12px] font-semibold text-white shadow-lg hover:bg-ink max-sm:hidden"
    >
      <LayoutGridIcon className="size-4" />
      {t("allScreens", { code })}
    </Link>
  );
}
