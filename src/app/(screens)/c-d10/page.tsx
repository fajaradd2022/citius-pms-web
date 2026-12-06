import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD10ImportTiketPratinjauValidasi";

export const metadata: Metadata = { title: "C-D10 Import Tiket – Pratinjau & Validasi" };

export default function Page() {
  return (
    <ScreenFrame code="C-D10" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
