import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD11iPengaturanAPI";

export const metadata: Metadata = { title: "T-D11i Pengaturan – API" };

export default function Page() {
  return (
    <ScreenFrame code="T-D11i" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
