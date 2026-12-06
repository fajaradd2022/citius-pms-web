import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD11AkunBahasa";

export const metadata: Metadata = { title: "C-D11 Akun & Bahasa" };

export default function Page() {
  return (
    <ScreenFrame code="C-D11" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
