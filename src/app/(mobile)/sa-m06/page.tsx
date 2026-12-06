import { requireScreen } from "@/server/screen";
import { getAllSettings } from "@/server/settings";
import { listHolidays } from "@/server/services/admin";
import { getWebhook, listApiKeys } from "@/server/services/integrations";
import Screen, { type SettingsSummary } from "@/screens/superadmin-mobile/SAM06PengaturanDaftarTab";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M06");

export default async function Page() {
  const v = await requireScreen("SA-M06");
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const [s, keys, hook, holidays] = await Promise.all([getAllSettings(), listApiKeys(v), getWebhook(v), listHolidays()]);
  const now = new Date();
  const activeKeys = keys.filter((k) => !k.revokedAt && (!k.expiresAt || k.expiresAt > now)).length;
  const upcoming = holidays.filter((h) => h.date >= today).length;
  const kw = s.ticket.typeKeywords;
  const summary: SettingsSummary = {
    sla: { responseMinutes: s.sla.responseMinutes, classifyDays: s.sla.classifyDays, uatDays: s.sla.uatDays, bugFixConfigured: s.sla.bugFix.configured },
    workHours: { days: s.workHours.days, start: s.workHours.start, end: s.workHours.end, upcomingHolidays: upcoming },
    mou: { picMaxMandays: s.mou.picMaxMandays },
    credit: { initialMandays: s.credit.initialMandays, period: s.credit.period, remainder: s.credit.remainder, carryMax: s.credit.carryMax },
    ticket: { keywords: kw.BUG.length + kw.CR.length + kw.QUESTION.length, synonyms: Object.keys(s.ticket.synonyms).length },
    whatsapp: { groupSet: !!s.whatsapp.groupChatId, reminderStart: s.whatsapp.reminderStart, reminderEnd: s.whatsapp.reminderEnd },
    general: { defaultLanguage: s.general.defaultLanguage, apkVersion: s.general.apkVersion },
    ai: { enabled: s.ai.enabled, model: s.ai.model },
    api: { activeKeys, webhookActive: !!hook.webhook?.isActive, rateLimit: s.api.rateLimitPerMinute },
  };
  return <Screen summary={summary} />;
}
