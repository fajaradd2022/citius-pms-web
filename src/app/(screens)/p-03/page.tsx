import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/popup/P03InteraksiTabelStandar";

export const metadata: Metadata = { title: "P-03 Interaksi Tabel Standar" };

export default function Page() {
  return (
    <ScreenFrame code="P-03" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
