import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD00LoginDesktop";

export const metadata: Metadata = { title: "C-D00 Login (Desktop)" };

export default function Page() {
  return (
    <ScreenFrame code="C-D00" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
