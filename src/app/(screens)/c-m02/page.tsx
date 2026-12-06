import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM02BerandaV2Ref";

export const metadata: Metadata = { title: "C-M02 Beranda v2 (ref)" };

export default function Page() {
  return (
    <ScreenFrame code="C-M02" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
