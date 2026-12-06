import { AppShell, MobileFrame } from "@/components/ScreenFrame";

/**
 * Layout mobile (C-M, T-M, SA-M): bingkai perangkat (mockup) atau layar penuh (produksi, `NEXT_PUBLIC_DEVICE_FRAME=false`).
 * Header & tab bar menempel milik tiap layar, karena berbeda per persona.
 */
export default function MobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell kind="mobile">
      <MobileFrame>{children}</MobileFrame>
    </AppShell>
  );
}
