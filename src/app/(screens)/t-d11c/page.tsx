import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD11cPengaturanMoU";

export const metadata: Metadata = { title: "T-D11c Pengaturan – MoU" };

export default function Page() {
  return (
    <ScreenFrame code="T-D11c" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
