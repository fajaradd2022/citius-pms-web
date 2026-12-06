import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM08MenuTimCitius";

export const metadata: Metadata = { title: "T-M08 Menu ⋮ (Tim Citius)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M08" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
