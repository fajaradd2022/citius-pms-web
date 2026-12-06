import { Suspense, ViewTransition } from "react";
import Link from "next/link";
import { LayoutGridIcon } from "lucide-react";
import { DeviceSwitch } from "@/components/DeviceSwitch";
import { SidebarController } from "@/components/layout/sidebar-controls";
import { Toaster } from "@/components/ui/toast";

/** Tinggi StatusBar (0 bila bingkai perangkat dimatikan) - dipakai header mobile yang menempel. */
const STATUSBAR_HEIGHT = process.env.NEXT_PUBLIC_DEVICE_FRAME === "false" ? "0px" : "52px";

/**
 * Pembungkus setiap layar.
 * - Transisi antarhalaman memakai React <ViewTransition> (kelas `page` di globals.css).
 * - `#overlay-root` = target portal dialog/sheet/toast: seluruh jendela di desktop, layar ponsel di mobile.
 * - Desktop: lebar mengikuti jendela; sidebar bisa diciutkan (≥ lg) atau jadi drawer (< lg).
 * - Mobile: bingkai 390×844 yang bisa di-scroll (status bar, header & tab bar menempel);
 *   di HP sungguhan (< 640px) bingkai memenuhi layar.
 */
export function ScreenFrame({
  code,
  kind,
  children,
}: {
  code: string;
  kind: "desktop" | "mobile";
  children: React.ReactNode;
}) {
  return (
    <>
      {kind === "desktop" ? (
        <div className="min-h-screen bg-canvas">
          <ViewTransition enter="page" exit="page" update="none" default="none">
            <div className="w-full">{children}</div>
          </ViewTransition>
          <SidebarController />
          <div id="overlay-root" className="pointer-events-none fixed inset-0 z-[70]" />
        </div>
      ) : (
        <div className="flex min-h-dvh justify-center bg-line-2 sm:items-center sm:py-8">
          <div className="relative h-dvh w-full max-w-[430px] overflow-hidden bg-canvas sm:h-[844px] sm:max-w-[390px] sm:rounded-[36px] sm:shadow-[0px_24px_60px_#1118272E] sm:outline sm:outline-line">
            <div
              data-scroll-root
              style={{ "--statusbar-h": STATUSBAR_HEIGHT } as React.CSSProperties}
              className="no-scrollbar h-full overflow-y-auto overflow-x-hidden overscroll-contain"
            >
              <ViewTransition enter="page" exit="page" update="none" default="none">
                <div className="h-full">{children}</div>
              </ViewTransition>
            </div>
            <div id="overlay-root" className="pointer-events-none absolute inset-0 z-50" />
          </div>
        </div>
      )}
      <Toaster />
      <Suspense fallback={null}>
        <DeviceSwitch kind={kind} />
      </Suspense>
      <Link
        href="/"
        className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full bg-ink/90 py-2 pl-3 pr-4 text-[12px] font-semibold text-white shadow-lg hover:bg-ink max-sm:hidden"
      >
        <LayoutGridIcon className="size-4" />
        Semua layar · {code}
      </Link>
    </>
  );
}
