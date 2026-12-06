import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM09PengaturanMoU";

export const metadata: Metadata = { title: "SA-M09 Pengaturan – MoU" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M09" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
