import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import { settingsPageData } from "@/server/services/admin-extra";
import { listLedger } from "@/server/services/credit";
import Screen from "@/screens/tim-desktop/TD11dPengaturanKredit";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D11d");

export default async function Page() {
  const v = await requireScreen("T-D11d");
  const [{ settings, canUpdate, side }, ledger] = await Promise.all([settingsPageData(v), can(v, "credit", "view") ? listLedger(v) : Promise.resolve(null)]);
  const topUps = ledger
    ? ledger.rows
        .filter((r) => r.kind === "topup")
        .slice(0, 3)
        .map((r) => ({ id: r.id, reference: r.reference, mandays: r.mandays, createdAt: r.createdAt, by: r.by }))
    : null;
  return <Screen credit={settings.credit} topUps={topUps} canTopUp={can(v, "credit", "create")} canUpdate={canUpdate} side={side} />;
}
