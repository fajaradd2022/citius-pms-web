"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { DownloadIcon } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";

const KEY = "pms-browser-ok";
const DAYS = 30;

function rememberBrowser() {
  try {
    localStorage.setItem(KEY, String(Date.now() + DAYS * 86_400_000));
  } catch {
    /* mode privat - cookie tetap diset */
  }
  document.cookie = `${KEY}=1; max-age=${DAYS * 86_400}; path=/; samesite=lax`;
}

function browserChosen(): boolean {
  try {
    return Number(localStorage.getItem(KEY) ?? 0) > Date.now();
  } catch {
    return false;
  }
}

/**
 * Tombol tawaran install app (C-M12, PRD §10.5): Install (unduh APK + panduan 3 langkah), Lanjut di Browser
 * (diingat 30 hari: localStorage + cookie `pms-browser-ok` yang dibaca server), Buka di aplikasi (`intent://`).
 */
export function InstallOfferActions({ apkUrl, next, intentUrl }: { apkUrl: string; next: string; intentUrl: string }) {
  const t = useTranslations("customerMobile.install");
  const router = useRouter();
  const [guide, setGuide] = useState(false);

  // Pilihan "Lanjut di Browser" masih berlaku tapi cookie hilang → set ulang & lanjut tanpa bertanya lagi.
  useEffect(() => {
    if (browserChosen()) {
      rememberBrowser();
      router.replace(next);
    }
  }, [next, router]);

  return (
    <>
      {guide && (
        <ol className="w-full flex flex-col gap-[6px] p-[14px] bg-info-tint/60 rounded-[12px] text-[13px] leading-[19px] text-[#1E40AF] list-decimal list-inside">
          <li>{t("step1")}</li>
          <li>{t("step2")}</li>
          <li>{t("step3")}</li>
        </ol>
      )}
      <a href={apkUrl} download onClick={() => setGuide(true)} className={buttonClass("primary", "lg", "w-full")}>
        <DownloadIcon className="size-[16px] shrink-0 text-white" />
        {t("install")}
      </a>
      <Button
        variant="secondary"
        onClick={() => {
          rememberBrowser();
          router.replace(next);
        }}
        className="w-full h-[44px]"
      >
        {t("continueBrowser")}
      </Button>
      <a href={intentUrl} className="text-[13px] text-primary font-semibold whitespace-nowrap">
        {t("openInApp")}
      </a>
    </>
  );
}
