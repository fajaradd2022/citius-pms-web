import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM05TiketBerhasilDibuat";

export const metadata: Metadata = { title: "C-M05 Tiket Berhasil Dibuat" };

export default function Page() {
  return (
    <ScreenFrame code="C-M05" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
