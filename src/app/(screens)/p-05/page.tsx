import type { Metadata } from "next";
import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/popup/P05MobileBottomSheetDialogToast";

export const metadata: Metadata = { title: "P-05 Mobile – Bottom Sheet, Dialog & Toast" };

export default function Page() {
  return (
    <ScreenFrame code="P-05" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
