import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import Screen from "@/screens/customer-desktop/CD10ImportTiketPratinjauValidasi";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D10");

export default async function Page() {
  const v = await requireScreen("C-D10");
  return <Screen canCreate={can(v, "ticket_import", "create")} />;
}
