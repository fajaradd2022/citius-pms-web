import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD13AkunTimDesktop";

export const metadata: Metadata = { title: "T-D13 Akun Tim (Desktop)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D13" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
