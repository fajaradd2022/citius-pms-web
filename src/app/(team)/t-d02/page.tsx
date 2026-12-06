import { can } from "@/server/access";
import { one, ticketQueryFrom, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { INBOX_CHIPS, countInboxChips, listInboxTickets, moduleOptions, type InboxChip } from "@/server/services/team-extra";
import Screen from "@/screens/tim-desktop/TD02InboxTiket15KolomAksiMassal";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D02");

const CLASSIFICATIONS = ["QUESTION", "DATA_MASTER", "BUG", "CR"];

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D02");
  const sp = await searchParams;
  const rawChip = one(sp.chip) ?? (one(sp.view) === "closed" ? "closed" : "active");
  const chip: InboxChip = (INBOX_CHIPS as readonly string[]).includes(rawChip) ? (rawChip as InboxChip) : "active";
  const query = ticketQueryFrom(sp);
  const moduleId = Number(one(sp.module));
  const cls = one(sp.cls);
  if (moduleId > 0) query.moduleId = moduleId;
  if (cls && CLASSIFICATIONS.includes(cls)) query.classification = cls;
  const [data, counts, modules] = await Promise.all([listInboxTickets(v, query, chip), countInboxChips(v), moduleOptions()]);
  return (
    <Screen
      {...data}
      chip={chip}
      counts={counts}
      modules={modules}
      perms={{
        canExport: can(v, "tickets", "export"),
        canMou: can(v, "mou", "create"),
        canRelease: can(v, "release", "create"),
        canCancel: can(v, "tickets", "update"),
        canDelete: can(v, "tickets", "delete"),
        canAnalysis: can(v, "classification", "update"),
        canImport: can(v, "ticket_import", "create"),
      }}
    />
  );
}
