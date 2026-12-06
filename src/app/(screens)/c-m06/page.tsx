import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM06DaftarTiketKartu";

export const metadata: Metadata = { title: "C-M06 Daftar Tiket (kartu)" };

export default function Page() {
  return (
    <ScreenFrame code="C-M06" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
