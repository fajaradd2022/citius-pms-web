import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM16AuditLog";

export const metadata: Metadata = { title: "SA-M16 Audit Log" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M16" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
