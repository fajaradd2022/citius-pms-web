import { and, asc, eq, inArray, isNull, lt, lte, sql } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { SYSTEM_ACTOR } from "@/server/audit";
import { loadViewer } from "@/server/access";
import { links, notify, orgApprovers, teamByLevel, type Recipient } from "@/server/notify";
import { NOTIFY_EVENTS, type NotifyEvent, type TemplateDef } from "@/server/notify-templates";
import { getSetting } from "@/server/settings";
import { rolloverIfDue } from "@/server/services/credit";
import { decryptSecret, signPayload } from "@/server/services/integrations";
import { expireMou, processWaitingCredit } from "@/server/services/mou";
import { myTasks } from "@/server/services/reports";
import { SLA_LABEL } from "@/server/services/sla";
import { autoAcceptUat, autoCloseUnconfirmed, purgeExpiredDrafts } from "@/server/services/tickets";
import { addWorkMinutes, dayMinutes, hhmmToMinutes, isWithinWorkHours, loadCalendar, workMinutesBetween } from "@/server/work-calendar";
import { fmtLongDate, fmtMinutes } from "@/lib/labels";

/**
 * Job latar (PRD §7.5, §10). Dijalankan worker pg-boss (`npm run worker`); setiap fungsi idempoten
 * sehingga aman dipanggil ulang / paralel.
 */

const log = (...a: unknown[]) => console.log(new Date().toISOString(), ...a);

// ---------------------------------------------------------------------------
// WA outbox → WAHA (retry 3x, backoff, rate limit, jam kirim reminder)
// ---------------------------------------------------------------------------

async function wahaSend(chatId: string, text: string): Promise<void> {
  const base = process.env.WAHA_URL;
  if (!base) {
    log("[WA dry-run]", chatId, text.split("\n")[0]);
    return;
  }
  const res = await fetch(`${base.replace(/\/$/, "")}/api/sendText`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.WAHA_API_KEY ?? "" },
    body: JSON.stringify({ session: process.env.WAHA_SESSION ?? "default", chatId, text }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`WAHA ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

export async function processOutbox(limit = 20) {
  const wa = await getSetting("whatsapp");
  const cal = await loadCalendar();
  const now = new Date();
  const rows = await db
    .select()
    .from(schema.waOutbox)
    .where(and(eq(schema.waOutbox.status, "queued"), lte(schema.waOutbox.notBefore, now)))
    .orderBy(asc(schema.waOutbox.id))
    .limit(limit);
  let sent = 0;
  for (const row of rows) {
    // Reminder hanya dikirim di jam kirim (PRD §10.1) - geser ke awal jam kirim berikutnya.
    if ((NOTIFY_EVENTS[row.event as NotifyEvent] as TemplateDef | undefined)?.reminder && !isWithinWorkHours(now, cal, hhmmToMinutes(wa.reminderStart), hhmmToMinutes(wa.reminderEnd))) {
      await db.update(schema.waOutbox).set({ notBefore: addWorkMinutes(now, 1, cal) }).where(eq(schema.waOutbox.id, row.id));
      continue;
    }
    // Klaim baris (cegah dikirim dua kali bila ada 2 worker).
    const [claimed] = await db
      .update(schema.waOutbox)
      .set({ attempts: row.attempts + 1 })
      .where(and(eq(schema.waOutbox.id, row.id), eq(schema.waOutbox.attempts, row.attempts), eq(schema.waOutbox.status, "queued")))
      .returning();
    if (!claimed) continue;
    try {
      await wahaSend(row.chatId, row.message);
      await db.update(schema.waOutbox).set({ status: "sent", sentAt: new Date(), lastError: null }).where(eq(schema.waOutbox.id, row.id));
      if (row.event === "wa_test" && row.recipientUserId) {
        await db.update(schema.users).set({ waVerifiedAt: new Date() }).where(eq(schema.users.id, row.recipientUserId));
      }
      sent++;
    } catch (e) {
      const failed = claimed.attempts >= 3;
      await db
        .update(schema.waOutbox)
        .set({ status: failed ? "failed" : "queued", lastError: String(e).slice(0, 500), notBefore: new Date(Date.now() + 2 ** claimed.attempts * 60_000) })
        .where(eq(schema.waOutbox.id, row.id));
      log("[WA gagal]", row.id, String(e));
    }
    await new Promise((r) => setTimeout(r, wa.rateSeconds * 1000));
  }
  return sent;
}

// ---------------------------------------------------------------------------
// Webhook keluar (HMAC-SHA256, retry 3x)
// ---------------------------------------------------------------------------

export async function processWebhooks(limit = 20) {
  const rows = await db
    .select({ d: schema.webhookDeliveries, url: schema.webhooks.url, secretEnc: schema.webhooks.secretEnc })
    .from(schema.webhookDeliveries)
    .innerJoin(schema.webhooks, eq(schema.webhooks.id, schema.webhookDeliveries.webhookId))
    .where(and(eq(schema.webhookDeliveries.status, "queued"), lt(schema.webhookDeliveries.attempts, 3)))
    .orderBy(asc(schema.webhookDeliveries.id))
    .limit(limit);
  for (const { d, url, secretEnc } of rows) {
    if (d.attempts > 0 && d.sentAt === null && Date.now() - d.createdAt.getTime() < 2 ** d.attempts * 60_000) continue;
    const body = JSON.stringify(d.payload);
    let code: number | null = null;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", "x-pms-event": d.event, "x-pms-delivery": String(d.id), "x-pms-signature": signPayload(decryptSecret(secretEnc), body) },
        body,
        signal: AbortSignal.timeout(10_000),
      });
      code = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await db.update(schema.webhookDeliveries).set({ status: "sent", attempts: d.attempts + 1, responseCode: code, sentAt: new Date(), lastError: null }).where(eq(schema.webhookDeliveries.id, d.id));
    } catch (e) {
      const attempts = d.attempts + 1;
      await db.update(schema.webhookDeliveries).set({ status: attempts >= 3 ? "failed" : "queued", attempts, responseCode: code, lastError: String(e).slice(0, 300) }).where(eq(schema.webhookDeliveries.id, d.id));
    }
  }
}

// ---------------------------------------------------------------------------
// SLA: reminder, eskalasi, tindakan otomatis (PRD §7.5)
// ---------------------------------------------------------------------------

async function slaNotify(ticketId: number, kind: keyof typeof SLA_LABEL, keterangan: string, to: Recipient[]) {
  const [t] = await db.select({ number: schema.tickets.number, title: schema.tickets.title }).from(schema.tickets).where(eq(schema.tickets.id, ticketId));
  if (!t || to.length === 0) return;
  await db.transaction((tx) => notify(tx, "sla_warning", { to, vars: { jenis_sla: SLA_LABEL[kind], no_tiket: t.number, judul: t.title, keterangan }, link: links.ticket(t.number) }));
}

async function markReminder(timerId: number, key: string) {
  await db.update(schema.slaTimers).set({ remindersSent: sql`array_append(${schema.slaTimers.remindersSent}, ${key})` }).where(eq(schema.slaTimers.id, timerId));
}

export async function slaTick(now = new Date()) {
  const sla = await getSetting("sla");
  const cal = await loadCalendar();
  const dayMin = dayMinutes(cal);
  const timers = await db
    .select({ timer: schema.slaTimers, ticket: schema.tickets })
    .from(schema.slaTimers)
    .innerJoin(schema.tickets, eq(schema.tickets.id, schema.slaTimers.ticketId))
    .where(and(isNull(schema.slaTimers.completedAt), isNull(schema.slaTimers.pausedAt), isNull(schema.tickets.deletedAt)));

  for (const { timer, ticket } of timers) {
    const sent = new Set(timer.remindersSent);
    const elapsed = workMinutesBetween(timer.startedAt, now, cal);
    const remaining = workMinutesBetween(now, timer.dueAt, cal);
    const due = now >= timer.dueAt;
    const once = async (key: string, fn: () => Promise<void>) => {
      if (sent.has(key)) return;
      await markReminder(timer.id, key);
      await fn();
    };

    switch (timer.kind) {
      case "response":
        if (elapsed >= sla.responseReminderMinutes) await once("reminder", async () => slaNotify(ticket.id, "response", `tersisa ${fmtMinutes(remaining)}`, await teamByLevel(db, "L1")));
        if (due) await once("breach", async () => slaNotify(ticket.id, "response", "terlewati", await teamByLevel(db, "L2")));
        break;
      case "classify":
        if (due) await once("breach", async () => slaNotify(ticket.id, "classify", "terlewati", await teamByLevel(db, "L2")));
        break;
      case "fix":
        if (due) {
          await once("breach", async () => {
            const card = await db.select({ id: schema.cards.id }).from(schema.cards).where(eq(schema.cards.ticketId, ticket.id));
            const assignees = card[0] ? await db.select({ userId: schema.cardAssignees.userId }).from(schema.cardAssignees).where(eq(schema.cardAssignees.cardId, card[0].id)) : [];
            // Bug Kritis lewat → eskalasi L3 + SPV update PIC; Tinggi/Normal → SPV update PIC (PRD §7.5).
            const l3 = ticket.priority === "CRITICAL" ? await teamByLevel(db, "L3") : [];
            await slaNotify(ticket.id, "fix", "terlewati – SPV wajib update PIC", [...assignees, ...l3, ...(await teamByLevel(db, "L2"))]);
          });
        }
        break;
      case "mou_draft":
        if (remaining <= dayMin && !due) await once("h-1", async () => slaNotify(ticket.id, "mou_draft", "jatuh tempo besok (H-1)", [...(await teamByLevel(db, "L2")), ...(await teamByLevel(db, "L3"))]));
        if (due) await once("breach", async () => slaNotify(ticket.id, "mou_draft", "terlewati", await teamByLevel(db, "L4")));
        break;
      case "mou_sign": {
        const [mi] = await db
          .select({ mou: schema.mous })
          .from(schema.mouItems)
          .innerJoin(schema.mous, eq(schema.mous.id, schema.mouItems.mouId))
          .where(and(eq(schema.mouItems.ticketId, ticket.id), isNull(schema.mouItems.removedAt)));
        if (!mi) break;
        if (due) {
          await db.transaction((tx) => expireMou(tx, mi.mou.id));
          log("[SLA] MoU kedaluwarsa", mi.mou.number);
          break;
        }
        for (const day of sla.mouSignReminders) {
          if (elapsed >= day * dayMin) {
            await once(`h+${day}:${mi.mou.id}`, async () => {
              // Satu reminder per MoU (bukan per tiket) - tandai juga timer tiket lain di MoU yang sama.
              const others = await db
                .select({ id: schema.slaTimers.id, sent: schema.slaTimers.remindersSent })
                .from(schema.slaTimers)
                .innerJoin(schema.mouItems, eq(schema.mouItems.ticketId, schema.slaTimers.ticketId))
                .where(and(eq(schema.mouItems.mouId, mi.mou.id), eq(schema.slaTimers.kind, "mou_sign"), isNull(schema.slaTimers.completedAt)));
              if (others.some((o) => o.id !== timer.id && o.sent.includes(`h+${day}:${mi.mou.id}`))) return;
              const reporters = await db.select({ userId: schema.tickets.reporterId }).from(schema.mouItems).innerJoin(schema.tickets, eq(schema.tickets.id, schema.mouItems.ticketId)).where(and(eq(schema.mouItems.mouId, mi.mou.id), isNull(schema.mouItems.removedAt)));
              const to: Recipient[] = mi.mou.signerRole === "approver" ? await orgApprovers(db, mi.mou.orgId) : reporters.flatMap((r) => (r.userId ? [{ userId: r.userId }] : []));
              await db.transaction((tx) => notify(tx, "mou_sign_reminder", { to, vars: { no_mou: mi.mou.number, total_md: Number(mi.mou.totalMandays), batas: fmtLongDate(mi.mou.signDueAt) }, link: links.mou(mi.mou.number) }));
            });
          }
        }
        break;
      }
      case "uat":
        if (due) {
          await db.transaction((tx) => autoAcceptUat(tx, ticket.id, SYSTEM_ACTOR));
          log("[SLA] UAT otomatis OK", ticket.number);
          break;
        }
        for (const day of sla.uatReminders) {
          if (elapsed >= day * dayMin && ticket.reporterId) {
            await once(`h+${day}`, () => db.transaction((tx) => notify(tx, "uat_reminder", { to: [{ userId: ticket.reporterId! }], vars: { no_tiket: ticket.number, judul: ticket.title, batas: fmtLongDate(timer.dueAt) }, link: links.ticket(ticket.number) })));
          }
        }
        break;
      case "confirm":
        if (due) {
          await db.transaction((tx) => autoCloseUnconfirmed(tx, ticket.id, SYSTEM_ACTOR));
          log("[SLA] Tutup otomatis (tanpa konfirmasi)", ticket.number);
        }
        break;
    }
    if (due && !timer.breachedAt && ["response", "classify", "fix", "mou_draft"].includes(timer.kind)) {
      await db.update(schema.slaTimers).set({ breachedAt: now }).where(eq(schema.slaTimers.id, timer.id));
    }
  }
}

// ---------------------------------------------------------------------------
// Harian
// ---------------------------------------------------------------------------

/** Due date kartu H-1 / lewat → assignee + L2 (PRD §10.2 no. 13). */
export async function cardDueReminders(today = new Date()) {
  const ymd = (d: Date) => new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
  const tomorrow = ymd(new Date(today.getTime() + 86_400_000));
  const cards = await db
    .select({ id: schema.cards.id, title: schema.cards.title, dueDate: schema.cards.dueDate })
    .from(schema.cards)
    .innerJoin(schema.boardColumns, eq(schema.boardColumns.id, schema.cards.columnId))
    .where(and(sql`${schema.boardColumns.systemKey} is distinct from 'done'`, lte(schema.cards.dueDate, tomorrow)));
  for (const c of cards) {
    const assignees = await db.select({ userId: schema.cardAssignees.userId }).from(schema.cardAssignees).where(eq(schema.cardAssignees.cardId, c.id));
    const overdue = c.dueDate! < ymd(today);
    await db.transaction(async (tx) =>
      notify(tx, "card_due", { to: [...assignees, ...(overdue ? await teamByLevel(tx, "L2") : [])], vars: { judul_kartu: c.title, keterangan: overdue ? "sudah lewat tenggat" : "jatuh tempo besok", due: fmtLongDate(c.dueDate) }, link: links.card(c.id) }),
    );
  }
}

/** Ringkasan harian tugas 08.00 WIB ke setiap anggota tim (PRD §10.2 no. 19). */
export async function dailyDigest() {
  const team = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .innerJoin(schema.organizations, eq(schema.organizations.id, schema.users.orgId))
    .where(and(eq(schema.organizations.type, "vendor"), eq(schema.users.isActive, true), sql`${schema.users.level} is not null`));
  for (const u of team) {
    const v = await loadViewer(u.id);
    if (!v) continue;
    const tasks = await myTasks(v);
    if (tasks.length === 0) continue;
    const daftar = tasks.slice(0, 10).map((t) => `• ${t.action}: ${t.subtitle} – ${t.title}`).join("\n") + (tasks.length > 10 ? `\n…dan ${tasks.length - 10} lainnya` : "");
    await db.transaction((tx) => notify(tx, "daily_digest", { to: [{ userId: u.id }], vars: { daftar }, link: links.tasks() }));
  }
}

export async function creditRollover() {
  const orgs = await db.select({ id: schema.organizations.id }).from(schema.organizations).where(eq(schema.organizations.type, "customer"));
  for (const o of orgs) {
    await db.transaction(async (tx) => {
      if (await rolloverIfDue(tx, o.id)) log("[Kredit] periode baru", o.id);
      await processWaitingCredit(tx, o.id);
    });
  }
}

/** Retensi: audit log 2 tahun (PRD §11.8), notifikasi dibaca 90 hari, outbox terkirim 30 hari. */
export async function housekeeping() {
  await purgeExpiredDrafts();
  await db.delete(schema.auditLogs).where(lt(schema.auditLogs.createdAt, new Date(Date.now() - 730 * 86_400_000)));
  await db.delete(schema.notifications).where(and(lt(schema.notifications.createdAt, new Date(Date.now() - 90 * 86_400_000)), sql`${schema.notifications.readAt} is not null`));
  await db.delete(schema.waOutbox).where(and(inArray(schema.waOutbox.status, ["sent"]), lt(schema.waOutbox.createdAt, new Date(Date.now() - 30 * 86_400_000))));
  await db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, new Date()));
}
