import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD10cMasterDataTemplateWAStatusWAHA";

export const metadata: Metadata = { title: "T-D10c Master Data – Template WA & Status WAHA" };

export default function Page() {
  return (
    <ScreenFrame code="T-D10c" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
