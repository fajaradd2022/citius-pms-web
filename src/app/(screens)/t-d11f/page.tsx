import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD11fPengaturanWhatsApp";

export const metadata: Metadata = { title: "T-D11f Pengaturan – WhatsApp" };

export default function Page() {
  return (
    <ScreenFrame code="T-D11f" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
