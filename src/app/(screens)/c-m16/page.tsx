import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM16RiwayatRilis";

export const metadata: Metadata = { title: "C-M16 Riwayat Rilis" };

export default function Page() {
  return (
    <ScreenFrame code="C-M16" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
