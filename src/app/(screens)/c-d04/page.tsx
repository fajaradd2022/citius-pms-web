import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD04DetailTiketCustomer";

export const metadata: Metadata = { title: "C-D04 Detail Tiket Customer" };

export default function Page() {
  return (
    <ScreenFrame code="C-D04" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
