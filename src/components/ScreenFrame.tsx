import { Suspense, ViewTransition } from "react";
import { AppProvider } from "@/components/app/app-context";
import { DEVICE_FRAME } from "@/lib/device-frame";
import { DeviceSwitch } from "@/components/DeviceSwitch";
import { GalleryLink } from "@/components/GalleryLink";
import { SidebarController } from "@/components/layout/sidebar-controls";
import { Toaster } from "@/components/ui/toast";
import { getViewer } from "@/server/dal";
import { navCounts } from "@/server/nav";
import { sessionOf } from "@/server/screen";

/**
 * Kerangka aplikasi, dipakai layout route group:
 * - `(customer)` & `(team)` → `AppShell kind="desktop"` + `DesktopFrame` + sidebar (tetap terpasang antarhalaman).
 * - `(mobile)` → `AppShell kind="mobile"` + `MobileFrame`.
 * - `template.tsx` tiap group membungkus halaman dengan `PageTransition` / `MobileScroll` (dibuat ulang per navigasi).
 * `ScreenFrame` = gabungan semuanya untuk halaman lepas (login, pola P-01…P-05).
 */

/** Tinggi StatusBar - dipakai header mobile yang menempel (tanpa bingkai = area notch sistem). */
const STATUSBAR_HEIGHT = DEVICE_FRAME ? "52px" : "env(safe-area-inset-top, 0px)";

/** Data sesi + badge navigasi untuk sidebar, topbar, bottom nav & layar; toast; pindah versi perangkat. */
export async function AppShell({ kind, children }: { kind: "desktop" | "mobile"; children: React.ReactNode }) {
  const v = await getViewer();
  const app = v ? { ...sessionOf(v), counts: await navCounts(v) } : null;
  return (
    <AppProvider value={app}>
      {children}
      <Toaster />
      <Suspense fallback={null}>
        <DeviceSwitch kind={kind} />
      </Suspense>
      {DEVICE_FRAME && <GalleryLink />}
    </AppProvider>
  );
}

/** Desktop: lebar mengikuti jendela; sidebar bisa diciutkan (≥ lg) atau jadi drawer (< lg). `#overlay-root` = seluruh jendela. */
export function DesktopFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas">
      {children}
      <SidebarController />
      <div id="overlay-root" className="pointer-events-none fixed inset-0 z-[70]" />
    </div>
  );
}

/**
 * Mobile: bingkai 390×844 (mode mockup) atau layar penuh maks. 480px (produksi, `NEXT_PUBLIC_DEVICE_FRAME=false`).
 * `#overlay-root` = layar ponsel, sehingga sheet/dialog tetap di dalam bingkai.
 */
export function MobileFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className={DEVICE_FRAME ? "flex min-h-dvh justify-center bg-line-2 sm:items-center sm:py-8" : "flex min-h-dvh justify-center bg-line-2"}>
      <div
        className={
          DEVICE_FRAME
            ? "relative h-dvh w-full max-w-[430px] overflow-hidden bg-canvas sm:h-[844px] sm:max-w-[390px] sm:rounded-[36px] sm:shadow-[0px_24px_60px_#1118272E] sm:outline sm:outline-line"
            : "relative h-dvh w-full max-w-[480px] overflow-hidden bg-canvas pb-[env(safe-area-inset-bottom)]"
        }
      >
        {children}
        <div id="overlay-root" className="pointer-events-none absolute inset-0 z-50" />
      </div>
    </div>
  );
}

/** Transisi antarhalaman (kelas `page` di globals.css). */
export function PageTransition({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" update="none" default="none">
      <div className={className}>{children}</div>
    </ViewTransition>
  );
}

/** Area scroll layar mobile (status bar, header & tab bar menempel di dalamnya); dibuat ulang per halaman → mulai dari atas. */
export function MobileScroll({ children }: { children: React.ReactNode }) {
  return (
    <div data-scroll-root style={{ "--statusbar-h": STATUSBAR_HEIGHT } as React.CSSProperties} className="no-scrollbar h-full overflow-y-auto overflow-x-hidden overscroll-contain">
      <PageTransition className="h-full">{children}</PageTransition>
    </div>
  );
}

/** Halaman lepas di luar route group (login, pola P-xx). */
export function ScreenFrame({ kind, children }: { code?: string; kind: "desktop" | "mobile"; children: React.ReactNode }) {
  return (
    <AppShell kind={kind}>
      {kind === "desktop" ? (
        <DesktopFrame>
          <PageTransition className="w-full">{children}</PageTransition>
        </DesktopFrame>
      ) : (
        <MobileFrame>
          <MobileScroll>{children}</MobileScroll>
        </MobileFrame>
      )}
    </AppShell>
  );
}
