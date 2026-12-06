import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM17bDetailTiketSheetTindakanL1";

export const metadata: Metadata = { title: "T-M17b Detail Tiket – Sheet Tindakan L1" };

export default function Page() {
  return (
    <ScreenFrame code="T-M17b" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
