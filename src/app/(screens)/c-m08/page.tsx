import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM08MoUTinjauSetujui";

export const metadata: Metadata = { title: "C-M08 MoU – Tinjau & Setujui" };

export default function Page() {
  return (
    <ScreenFrame code="C-M08" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
