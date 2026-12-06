import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD11bPengaturanJamKerja";

export const metadata: Metadata = { title: "T-D11b Pengaturan – Jam Kerja" };

export default function Page() {
  return (
    <ScreenFrame code="T-D11b" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
