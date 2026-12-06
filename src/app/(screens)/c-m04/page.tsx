import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM04BuatTiketKartuRingkasan";

export const metadata: Metadata = { title: "C-M04 Buat Tiket – Kartu Ringkasan" };

export default function Page() {
  return (
    <ScreenFrame code="C-M04" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
