import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { can } from "@/server/access";
import { navCounts } from "@/server/nav";
import { requireScreen, sessionOf } from "@/server/screen";
import { getSetting } from "@/server/settings";
import { getAccount } from "@/server/services/account";
import { customerCredit } from "@/server/services/customer-mobile-extra";
import Screen from "@/screens/customer-mobile/CM10Akun";
import { fmtDateTime } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M10");

/** Notifikasi opsional khusus tim (SLA, ringkasan tugas) tidak relevan untuk customer (PRD §7.5, §11.6). */
const TEAM_ONLY_EVENTS = new Set(["sla_warning", "daily_digest"]);

export default async function Page() {
  const v = await requireScreen("C-M10");
  const session = await auth.api.getSession({ headers: await headers() });
  const [acc, credit, general, counts] = await Promise.all([getAccount(v, session?.session.token), customerCredit(v), getSetting("general"), navCounts(v)]);
  return (
    <Screen
      profile={{ ...acc.profile, language: acc.profile.language === "en" ? "en" : "id", initials: sessionOf(v).user.initials }}
      wa={{ number: acc.wa.number, verifiedAt: acc.wa.verifiedAt, verifiedLabel: acc.wa.verifiedAt ? fmtDateTime(acc.wa.verifiedAt) : null }}
      notifications={acc.notifications.filter((n) => !TEAM_ONLY_EVENTS.has(n.event))}
      sessions={acc.sessions.map((s) => ({ ...s, lastLabel: fmtDateTime(s.lastActive) }))}
      credit={credit}
      unread={counts.unread}
      canRelease={can(v, "release", "view")}
      canReports={can(v, "reports", "view")}
      apk={{ url: general.apkUrl, version: general.apkVersion }}
    />
  );
}
