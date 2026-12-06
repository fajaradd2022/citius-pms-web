import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM01TugasSayaDeveloper";

export const metadata: Metadata = { title: "T-M01 Tugas Saya (Developer)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M01" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
