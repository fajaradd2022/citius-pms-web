import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM09DaftarMoUTim";

export const metadata: Metadata = { title: "T-M09 Daftar MoU (Tim)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M09" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
