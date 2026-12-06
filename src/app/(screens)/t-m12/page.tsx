import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM12BuatReleasePilihTiket";

export const metadata: Metadata = { title: "T-M12 Buat Release (pilih tiket)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M12" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
