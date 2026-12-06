import { AppShell, DesktopFrame } from "@/components/ScreenFrame";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";

/**
 * Layout desktop Customer (C-D01…C-D12): sidebar dipasang sekali & tetap menempel saat pindah halaman,
 * menu aktif diturunkan dari rute. Otorisasi tetap di tiap page (`requireScreen`) - layout tidak dirender ulang saat navigasi.
 */
export default function CustomerDesktopLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell kind="desktop">
      <DesktopFrame>
        <div className="flex min-h-screen w-full items-start overflow-clip bg-canvas">
          <CustomerSidebar />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </DesktopFrame>
    </AppShell>
  );
}
