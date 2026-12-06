import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD04BoardKanban";

export const metadata: Metadata = { title: "T-D04 Board Kanban" };

export default function Page() {
  return (
    <ScreenFrame code="T-D04" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
