import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM02InboxTiketKartu";

export const metadata: Metadata = { title: "T-M02 Inbox Tiket (kartu)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M02" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
