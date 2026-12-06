"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MonitorIcon, SmartphoneIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DEVICE_FRAME } from "@/lib/device-frame";
import { DESKTOP_TO_MOBILE, MOBILE_TO_DESKTOP } from "@/lib/screen-pairs";

const PHONE = "(max-width: 767px)";

/**
 * Responsif lintas perangkat: layar desktop yang dibuka di HP (< 768px) otomatis pindah ke padanan
 * mobile-nya (kecuali `?view=desktop`). Juga menampilkan tombol pindah versi desktop/mobile.
 */
export function DeviceSwitch({ kind }: { kind: "desktop" | "mobile" }) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const t = useTranslations("common");
  const base = kind === "desktop" ? DESKTOP_TO_MOBILE[pathname] : MOBILE_TO_DESKTOP[pathname];
  // Parameter (mis. ?no=C-2612-0014) ikut dibawa ke padanan layar; `view` tidak.
  const query = new URLSearchParams(params);
  query.delete("view");
  const qs = query.toString();
  const target = base ? `${base}${qs ? `?${qs}` : ""}` : undefined;

  useEffect(() => {
    if (kind !== "desktop" || !target || params.get("view") === "desktop") return;
    const mq = window.matchMedia(PHONE);
    const go = () => mq.matches && router.replace(target);
    go();
    mq.addEventListener("change", go);
    return () => mq.removeEventListener("change", go);
  }, [kind, target, params, router]);

  // Tombol pindah versi hanya alat bantu mockup; pengalihan otomatis HP tetap berjalan di produksi.
  if (!target || !DEVICE_FRAME) return null;
  const toDesktop = kind === "mobile";
  return (
    <Link
      href={toDesktop ? `${target}${target.includes("?") ? "&" : "?"}view=desktop` : target}
      className="fixed bottom-4 left-[calc(1rem+190px)] z-40 flex items-center gap-2 rounded-full bg-surface/95 py-2 pl-3 pr-4 text-[12px] font-semibold text-ink shadow-lg outline outline-offset-[-0.5px] outline-line backdrop-blur hover:bg-surface max-sm:hidden"
    >
      {toDesktop ? <MonitorIcon className="size-4" /> : <SmartphoneIcon className="size-4" />}
      {toDesktop ? t("desktopVersion") : t("mobileVersion")}
    </Link>
  );
}
