import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/superadmin-mobile/SAM01MasterDataSubmenu";

export const metadata: Metadata = { title: "SA-M01 Master Data (submenu)" };

export default function Page() {
  return (
    <ScreenFrame code="SA-M01" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
