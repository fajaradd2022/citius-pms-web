"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Capacitor } from "@capacitor/core";

/**
 * Jembatan aplikasi Android (Capacitor Opsi A, PRD §13.2 & §10.5) - hanya aktif bila halaman dibuka dari APK.
 * - App Links: link WA `https://<host>/t/…` yang dibuka saat aplikasi sudah jalan → `appUrlOpen` → pindah ke path itu.
 * - Tombol Back Android: kembali ke halaman sebelumnya; di halaman awal → keluar aplikasi.
 * - Status bar putih dengan ikon gelap (sesuai header aplikasi); splash ditutup setelah halaman pertama tampil.
 * Di browser biasa komponen ini tidak memuat plugin apa pun.
 */
export function NativeBridge() {
  const router = useRouter();
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let cancelled = false;
    const handles: { remove: () => Promise<void> }[] = [];
    (async () => {
      const [{ App }, { SplashScreen }, { StatusBar, Style }] = await Promise.all([
        import("@capacitor/app"),
        import("@capacitor/splash-screen"),
        import("@capacitor/status-bar"),
      ]);
      if (cancelled) return;
      handles.push(
        await App.addListener("appUrlOpen", ({ url }) => {
          try {
            const u = new URL(url);
            router.push(`${u.pathname}${u.search}${u.hash}`);
          } catch {
            /* URL tidak valid - abaikan */
          }
        }),
        await App.addListener("backButton", ({ canGoBack }) => {
          if (canGoBack) window.history.back();
          else void App.exitApp();
        }),
      );
      await StatusBar.setStyle({ style: Style.Light }).catch(() => {});
      await StatusBar.setBackgroundColor({ color: "#FFFFFF" }).catch(() => {});
      await SplashScreen.hide().catch(() => {});
    })();
    return () => {
      cancelled = true;
      for (const h of handles) void h.remove();
    };
  }, [router]);
  return null;
}

/** True bila berjalan di dalam aplikasi Android (Capacitor). Aman dipanggil di browser biasa. */
export const isNativeApp = () => typeof window !== "undefined" && Capacitor.isNativePlatform();
