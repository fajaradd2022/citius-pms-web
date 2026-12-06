import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM04BoardSheetPindahKe";

export const metadata: Metadata = { title: "T-M04 Board – Sheet Pindah ke…" };

export default function Page() {
  return (
    <ScreenFrame code="T-M04" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
