import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD09LaporanBulananApprover";

export const metadata: Metadata = { title: "C-D09 Laporan Bulanan (Approver)" };

export default function Page() {
  return (
    <ScreenFrame code="C-D09" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
