import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM14DaftarMoU";

export const metadata: Metadata = { title: "C-M14 Daftar MoU" };

export default function Page() {
  return (
    <ScreenFrame code="C-M14" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
