import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM12PengaturanWhatsApp";

export const metadata: Metadata = { title: "SA-M12 Pengaturan – WhatsApp" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M12" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
