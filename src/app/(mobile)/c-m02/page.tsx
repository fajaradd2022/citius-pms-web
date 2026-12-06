import { can } from "@/server/access";
import { navCounts } from "@/server/nav";
import { requireScreen, sessionOf } from "@/server/screen";
import { customerHome } from "@/server/services/reports";
import { listTickets } from "@/server/services/ticket-query";
import { actionBreakdown, actionItems } from "@/server/services/customer-mobile-extra";
import Screen from "@/screens/customer-mobile/CM02BerandaV2Ref";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M02");

export default async function Page() {
  const v = await requireScreen("C-M02");
  const [home, actions, active, breakdown, badges] = await Promise.all([
    customerHome(v),
    actionItems(v),
    can(v, "tickets", "view") ? listTickets(v, { view: "active", size: 3, sort: "updatedAt", dir: "desc" }) : Promise.resolve({ rows: [] }),
    actionBreakdown(v),
    navCounts(v),
  ]);
  return (
    <Screen
      user={{ name: v.name, initials: sessionOf(v).user.initials, jobTitle: v.jobTitle, orgName: v.orgName }}
      counts={{ active: home.counts.active, action: home.counts.action, uat: breakdown.uat, doneThisMonth: home.counts.doneThisMonth }}
      badges={{ ticketsAction: badges.ticketsAction, mou: badges.mou, uat: badges.uat }}
      actions={actions}
      active={active.rows}
      credit={home.credit ? { available: home.credit.available } : null}
      can={{
        create: can(v, "tickets", "create"),
        mou: can(v, "mou", "view"),
        credit: can(v, "credit", "view"),
        release: can(v, "release", "view"),
        reports: can(v, "reports", "view"),
      }}
    />
  );
}
