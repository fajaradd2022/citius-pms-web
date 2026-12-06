import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD08DaftarMoU";

export const metadata: Metadata = { title: "C-D08 Daftar MoU" };

export default function Page() {
  return (
    <ScreenFrame code="C-D08" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
