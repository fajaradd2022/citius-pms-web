import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD05DetailKartuModalDiAtasBoard";

export const metadata: Metadata = { title: "T-D05 Detail Kartu (modal di atas Board)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D05" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
