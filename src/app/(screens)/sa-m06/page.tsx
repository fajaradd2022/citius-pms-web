import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM06PengaturanDaftarTab";

export const metadata: Metadata = { title: "SA-M06 Pengaturan (daftar tab)" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M06" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
