import { getLocale } from "next-intl/server";
import { requireScreen } from "@/server/screen";
import Screen from "@/screens/superadmin-mobile/SAM00MenuSuperAdmin";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M00");

export default async function Page() {
  await requireScreen("SA-M00");
  const locale = await getLocale();
  const today = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "id-ID", { timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "short", year: "numeric" })
    .format(new Date())
    .replace(/\./g, "");
  return <Screen today={today} />;
}
