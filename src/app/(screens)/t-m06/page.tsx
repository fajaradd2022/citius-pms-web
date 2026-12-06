import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM06DetailTiketTriage";

export const metadata: Metadata = { title: "T-M06 Detail Tiket – Triage" };

export default function Page() {
  return (
    <ScreenFrame code="T-M06" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
