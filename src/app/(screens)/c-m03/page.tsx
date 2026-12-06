import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM03BuatTiketChat";

export const metadata: Metadata = { title: "C-M03 Buat Tiket – Chat" };

export default function Page() {
  return (
    <ScreenFrame code="C-M03" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
