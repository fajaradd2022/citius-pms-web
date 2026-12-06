import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD02InboxTiket15KolomAksiMassal";

export const metadata: Metadata = { title: "T-D02 Inbox Tiket (15 kolom + aksi massal)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D02" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
