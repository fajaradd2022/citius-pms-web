import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD06TugasSaya";

export const metadata: Metadata = { title: "T-D06 Tugas Saya" };

export default function Page() {
  return (
    <ScreenFrame code="T-D06" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
