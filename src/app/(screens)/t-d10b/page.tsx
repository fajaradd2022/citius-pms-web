import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD10bMasterDataModulKataKunci";

export const metadata: Metadata = { title: "T-D10b Master Data – Modul & Kata Kunci" };

export default function Page() {
  return (
    <ScreenFrame code="T-D10b" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
