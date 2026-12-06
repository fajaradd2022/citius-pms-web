import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD01BerandaCustomer";

export const metadata: Metadata = { title: "C-D01 Beranda Customer" };

export default function Page() {
  return (
    <ScreenFrame code="C-D01" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
