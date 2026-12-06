import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD11dPengaturanKredit";

export const metadata: Metadata = { title: "T-D11d Pengaturan – Kredit" };

export default function Page() {
  return (
    <ScreenFrame code="T-D11d" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
