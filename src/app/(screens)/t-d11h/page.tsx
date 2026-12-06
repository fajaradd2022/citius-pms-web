import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD11hPengaturanAIOpsional";

export const metadata: Metadata = { title: "T-D11h Pengaturan – AI (opsional)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D11h" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
