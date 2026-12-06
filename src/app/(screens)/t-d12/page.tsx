import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD12LaporanTimSLARespon";

export const metadata: Metadata = { title: "T-D12 Laporan Tim (SLA & Respon)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D12" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
