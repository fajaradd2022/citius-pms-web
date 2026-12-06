import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM00MenuCustomer";

export const metadata: Metadata = { title: "C-M00 Menu ⋮ (Customer)" };

export default function Page() {
  return (
    <ScreenFrame code="C-M00" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
