import { can } from "@/server/access";
import { NOTIFY_EVENTS, type NotifyEvent } from "@/server/notify-templates";
import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import { listTemplates } from "@/server/services/admin";
import { outboxLog, wahaStatus } from "@/server/services/integrations";
import type { TemplateChannel } from "@/components/admin/TemplateEditor";
import Screen from "@/screens/tim-desktop/TD10cMasterDataTemplateWAStatusWAHA";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D10c");

/** Kanal kirim per event (sesuai pemanggilan `notify` di service); label di katalog `admin.templates.channel`. */
const CHANNEL: Partial<Record<NotifyEvent, TemplateChannel>> = {
  ticket_created: "group",
  import_done: "group",
  release_published: "both",
  cr_changed: "both",
  scope_decided: "both",
  scope_edited: "both",
};

const varsOf = (...bodies: string[]) => [...new Set(bodies.flatMap((b) => [...b.matchAll(/\{(\w+)\}/g)].map((m) => m[1])))];

export default async function Page() {
  const v = await requireScreen("T-D10c");
  const withWaha = can(v, "settings", "view");
  const [templates, waha, outbox, wa] = await Promise.all([
    listTemplates(v),
    withWaha ? wahaStatus(v) : Promise.resolve(null),
    withWaha ? outboxLog(v) : Promise.resolve([]),
    withWaha ? getSetting("whatsapp") : Promise.resolve(null),
  ]);
  const items = templates.map((t) => {
    const def = NOTIFY_EVENTS[t.event];
    return {
      event: t.event,
      name: t.name,
      channel: CHANNEL[t.event] ?? "dm",
      vars: varsOf(def.id, def.en, ...(t.event === "ticket_created" || t.event === "release_published" ? [] : ["{nama}"])),
      id: { body: t.id?.body ?? def.id, isActive: t.id?.isActive ?? true },
      en: { body: t.en?.body ?? def.en, isActive: t.en?.isActive ?? true },
      isDefault: { id: !t.id, en: !t.en },
    };
  });
  const names = Object.fromEntries(Object.entries(NOTIFY_EVENTS).map(([k, d]) => [k, d.name]));
  return (
    <Screen
      templates={items}
      canUpdate={can(v, "md_modules", "update")}
      waha={
        waha && wa
          ? {
              info: waha,
              groupChatId: wa.groupChatId,
              rateSeconds: wa.rateSeconds,
              reminderStart: wa.reminderStart,
              reminderEnd: wa.reminderEnd,
              outbox: outbox.map((m) => ({
                id: m.id,
                event: m.event,
                eventName: names[m.event] ?? m.event,
                isGroup: m.chatId.endsWith("@g.us"),
                recipient: m.recipient,
                status: m.status,
                attempts: m.attempts,
                lastError: m.lastError,
                createdAt: m.createdAt,
              })),
            }
          : null
      }
    />
  );
}
