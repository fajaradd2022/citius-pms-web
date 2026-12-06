import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM08PengaturanJamKerja";

export const metadata: Metadata = { title: "SA-M08 Pengaturan – Jam Kerja" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M08" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
