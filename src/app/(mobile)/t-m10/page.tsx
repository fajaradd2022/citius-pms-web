import { requireScreen } from "@/server/screen";
import { listLedger } from "@/server/services/credit";
import Screen from "@/screens/tim-mobile/TM10KreditMandays";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M10");

export default async function Page() {
  const v = await requireScreen("T-M10");
  const ledger = await listLedger(v);
  return <Screen ledger={ledger} />;
}
