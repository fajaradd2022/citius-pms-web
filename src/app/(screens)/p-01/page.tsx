import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/popup/P01DialogKonfirmasiDesktop";

export const metadata: Metadata = { title: "P-01 Dialog Konfirmasi (Desktop)" };

export default function Page() {
  return (
    <ScreenFrame code="P-01" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
