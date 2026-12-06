import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM11DaftarRelease";

export const metadata: Metadata = { title: "T-M11 Daftar Release" };

export default function Page() {
  return (
    <ScreenFrame code="T-M11" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
