import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM04ModulKataKunci";

export const metadata: Metadata = { title: "SA-M04 Modul & Kata Kunci" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M04" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
