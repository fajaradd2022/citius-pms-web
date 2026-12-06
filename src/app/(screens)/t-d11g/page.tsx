import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD11gPengaturanUmum";

export const metadata: Metadata = { title: "T-D11g Pengaturan – Umum" };

export default function Page() {
  return (
    <ScreenFrame code="T-D11g" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
