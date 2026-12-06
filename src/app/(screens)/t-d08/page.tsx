import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD08KreditMandaysLedger";

export const metadata: Metadata = { title: "T-D08 Kredit Mandays (Ledger)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D08" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
