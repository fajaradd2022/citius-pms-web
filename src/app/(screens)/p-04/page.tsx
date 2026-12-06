import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/popup/P04EmptyLoadingErrorState";

export const metadata: Metadata = { title: "P-04 Empty, Loading & Error State" };

export default function Page() {
  return (
    <ScreenFrame code="P-04" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
