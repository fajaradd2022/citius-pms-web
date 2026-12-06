import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM13LaporanTimSLA";

export const metadata: Metadata = { title: "T-M13 Laporan Tim (SLA)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M13" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
