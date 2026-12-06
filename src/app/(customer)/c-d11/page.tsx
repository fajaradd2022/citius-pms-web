import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import { getAccount } from "@/server/services/account";
import Screen from "@/screens/customer-desktop/CD11AkunBahasa";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D11");

export default async function Page() {
  const v = await requireScreen("C-D11");
  // Token sesi berjalan → tandai "perangkat ini" di daftar sesi aktif.
  const session = await auth.api.getSession({ headers: await headers() });
  const [raw, general] = await Promise.all([getAccount(v, session?.session.token ?? null), getSetting("general")]);
  // Notifikasi opsional SLA / ringkasan tugas / kartu khusus Tim - customer tidak pernah melihat SLA (PRD §7.5, §11.6).
  const TEAM_ONLY = /^(card_|sla_|daily_digest$)/;
  const account = v.orgType === "customer" ? { ...raw, notifications: raw.notifications.filter((n) => !TEAM_ONLY.test(n.event)) } : raw;
  return <Screen account={account} apk={{ url: general.apkUrl, version: general.apkVersion }} />;
}
