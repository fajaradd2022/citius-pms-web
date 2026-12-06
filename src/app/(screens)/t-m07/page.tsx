import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM07AkunTim";

export const metadata: Metadata = { title: "T-M07 Akun Tim" };

export default function Page() {
  return (
    <ScreenFrame code="T-M07" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
