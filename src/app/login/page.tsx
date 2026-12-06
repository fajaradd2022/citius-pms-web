import { redirect } from "next/navigation";
import { ScreenFrame } from "@/components/ScreenFrame";
import { getViewer } from "@/server/dal";
import { homeFor, isMobileRequest } from "@/server/screen";
import DesktopLogin from "@/screens/customer-desktop/CD00LoginDesktop";
import MobileLogin from "@/screens/customer-mobile/CM01Login";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("login");

/** Login (PRD §11.6) - C-D00 di desktop, C-M01 di HP. Sudah login → langsung ke beranda. */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const v = await getViewer();
  const mobile = await isMobileRequest();
  if (v) {
    const { next } = await searchParams;
    redirect(next?.startsWith("/") && !next.startsWith("//") ? next : homeFor(v, mobile));
  }
  return mobile ? (
    <ScreenFrame code="C-M01" kind="mobile">
      <MobileLogin />
    </ScreenFrame>
  ) : (
    <ScreenFrame code="C-D00" kind="desktop">
      <DesktopLogin />
    </ScreenFrame>
  );
}
