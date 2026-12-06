import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM05DetailKartu";

export const metadata: Metadata = { title: "T-M05 Detail Kartu" };

export default function Page() {
  return (
    <ScreenFrame code="T-M05" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
