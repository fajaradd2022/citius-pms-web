import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/popup/P02ToastNotifikasiPesanWhatsApp";

export const metadata: Metadata = { title: "P-02 Toast, Notifikasi & Pesan WhatsApp" };

export default function Page() {
  return (
    <ScreenFrame code="P-02" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
