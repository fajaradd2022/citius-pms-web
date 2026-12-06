import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-mobile/CM12TawaranInstallAppDariLinkWA";

export const metadata: Metadata = { title: "C-M12 Tawaran Install App (dari link WA)" };

export default function Page() {
  return (
    <ScreenFrame code="C-M12" kind="mobile">
      <Screen />
    </ScreenFrame>
  );
}
