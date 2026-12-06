import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM15DaftarUAT";

export const metadata: Metadata = { title: "C-M15 Daftar UAT" };

export default function Page() {
  return (
    <ScreenFrame code="C-M15" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
