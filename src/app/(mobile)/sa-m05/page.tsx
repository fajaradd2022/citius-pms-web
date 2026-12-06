import { can } from "@/server/access";
import { NOTIFY_EVENTS, type NotifyEvent } from "@/server/notify-templates";
import { requireScreen } from "@/server/screen";
import { listTemplates } from "@/server/services/admin";
import { outboxLog, wahaStatus } from "@/server/services/integrations";
import { outboxStats } from "@/server/services/sa-extra";
import Screen from "@/screens/superadmin-mobile/SAM05TemplateWAStatusWAHA";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M05");

export default async function Page() {
  const v = await requireScreen("SA-M05");
  const canSettings = can(v, "settings", "view");
  const [templates, waha, stats, log] = await Promise.all([
    listTemplates(v),
    canSettings ? wahaStatus(v) : null,
    canSettings ? outboxStats(v) : null,
    canSettings ? outboxLog(v, 20) : [],
  ]);
  const items = templates.map((t) => {
    const def = NOTIFY_EVENTS[t.event as NotifyEvent];
    return {
      event: t.event,
      name: t.name,
      id: { body: t.id?.body ?? def.id, isActive: t.id?.isActive ?? true, custom: !!t.id },
      en: { body: t.en?.body ?? def.en, isActive: t.en?.isActive ?? true, custom: !!t.en },
    };
  });
  return (
    <Screen
      waha={waha}
      stats={stats}
      templates={items}
      log={log.map((m) => ({ id: m.id, event: m.event, recipient: m.recipient, chatId: m.chatId, status: m.status, attempts: m.attempts, lastError: m.lastError, createdAt: m.createdAt.toISOString() }))}
      canUpdate={can(v, "md_modules", "update")}
      canTest={!!v.waNumber}
    />
  );
}
