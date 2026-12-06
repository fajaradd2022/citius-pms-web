import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM16NotifikasiTim";

export const metadata: Metadata = { title: "T-M16 Notifikasi (Tim)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M16" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
