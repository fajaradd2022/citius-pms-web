import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD07RiwayatRilis";

export const metadata: Metadata = { title: "C-D07 Riwayat Rilis" };

export default function Page() {
  return (
    <ScreenFrame code="C-D07" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
