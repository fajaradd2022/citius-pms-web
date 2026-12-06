import { AppShell, DesktopFrame } from "@/components/ScreenFrame";
import { TimSidebar } from "@/components/layout/TimSidebar";

/**
 * Layout desktop Tim Citius (T-D01…T-D14): sidebar dipasang sekali & tetap menempel saat pindah halaman,
 * menu aktif diturunkan dari rute. Otorisasi tetap di tiap page (`requireScreen`) - layout tidak dirender ulang saat navigasi.
 */
export default function TeamDesktopLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell kind="desktop">
      <DesktopFrame>
        <div className="flex min-h-screen w-full items-start overflow-clip bg-canvas">
          <TimSidebar />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </DesktopFrame>
    </AppShell>
  );
}
