import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM18ImportTiketPratinjau";

export const metadata: Metadata = { title: "C-M18 Import Tiket – Pratinjau" };

export default function Page() {
  return (
    <ScreenFrame code="C-M18" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
