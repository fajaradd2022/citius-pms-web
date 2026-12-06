import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM14PengaturanAIOpsional";

export const metadata: Metadata = { title: "SA-M14 Pengaturan – AI (opsional)" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M14" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
