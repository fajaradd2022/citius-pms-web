import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM13PengaturanUmum";

export const metadata: Metadata = { title: "SA-M13 Pengaturan – Umum" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M13" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
