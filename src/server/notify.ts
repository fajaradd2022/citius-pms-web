import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { schema, type Tx } from "@/server/db";
import { getSetting } from "@/server/settings";
import { NOTIFY_EVENTS, renderTemplate, type NotifyEvent, type TemplateDef } from "@/server/notify-templates";
import { localizeVar } from "@/i18n/system-text";
import type { Locale } from "@/i18n/config";

/**
 * Pusat notifikasi (PRD §10). Dipanggil di dalam transaksi perubahan data sehingga
 * notifikasi in-app, antrean WA (`wa_outbox`), dan webhook ikut ter-commit / ter-rollback.
 * Pengiriman WA sesungguhnya dilakukan worker (retry 3x, rate limit, jam kirim).
 */

export type Recipient = { userId: string } | { group: true };
type Vars = Record<string, string | number | null | undefined>;

export function appUrl(path = "/") {
  const base = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Link publik sesuai PRD §10.5 (`/` di nomor diganti `-`). */
export const links = {
  ticket: (number: string) => `/t/${number.replace("/", "-")}`,
  mou: (number: string) => `/mou/${number}`,
  card: (id: number) => `/board?card=${id}`,
  release: (version: string) => `/rilis/${encodeURIComponent(version)}`,
  tasks: () => `/tugas`,
  tickets: () => `/tiket`,
};

/** Variabel template dalam bahasa penerima (teks sistem & tanggal); yang disimpan tetap versi asli. */
export const localizeVars = (vars: Vars, lang: Locale): Vars => Object.fromEntries(Object.entries(vars).map(([k, x]) => [k, localizeVar(x, lang)]));

export const waChatId = (wa: string) => `${wa.replace(/\D/g, "")}@c.us`;

export async function templatesFor(tx: Tx, event: NotifyEvent) {
  const rows = await tx
    .select({ lang: schema.waTemplates.lang, body: schema.waTemplates.body, isActive: schema.waTemplates.isActive })
    .from(schema.waTemplates)
    .where(eq(schema.waTemplates.event, event));
  const def = NOTIFY_EVENTS[event] as TemplateDef;
  const pick = (lang: "id" | "en") => {
    const r = rows.find((x) => x.lang === lang);
    return { body: r?.body ?? def[lang], active: r ? r.isActive : true };
  };
  return { id: pick("id"), en: pick("en") };
}

export async function notify(
  tx: Tx,
  event: NotifyEvent,
  opts: { to: Recipient[]; vars?: Vars; link?: string; dedupeKey?: string; delayMinutes?: number; /** Hanya notifikasi in-app, tanpa WA japri. */ inAppOnly?: boolean },
) {
  const def = NOTIFY_EVENTS[event] as TemplateDef;
  const tpl = await templatesFor(tx, event);
  const link = opts.link ? appUrl(opts.link) : appUrl("/");
  const notBefore = new Date(Date.now() + (opts.delayMinutes ?? 0) * 60_000);
  const userIds = [...new Set(opts.to.flatMap((r) => ("userId" in r ? [r.userId] : [])))];
  const wantsGroup = opts.to.some((r) => "group" in r);

  if (wantsGroup) {
    const wa = await getSetting("whatsapp", tx);
    const lang = (await getSetting("general", tx)).defaultLanguage;
    const t = tpl[lang];
    if (wa.groupChatId && t.active) {
      await tx.insert(schema.waOutbox).values({
        event,
        chatId: wa.groupChatId,
        message: renderTemplate(t.body, localizeVars({ ...opts.vars, link }, lang)),
        notBefore,
      });
    }
  }
  if (userIds.length === 0) return;

  const users = await tx
    .select({ id: schema.users.id, name: schema.users.name, wa: schema.users.waNumber, lang: schema.users.language, active: schema.users.isActive })
    .from(schema.users)
    .where(inArray(schema.users.id, userIds));
  const muted = def.optional
    ? new Set(
        (
          await tx
            .select({ userId: schema.userNotificationPrefs.userId })
            .from(schema.userNotificationPrefs)
            .where(and(eq(schema.userNotificationPrefs.eventKey, event), eq(schema.userNotificationPrefs.waEnabled, false), inArray(schema.userNotificationPrefs.userId, userIds)))
        ).map((r) => r.userId),
      )
    : new Set<string>();

  for (const u of users) {
    if (!u.active) continue;
    const t = tpl[u.lang];
    const vars = { nama: u.name.split(" ")[0], ...opts.vars, link };
    const text = renderTemplate(t.body, localizeVars(vars, u.lang));
    await tx.insert(schema.notifications).values({
      userId: u.id,
      event,
      ...inAppText(text, link),
      vars: Object.fromEntries(Object.entries(vars).map(([k, x]) => [k, x ?? null])),
      link: opts.link ?? null,
    });
    if (opts.inAppOnly || !u.wa || !t.active || muted.has(u.id)) continue;
    const dedupeKey = opts.dedupeKey ? `${opts.dedupeKey}:${u.id}` : null;
    if (dedupeKey) {
      // Balasan tiket digabung maks. 1 pesan per jendela waktu (PRD §10.2 no. 4).
      const [pending] = await tx
        .select({ id: schema.waOutbox.id })
        .from(schema.waOutbox)
        .where(and(eq(schema.waOutbox.dedupeKey, dedupeKey), eq(schema.waOutbox.status, "queued"), isNull(schema.waOutbox.sentAt)));
      if (pending) continue;
    }
    await tx.insert(schema.waOutbox).values({ event, chatId: waChatId(u.wa), recipientUserId: u.id, message: text, dedupeKey, notBefore });
  }
}

const stripWaMarkup = (s: string) => s.replace(/[*_~]/g, "").trim();

/** Judul in-app = baris berisi pertama setelah salam ("Halo Budi,") agar bermakna di lonceng; isi tanpa baris link. */
export function inAppText(text: string, link: string) {
  const lines = text.split("\n").filter((l) => l.trim());
  if (lines.length > 1 && /^(Halo|Hello)\b/i.test(lines[0])) lines.shift();
  const [title = "", ...rest] = lines;
  return {
    title: stripWaMarkup(title).slice(0, 160),
    body: stripWaMarkup(rest.filter((l) => !l.includes(link)).join("\n").trim()).slice(0, 500),
  };
}

/** Webhook keluar (PRD §11.7 tab API) - dikirim worker dengan tanda tangan HMAC. */
export const WEBHOOK_EVENTS = ["ticket.created", "ticket.status_changed", "mou.signed", "release.published"] as const;
export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];

export async function emitWebhook(tx: Tx, event: WebhookEvent, payload: Record<string, unknown>) {
  const hooks = await tx
    .select({ id: schema.webhooks.id })
    .from(schema.webhooks)
    .where(and(eq(schema.webhooks.isActive, true), sql`${event} = any(${schema.webhooks.events})`));
  if (hooks.length === 0) return;
  const body = { event, occurredAt: new Date().toISOString(), data: payload };
  await tx.insert(schema.webhookDeliveries).values(hooks.map((h) => ({ webhookId: h.id, event, payload: body })));
}

/** User tim aktif per layer (penerima japri L1/L2/L3/L4). */
export async function teamByLevel(tx: Tx, level: "L1" | "L2" | "L3" | "L4"): Promise<Recipient[]> {
  const rows = await tx
    .select({ id: schema.users.id })
    .from(schema.users)
    .innerJoin(schema.organizations, eq(schema.organizations.id, schema.users.orgId))
    .where(and(eq(schema.users.level, level), eq(schema.users.isActive, true), eq(schema.organizations.type, "vendor")));
  return rows.map((r) => ({ userId: r.id }));
}

/** Approver organisasi customer (penanda tangan MoU > batas mandays). */
export async function orgApprovers(tx: Tx, orgId: number): Promise<Recipient[]> {
  const rows = await tx
    .select({ id: schema.users.id })
    .from(schema.users)
    .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
    .where(and(eq(schema.users.orgId, orgId), eq(schema.roles.systemKey, "approver"), eq(schema.users.isActive, true)));
  return rows.map((r) => ({ userId: r.id }));
}
