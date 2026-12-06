import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM01Login";

export const metadata: Metadata = { title: "C-M01 Login" };

export default function Page() {
  return (
    <ScreenFrame code="C-M01" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
