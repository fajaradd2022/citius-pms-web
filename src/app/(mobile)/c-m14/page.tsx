import { requireScreen } from "@/server/screen";
import { listMous } from "@/server/services/mou";
import { mouApprovers } from "@/server/services/customer-mobile-extra";
import Screen from "@/screens/customer-mobile/CM14DaftarMoU";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M14");

const iso = (d: Date | string | null) => (d == null ? null : d instanceof Date ? d.toISOString() : d);

export default async function Page() {
  const v = await requireScreen("C-M14");
  const mous = await listMous(v);
  const approvers = await mouApprovers(v, mous.filter((m) => m.status === "signed").map((m) => m.id));
  const rows = mous.map((m) => ({
    id: m.id,
    number: m.number,
    status: m.status,
    totalMandays: m.totalMandays,
    itemCount: m.itemCount,
    tickets: m.tickets ?? [],
    signDueAt: iso(m.signDueAt),
    signedAt: iso(m.signedAt),
    createdAt: iso(m.createdAt)!,
    canSign: m.canSign,
    approver: approvers[m.id] ?? null,
  }));
  return <Screen rows={rows} />;
}
