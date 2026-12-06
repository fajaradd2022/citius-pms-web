import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM00MenuSuperAdmin";

export const metadata: Metadata = { title: "SA-M00 Menu ⋮ (Super Admin)" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M00" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
