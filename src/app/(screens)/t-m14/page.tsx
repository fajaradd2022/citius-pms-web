import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM14DashboardTimV2Ref";

export const metadata: Metadata = { title: "T-M14 Dashboard Tim v2 (ref)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M14" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
