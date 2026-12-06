import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM17LaporanBulananApprover";

export const metadata: Metadata = { title: "C-M17 Laporan Bulanan (Approver)" };

export default function Page() {
  return (
    <ScreenFrame code="C-M17" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
