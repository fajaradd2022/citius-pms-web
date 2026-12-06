import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM17DetailTiketDiskusiProgres";

export const metadata: Metadata = { title: "T-M17 Detail Tiket (diskusi & progres)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M17" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
