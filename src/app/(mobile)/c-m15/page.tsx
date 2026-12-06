import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { listTickets } from "@/server/services/ticket-query";
import { uatDeadlines, uatHistory } from "@/server/services/customer-mobile-extra";
import Screen from "@/screens/customer-mobile/CM15DaftarUAT";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M15");

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-M15");
  const tab = one((await searchParams).tab) === "done" ? "done" : "todo";
  const [pending, done] = await Promise.all([listTickets(v, { status: ["UAT"], size: 100, sort: "updatedAt", dir: "asc" }), uatHistory(v, 20)]);
  const deadlines = await uatDeadlines(v, pending.rows.map((r) => r.id));
  // Batas paling dekat di atas.
  const rows = [...pending.rows].sort((a, b) => (deadlines[a.id]?.dueAt ?? "~").localeCompare(deadlines[b.id]?.dueAt ?? "~"));
  return <Screen tab={tab} pending={rows} deadlines={deadlines} done={done} />;
}
