import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD09BuatReleaseMultiTiket";

export const metadata: Metadata = { title: "T-D09 Buat Release (multi-tiket)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D09" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
