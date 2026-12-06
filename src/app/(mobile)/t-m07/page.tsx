import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { requireScreen } from "@/server/screen";
import { getAccount } from "@/server/services/account";
import Screen from "@/screens/tim-mobile/TM07AkunTim";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M07");

export default async function Page() {
  const v = await requireScreen("T-M07");
  const session = await auth.api.getSession({ headers: await headers() });
  const account = await getAccount(v, session?.session.token);
  return <Screen account={account} />;
}
