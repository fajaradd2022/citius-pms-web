import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD10MasterDataUserModul";

export const metadata: Metadata = { title: "T-D10 Master Data – User & Modul" };

export default function Page() {
  return (
    <ScreenFrame code="T-D10" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
