import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD02BuatTiketChatKartuRingkasan";

export const metadata: Metadata = { title: "C-D02 Buat Tiket (Chat + Kartu Ringkasan)" };

export default function Page() {
  return (
    <ScreenFrame code="C-D02" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
