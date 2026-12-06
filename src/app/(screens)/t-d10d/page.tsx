import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/tim-desktop/TD10dMasterDataRoleHakAkses";

export const metadata: Metadata = { title: "T-D10d Master Data – Role & Hak Akses" };

export default function Page() {
  return (
    <ScreenFrame code="T-D10d" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
