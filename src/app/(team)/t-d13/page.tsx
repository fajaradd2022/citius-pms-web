import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { requireScreen } from "@/server/screen";
import { getAccount } from "@/server/services/account";
import Screen from "@/screens/tim-desktop/TD13AkunTimDesktop";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D13");

export default async function Page() {
  const v = await requireScreen("T-D13");
  // Token sesi ini dipakai untuk menandai "Sesi ini" (tidak bisa dicabut dari sini).
  const session = await auth.api.getSession({ headers: await headers() });
  const account = await getAccount(v, session?.session.token ?? null);
  return <Screen account={account} />;
}
