import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM09UATCekHasil";

export const metadata: Metadata = { title: "C-M09 UAT – Cek Hasil" };

export default function Page() {
  return (
    <ScreenFrame code="C-M09" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
