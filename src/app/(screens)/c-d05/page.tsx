import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD05MoUTinjauTandaTangan";

export const metadata: Metadata = { title: "C-D05 MoU – Tinjau & Tanda Tangan" };

export default function Page() {
  return (
    <ScreenFrame code="C-D05" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
