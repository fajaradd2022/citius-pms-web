import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD03DaftarTiketTabelStandar";

export const metadata: Metadata = { title: "C-D03 Daftar Tiket (Tabel Standar)" };

export default function Page() {
  return (
    <ScreenFrame code="C-D03" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
