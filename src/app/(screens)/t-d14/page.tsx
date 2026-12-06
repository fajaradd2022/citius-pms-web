import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD14AuditLogSuperAdmin";

export const metadata: Metadata = { title: "T-D14 Audit Log (Super Admin)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D14" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
