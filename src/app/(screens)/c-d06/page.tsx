import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD06UATCekHasil";

export const metadata: Metadata = { title: "C-D06 UAT – Cek Hasil" };

export default function Page() {
  return (
    <ScreenFrame code="C-D06" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
