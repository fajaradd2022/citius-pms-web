import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD12DaftarUAT";

export const metadata: Metadata = { title: "C-D12 Daftar UAT" };

export default function Page() {
  return (
    <ScreenFrame code="C-D12" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
