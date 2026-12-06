import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM10Akun";

export const metadata: Metadata = { title: "C-M10 Akun" };

export default function Page() {
  return (
    <ScreenFrame code="C-M10" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
