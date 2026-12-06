import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM11NotifikasiInApp";

export const metadata: Metadata = { title: "C-M11 Notifikasi In-App" };

export default function Page() {
  return (
    <ScreenFrame code="C-M11" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
