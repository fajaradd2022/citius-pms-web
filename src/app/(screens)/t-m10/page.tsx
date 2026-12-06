import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM10KreditMandays";

export const metadata: Metadata = { title: "T-M10 Kredit Mandays" };

export default function Page() {
  return (
    <ScreenFrame code="T-M10" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
