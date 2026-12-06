import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM07PengaturanSLA";

export const metadata: Metadata = { title: "SA-M07 Pengaturan – SLA" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M07" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
