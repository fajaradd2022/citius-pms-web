import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import Screen from "@/screens/customer-mobile/CM18ImportTiketPratinjau";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M18");

export default async function Page() {
  const v = await requireScreen("C-M18");
  return <Screen canCreate={can(v, "ticket_import", "create")} />;
}
