import { requireScreen } from "@/server/screen";
import { listNotifications } from "@/server/services/account";
import Screen from "@/screens/tim-mobile/TM16NotifikasiTim";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M16");

export default async function Page() {
  const v = await requireScreen("T-M16");
  const { rows, unread } = await listNotifications(v, 50);
  return (
    <Screen
      rows={rows.map((r) => ({ id: r.id, event: r.event, title: r.title, body: r.body, link: r.link, readAt: r.readAt?.toISOString() ?? null, createdAt: r.createdAt.toISOString() }))}
      unread={unread}
      now={Date.now()}
    />
  );
}
