import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD11ePengaturanTiket";

export const metadata: Metadata = { title: "T-D11e Pengaturan – Tiket" };

export default function Page() {
  return (
    <ScreenFrame code="T-D11e" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
