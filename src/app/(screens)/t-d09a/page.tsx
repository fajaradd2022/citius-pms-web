import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD09aDaftarReleaseTim";

export const metadata: Metadata = { title: "T-D09a Daftar Release (Tim)" };

export default function Page() {
  return (
    <ScreenFrame code="T-D09a" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
