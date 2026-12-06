import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD03DetailTiketTimPanelAksi";

export const metadata: Metadata = { title: "T-D03 Detail Tiket Tim (panel aksi)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D03" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
