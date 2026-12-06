import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM18EditHakAkses";

export const metadata: Metadata = { title: "SA-M18 Edit Hak Akses" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M18" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
