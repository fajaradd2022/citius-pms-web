import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-mobile/TM15DetailMoUIsiMandays";

export const metadata: Metadata = { title: "T-M15 Detail MoU (isi mandays)" };

export default function Page() {
  return (
    <ScreenFrame code="T-M15" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
