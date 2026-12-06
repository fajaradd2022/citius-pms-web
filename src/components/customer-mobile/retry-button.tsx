"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { RefreshCwIcon } from "lucide-react";

/** "Coba Lagi" (C-M13): muat ulang halaman; otomatis dimuat ulang saat koneksi kembali. */
export function RetryButton({ className }: { className?: string }) {
  const t = useTranslations("customerMobile");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const online = () => window.location.reload();
    window.addEventListener("online", online);
    return () => window.removeEventListener("online", online);
  }, []);
  return (
    <button
      type="button"
      onClick={() => {
        setBusy(true);
        window.location.reload();
      }}
      className={className}
    >
      <RefreshCwIcon className={`size-[16px] shrink-0 text-white ${busy ? "animate-spin" : ""}`} />
      {t("retry")}
    </button>
  );
}
