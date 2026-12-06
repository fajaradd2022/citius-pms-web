import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM07DetailTiket";

export const metadata: Metadata = { title: "C-M07 Detail Tiket" };

export default function Page() {
  return (
    <ScreenFrame code="C-M07" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
