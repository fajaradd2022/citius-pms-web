import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM03EditUser";

export const metadata: Metadata = { title: "SA-M03 Edit User" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M03" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
