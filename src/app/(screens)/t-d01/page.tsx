import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD01DashboardTim";

export const metadata: Metadata = { title: "T-D01 Dashboard Tim" };

export default function Page() {
  return (
    <ScreenFrame code="T-D01" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
