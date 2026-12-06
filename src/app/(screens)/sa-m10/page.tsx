import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM10PengaturanKredit";

export const metadata: Metadata = { title: "SA-M10 Pengaturan – Kredit" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M10" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
