import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM13TidakAdaKoneksi";

export const metadata: Metadata = { title: "C-M13 Tidak Ada Koneksi" };

export default function Page() {
  return (
    <ScreenFrame code="C-M13" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
