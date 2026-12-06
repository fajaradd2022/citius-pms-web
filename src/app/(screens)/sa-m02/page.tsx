import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM02MasterUser";

export const metadata: Metadata = { title: "SA-M02 Master User" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M02" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
