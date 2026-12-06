import { ScreenFrame } from "@/components/ScreenFrame";
import Screen from "@/screens/customer-desktop/CD00LoginDesktop";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D00");

export default function Page() {
  return (
    <ScreenFrame code="C-D00" kind="desktop">
      <Screen />
    </ScreenFrame>
  );
}
