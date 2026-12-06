import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD07aDaftarMoUTim";

export const metadata: Metadata = { title: "T-D07a Daftar MoU (Tim)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D07a" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
