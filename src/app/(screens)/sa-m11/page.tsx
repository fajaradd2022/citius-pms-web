import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM11PengaturanTiket";

export const metadata: Metadata = { title: "SA-M11 Pengaturan – Tiket" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M11" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
