import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM15PengaturanAPI";

export const metadata: Metadata = { title: "SA-M15 Pengaturan – API" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M15" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
