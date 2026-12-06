import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM05TemplateWAStatusWAHA";

export const metadata: Metadata = { title: "SA-M05 Template WA & Status WAHA" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M05" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
