import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD07EditorMoUMultiCR";

export const metadata: Metadata = { title: "T-D07 Editor MoU (multi-CR)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D07" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
