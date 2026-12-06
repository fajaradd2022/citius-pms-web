import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM17RoleHakAkses";

export const metadata: Metadata = { title: "SA-M17 Role & Hak Akses" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M17" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
