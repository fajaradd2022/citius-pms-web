import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM03BoardGeserPerKolom";

export const metadata: Metadata = { title: "T-M03 Board (geser per kolom)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M03" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
