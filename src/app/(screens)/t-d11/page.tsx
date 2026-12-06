import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD11PengaturanSuperAdmin";

export const metadata: Metadata = { title: "T-D11 Pengaturan (Super Admin)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D11" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
