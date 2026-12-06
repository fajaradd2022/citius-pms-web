/**
 * Tes penerimaan PRD §16 (bagian yang bisa diverifikasi di backend) - pelengkap tests/flows.test.ts.
 * Memakai database terpisah `<db>_acceptance_test` agar bisa berjalan paralel dengan flows.test.ts
 * (node --test menjalankan tiap file di proses sendiri secara bersamaan). Jalankan: `npm test`.
 *
 * Route Handler (`/api/import`, `/api/export`, `/api/releases/[id]/pdf`, `/api/v1/*`) dipanggil langsung;
 * sesi login diganti `setTestViewer()` (tests/support). WhatsApp diuji sampai antrean `wa_outbox`
 * + worker mode dry-run (WAHA_URL kosong) - pengiriman ke WAHA sungguhan tidak diuji di sini.
 */
import "./support/acceptance-env"; // HARUS pertama: arahkan DATABASE_URL ke database tes
import "./support/register-stubs";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { createServer, type IncomingHttpHeaders } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import ExcelJS from "exceljs";
import { and, desc, eq, gt, inArray, isNull } from "drizzle-orm";
import postgres from "postgres";
import { setTestViewer } from "./support/dal";

const baseUrl = process.env.PMS_BASE_DATABASE_URL!;
const testUrl = process.env.DATABASE_URL!; // diatur ./support/acceptance-env
const GROUP = "120363000000000001@g.us";

let m: Awaited<ReturnType<typeof load>>;
async function load() {
  const [dbm, access, notify, settings, jobs, tickets, query, mou, release, board, credit, cr, admin, imp, integrations, wc, routes] = await Promise.all([
    import("@/server/db"),
    import("@/server/access"),
    import("@/server/notify"),
    import("@/server/settings"),
    import("@/server/jobs"),
    import("@/server/services/tickets"),
    import("@/server/services/ticket-query"),
    import("@/server/services/mou"),
    import("@/server/services/release"),
    import("@/server/services/board"),
    import("@/server/services/credit"),
    import("@/server/services/cr"),
    import("@/server/services/admin"),
    import("@/server/services/import"),
    import("@/server/services/integrations"),
    import("@/server/work-calendar"),
    Promise.all([
      import("@/app/api/import/route"),
      import("@/app/api/export/[table]/route"),
      import("@/app/api/releases/[id]/pdf/route"),
      import("@/app/api/v1/tickets/route"),
    ]),
  ]);
  const [importRoute, exportRoute, releasePdfRoute, v1Tickets] = routes;
  return { ...dbm, ...access, ...notify, ...settings, jobs, tickets, query, mou, release, board, credit, cr, admin, imp, integrations, wc, importRoute, exportRoute, releasePdfRoute, v1Tickets };
}

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

async function viewer(username: string) {
  const [u] = await m.db.select({ id: m.schema.users.id }).from(m.schema.users).where(eq(m.schema.users.username, username));
  return (await m.loadViewer(u.id))!;
}
async function ticket(number: string) {
  const [t] = await m.db.select().from(m.schema.tickets).where(eq(m.schema.tickets.number, number));
  return t;
}
async function lastOutboxId() {
  const [r] = await m.db.select({ id: m.schema.waOutbox.id }).from(m.schema.waOutbox).orderBy(desc(m.schema.waOutbox.id)).limit(1);
  return r?.id ?? 0;
}
async function outboxAfter(id: number) {
  return m.db.select().from(m.schema.waOutbox).where(gt(m.schema.waOutbox.id, id)).orderBy(m.schema.waOutbox.id);
}
async function cardOf(ticketId: number) {
  const [c] = await m.db
    .select({ id: m.schema.cards.id, column: m.schema.boardColumns.systemKey, terminated: m.schema.cards.terminated })
    .from(m.schema.cards)
    .innerJoin(m.schema.boardColumns, eq(m.schema.boardColumns.id, m.schema.cards.columnId))
    .where(eq(m.schema.cards.ticketId, ticketId));
  return c;
}
/** Simulasi waktu: timer aktif dianggap sudah berjalan `daysAgo` hari & jatuh tempo `dueInMinutes` dari sekarang. */
async function ageTimer(ticketId: number, kind: "response" | "classify" | "fix" | "mou_sign" | "uat", daysAgo: number, dueInMinutes: number) {
  const r = await m.db
    .update(m.schema.slaTimers)
    .set({ startedAt: new Date(Date.now() - daysAgo * 86_400_000), dueAt: new Date(Date.now() + dueInMinutes * 60_000) })
    .where(and(eq(m.schema.slaTimers.ticketId, ticketId), eq(m.schema.slaTimers.kind, kind), isNull(m.schema.slaTimers.completedAt)))
    .returning();
  assert.equal(r.length, 1, `timer ${kind} aktif untuk tiket #${ticketId}`);
}
/** Penerima notifikasi in-app (sekaligus WA japri) suatu event untuk sebuah tiket. */
async function recipients(event: string, link: string) {
  const rows = await m.db
    .select({ username: m.schema.users.username })
    .from(m.schema.notifications)
    .innerJoin(m.schema.users, eq(m.schema.users.id, m.schema.notifications.userId))
    .where(and(eq(m.schema.notifications.event, event), eq(m.schema.notifications.link, link)));
  return [...new Set(rows.map((r) => r.username))].sort();
}
/** Tiket baru sampai tahap ANALYSIS (L1 respon + eskalasi). */
async function newTicketInAnalysis(by: string, input: { moduleId: number; type: "BUG" | "CR"; description: string; expectedResult: string }, priority: "CRITICAL" | "HIGH" | "NORMAL" = "NORMAL") {
  const t = await m.tickets.createTicket(await viewer(by), input);
  const reza = await viewer("reza");
  await m.tickets.respond(reza, t.id, { priority });
  await m.tickets.escalate(reza, t.id, "Perlu analisis SPV");
  return t;
}
async function readXlsx(res: Response) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await res.arrayBuffer());
  const ws = wb.worksheets[0];
  const rows: string[][] = [];
  ws.eachRow({ includeEmpty: true }, (row) => rows.push((row.values as unknown[]).slice(1).map((x) => (x == null ? "" : String(x)))));
  return rows;
}
async function xlsxFile(headers: string[], rows: string[][]) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Tiket");
  ws.addRow(headers);
  rows.forEach((r) => ws.addRow(r));
  return Buffer.from(await wb.xlsx.writeBuffer());
}
const ctxParams = <T extends object>(p: T) => ({ params: Promise.resolve(p) });

let modId: Record<string, number> = {};
let dsspOrgId = 0;

before(async () => {
  const dbName = new URL(testUrl).pathname.slice(1);
  const admin = postgres(baseUrl, { max: 1 });
  const exists = await admin`select 1 from pg_database where datname = ${dbName}`;
  if (exists.length === 0) await admin.unsafe(`create database "${dbName}"`);
  await admin.end();
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const { migrate } = await import("drizzle-orm/postgres-js/migrator");
  const c = postgres(testUrl, { max: 1, onnotice: () => {} });
  await migrate(drizzle(c), { migrationsFolder: "./drizzle" });
  await c.end();
  // Pengaman: seed() menghapus seluruh data - pastikan koneksi aplikasi memang ke database tes.
  const { db } = await import("@/server/db");
  const { sql } = await import("drizzle-orm");
  const [{ name }] = (await db.execute(sql`select current_database() as name`)) as unknown as { name: string }[];
  if (!name.endsWith("_test")) throw new Error(`Tes menolak berjalan di database "${name}" (harus *_test).`);
  const { seed } = await import("@/server/db/seed");
  await seed();
  m = await load();
  modId =Object.fromEntries((await m.db.select().from(m.schema.modules)).map((x) => [x.name, x.id]));
  dsspOrgId = (await viewer("budi.s")).orgId;
  // Pengaturan → WhatsApp: ID grup WA Support (PRD §11.7); laju kirim dipercepat untuk tes worker.
  const sa = await viewer("admin");
  const wa = await m.getSetting("whatsapp");
  await m.updateSetting("whatsapp", { ...wa, groupChatId: GROUP, rateSeconds: 0.01 }, m.actorOf(sa));
});

after(async () => {
  setTimeout(() => process.exit(0), 100).unref();
});

// ---------------------------------------------------------------------------
// Tiketing
// ---------------------------------------------------------------------------

describe("Tiketing → WA grup (PRD §10.2 no. 1, §16)", () => {
  test("tiket baru → 1 pesan grup WA (chatId dari Pengaturan) berisi link detail tiket, dikirim worker tanpa jeda", async () => {
    const from = await lastOutboxId();
    const t = await m.tickets.createTicket(await viewer("rina.o"), { moduleId: modId.Canteen, type: "BUG", description: "Menu hari ini tidak muncul di aplikasi kantin", expectedResult: "Menu harian tampil" });
    const rows = await outboxAfter(from);
    const group = rows.filter((r) => r.event === "ticket_created");
    assert.equal(group.length, 1);
    assert.equal(group[0].chatId, GROUP);
    assert.equal(group[0].recipientUserId, null);
    const link = m.appUrl(`/t/${t.number.replace("/", "-")}`);
    assert.ok(group[0].message.includes(link), `pesan berisi ${link}`);
    assert.ok(group[0].message.includes(t.number));
    assert.ok(group[0].notBefore.getTime() <= Date.now(), "tidak ditunda (≤ 1 menit; worker membaca outbox tiap 5 detik)");
    // Worker (dry-run) langsung memproses antrean.
    await m.jobs.processOutbox();
    const [sent] = await m.db.select().from(m.schema.waOutbox).where(eq(m.schema.waOutbox.id, group[0].id));
    assert.equal(sent.status, "sent");
    // Halaman tujuan link ada: /t/[slug].
    assert.ok(statSync(path.join(process.cwd(), "src/app/(links)/t/[slug]/page.tsx")).isFile());
  });
});

describe("L2 tetapkan Bug → Kanban To Do (PRD §7.4, §16)", () => {
  test("kartu otomatis di kolom To Do; status customer = Under Development; WA japri pelapor", async () => {
    const t = await newTicketInAnalysis("budi.s", { moduleId: modId.Training, type: "BUG", description: "Upload materi training gagal terus", expectedResult: "Materi bisa diupload" });
    const from = await lastOutboxId();
    await m.tickets.decide(await viewer("sari"), t.id, { classification: "BUG" });
    const card = await cardOf(t.id);
    assert.ok(card, "kartu dibuat");
    assert.equal(card.column, "todo");
    // Assignee kartu hanya developer (L3) - L1 yang memberi respon awal tidak ikut ter-assign (PRD §9.3).
    const assignees = await m.db
      .select({ level: m.schema.users.level })
      .from(m.schema.cardAssignees)
      .innerJoin(m.schema.users, eq(m.schema.users.id, m.schema.cardAssignees.userId))
      .where(eq(m.schema.cardAssignees.cardId, card.id));
    assert.ok(assignees.every((a) => a.level === "L3"), `assignee kartu non-developer: ${JSON.stringify(assignees)}`);
    const detail = await m.query.getTicketDetail(await viewer("budi.s"), t.number);
    assert.equal(detail.customerStatus, "Under Development");
    const budi = await viewer("budi.s");
    assert.ok((await outboxAfter(from)).some((r) => r.event === "ticket_in_dev" && r.recipientUserId === budi.id));
  });
});

describe("Kanban: assign kartu → WA japri developer (PRD §10.2 no. 12, §16)", () => {
  test("developer yang di-assign menerima WA berisi link kartu", async () => {
    const t = await newTicketInAnalysis("budi.s", { moduleId: modId.ATK, type: "BUG", description: "Stok ATK minus setelah retur", expectedResult: "Stok tidak minus" });
    await m.tickets.decide(await viewer("sari"), t.id, { classification: "BUG" });
    const card = await cardOf(t.id);
    const fajar = await viewer("fajar");
    const from = await lastOutboxId();
    await m.board.setAssignees(await viewer("sari"), card.id, [fajar.id]);
    const rows = (await outboxAfter(from)).filter((r) => r.event === "card_assigned");
    assert.equal(rows.length, 1);
    assert.equal(rows[0].recipientUserId, fajar.id);
    assert.equal(rows[0].chatId, m.waChatId(fajar.waNumber!));
    assert.ok(rows[0].message.includes(m.appUrl(m.links.card(card.id))), "berisi link kartu");
  });
});

// ---------------------------------------------------------------------------
// SLA & tindakan otomatis (job worker)
// ---------------------------------------------------------------------------

describe("SLA & tindakan otomatis (PRD §7.5, §10.2 no. 9/16/18, §16)", () => {
  test("MoU tidak dijawab: reminder H+3/H+4 1x per MoU ke Approver; lewat batas → semua tiket tertutup otomatis + alasan", async () => {
    const [mou7] = await m.db.select().from(m.schema.mous).where(eq(m.schema.mous.number, "MOU-2612-0007"));
    assert.equal(mou7.status, "waiting_sign");
    assert.equal(mou7.signerRole, "approver");
    const items = await m.db.select({ ticketId: m.schema.mouItems.ticketId }).from(m.schema.mouItems).where(and(eq(m.schema.mouItems.mouId, mou7.id), isNull(m.schema.mouItems.removedAt)));
    assert.equal(items.length, 3);

    const from = await lastOutboxId();
    for (const i of items) await ageTimer(i.ticketId, "mou_sign", 14, 60);
    await m.jobs.slaTick();
    const reminders = (await outboxAfter(from)).filter((r) => r.event === "mou_sign_reminder");
    const [budi, andi] = [await viewer("budi.s"), await viewer("andi.w")];
    assert.deepEqual([...new Set(reminders.map((r) => r.recipientUserId))].sort(), [budi.id, andi.id].sort(), "japri ke Approver");
    assert.equal(reminders.length, 4, "H+3 & H+4 × 2 Approver - bukan per tiket");
    assert.ok(reminders.every((r) => r.message.includes("MOU-2612-0007") && r.message.includes(m.appUrl(m.links.mou("MOU-2612-0007")))));

    for (const i of items) await ageTimer(i.ticketId, "mou_sign", 14, -1);
    await m.jobs.slaTick();
    const [after] = await m.db.select().from(m.schema.mous).where(eq(m.schema.mous.id, mou7.id));
    assert.equal(after.status, "expired");
    const sla = await m.getSetting("sla");
    for (const i of items) {
      const [t] = await m.db.select().from(m.schema.tickets).where(eq(m.schema.tickets.id, i.ticketId));
      assert.equal(t.status, "CLOSED");
      assert.equal(t.closeReason, `MoU MOU-2612-0007 tidak ditandatangani dalam ${sla.mouSignDays} hari kerja`);
    }
    // MoU kedaluwarsa tidak menyentuh saldo (tidak pernah dialokasikan).
    const bal = await m.db.transaction((tx) => m.credit.getBalance(tx, dsspOrgId));
    assert.equal(bal.available, bal.total - bal.used);
  });

  test("UAT tidak dijawab: reminder H+3 ke pelapor; lewat batas → otomatis OK (Menunggu Rilis), kartu ke Done", async () => {
    const t25 = await ticket("C-2612/0025");
    assert.equal(t25.status, "UAT");
    const from = await lastOutboxId();
    await ageTimer(t25.id, "uat", 14, 60);
    await m.jobs.slaTick();
    const budi = await viewer("budi.s");
    assert.ok((await outboxAfter(from)).some((r) => r.event === "uat_reminder" && r.recipientUserId === budi.id));
    assert.equal((await ticket("C-2612/0025")).status, "UAT");

    await ageTimer(t25.id, "uat", 14, -1);
    await m.jobs.slaTick();
    const t = await ticket("C-2612/0025");
    assert.equal(t.status, "READY_RELEASE");
    assert.equal((await cardOf(t.id)).column, "done");
    const detail = await m.query.getTicketDetail(budi, t.number);
    assert.equal(detail.customerStatus, "Menunggu Rilis");
    assert.ok(detail.messages.some((x) => /otomatis dianggap sesuai/.test(x.body)));
  });

  test("Respon awal: 45 mnt → WA L1; lewat → WA L2 (level berikutnya); Klasifikasi lewat → WA L2", async () => {
    const t = await m.tickets.createTicket(await viewer("dewi.l"), { moduleId: modId.Canteen, type: "QUESTION", description: "Bagaimana cara pesan makan siang untuk tamu?", expectedResult: "" });
    const link = m.links.ticket(t.number);
    await ageTimer(t.id, "response", 14, 60);
    await m.jobs.slaTick();
    assert.deepEqual(await recipients("sla_warning", link), ["maya", "reza"], "reminder ke L1");

    await ageTimer(t.id, "response", 14, -1);
    await m.jobs.slaTick();
    assert.deepEqual(await recipients("sla_warning", link), ["maya", "reza", "sari"], "lewat → L2");
    const [timer] = await m.db.select().from(m.schema.slaTimers).where(and(eq(m.schema.slaTimers.ticketId, t.id), eq(m.schema.slaTimers.kind, "response")));
    assert.ok(timer.breachedAt, "breach tercatat");

    const before = (await m.db.select().from(m.schema.notifications).where(eq(m.schema.notifications.link, link))).length;
    await ageTimer(t.id, "classify", 14, -1);
    await m.jobs.slaTick();
    const added = (await m.db.select({ userId: m.schema.notifications.userId, body: m.schema.notifications.body }).from(m.schema.notifications).where(eq(m.schema.notifications.link, link))).slice(before);
    const sari = await viewer("sari");
    assert.deepEqual(added.map((n) => n.userId), [sari.id], "klasifikasi lewat → L2");
  });

  test("Bug Kritis lewat target perbaikan → eskalasi L3 + SPV (L2)", async () => {
    const t = await newTicketInAnalysis("andi.w", { moduleId: modId.Medical, type: "BUG", description: "Klaim medical tidak bisa disubmit sama sekali", expectedResult: "Klaim bisa disubmit" }, "CRITICAL");
    await m.tickets.decide(await viewer("sari"), t.id, { classification: "BUG" });
    await ageTimer(t.id, "fix", 14, -1);
    await m.jobs.slaTick();
    const to = await recipients("sla_warning", m.links.ticket(t.number));
    for (const u of ["dimas", "fajar", "sari"]) assert.ok(to.includes(u), `${u} (L3/L2) menerima eskalasi: ${to}`);
  });
});

// ---------------------------------------------------------------------------
// Release
// ---------------------------------------------------------------------------

describe("Publish Release (PRD §11.3, §11.4, §16)", () => {
  let releaseId = 0;

  test("semua tiket Selesai, kredit CR terpotong (CONSUME), WA grup + japri pelapor; Bug tidak memotong kredit", async () => {
    const sari = await viewer("sari");
    // CR C-2612/0006 (MOU-2612-0002, 2 md): Siap UAT → WA pelapor → UAT Sesuai.
    const t6 = await ticket("C-2612/0006");
    const card6 = await cardOf(t6.id);
    const uatCol = (await m.board.getBoard(sari)).columns.find((c) => c.systemKey === "uat")!;
    const fromUat = await lastOutboxId();
    await m.board.moveCard(sari, { cardId: card6.id, toColumnId: uatCol.id, uatNote: "Validasi 56 jam aktif. Cek: ajukan lembur > 56 jam." });
    const rina = await viewer("rina.o");
    assert.ok((await outboxAfter(fromUat)).some((r) => r.event === "ticket_uat" && r.recipientUserId === rina.id && r.message.includes("Validasi 56 jam")), "Siap UAT → WA japri pelapor berisi catatan UAT");
    await m.tickets.uatAccept(rina, t6.id);

    const [t9, t25] = [await ticket("C-2612/0009"), await ticket("C-2612/0025")];
    const ids = [t6.id, t9.id, t25.id];
    const balBefore = await m.db.transaction((tx) => m.credit.getBalance(tx, dsspOrgId));
    const rel = await m.release.createRelease(sari, { version: "v2.0", summary: "CR Overtime + 2 bug", ticketIds: ids });
    releaseId = rel.id;
    const from = await lastOutboxId();
    const r = await m.release.publishRelease(sari, rel.id, { deployedConfirmed: true });
    assert.equal(r.consumed, 2, "hanya CR yang memotong kredit");

    for (const id of ids) {
      const [t] = await m.db.select().from(m.schema.tickets).where(eq(m.schema.tickets.id, id));
      assert.equal(t.status, "CLOSED");
    }
    const [item6] = await m.db.select().from(m.schema.mouItems).where(and(eq(m.schema.mouItems.ticketId, t6.id), isNull(m.schema.mouItems.removedAt)));
    const consume = await m.db.select().from(m.schema.creditLedger).where(and(eq(m.schema.creditLedger.kind, "consume"), eq(m.schema.creditLedger.releaseId, rel.id)));
    assert.equal(consume.length, 1);
    assert.equal(consume[0].mouItemId, item6.id);
    assert.equal(Number(consume[0].mandays), -2);

    const balAfter = await m.db.transaction((tx) => m.credit.getBalance(tx, dsspOrgId));
    assert.equal(balAfter.total, balBefore.total);
    assert.equal(balAfter.used, balBefore.used + 2, "Terpakai +2");
    assert.equal(balAfter.available, balBefore.available - 2, "Tersedia −2");
    assert.equal(balAfter.allocated, balBefore.allocated - 2, "alokasi MoU selesai setelah dipotong");

    const rows = (await outboxAfter(from)).filter((x) => x.event === "release_published");
    const group = rows.filter((x) => x.chatId === GROUP);
    assert.equal(group.length, 1, "1 pesan grup");
    assert.match(group[0].message, /v2\.0/);
    assert.ok(group[0].message.includes(m.appUrl(m.links.release("v2.0"))));
    const reporters = [t6.reporterId, t9.reporterId, t25.reporterId];
    assert.deepEqual(rows.filter((x) => x.recipientUserId).map((x) => x.recipientUserId).sort(), [...new Set(reporters)].sort(), "japri tiap pelapor");
    const [pub] = await m.db.select().from(m.schema.releases).where(eq(m.schema.releases.id, rel.id));
    assert.equal(pub.status, "published");
    assert.equal(pub.pdfUrl, `/api/releases/${rel.id}/pdf`);
  });

  test("PDF Release Doc terbit (route /api/releases/[id]/pdf) untuk tim & customer", async () => {
    for (const u of ["sari", "budi.s"]) {
      setTestViewer(await viewer(u));
      const res = await m.releasePdfRoute.GET(new Request(`http://test/api/releases/${releaseId}/pdf`), ctxParams({ id: String(releaseId) }));
      assert.equal(res.status, 200, u);
      assert.equal(res.headers.get("content-type"), "application/pdf");
      const bytes = Buffer.from(await res.arrayBuffer());
      assert.equal(bytes.subarray(0, 4).toString(), "%PDF");
      assert.ok(bytes.length > 1000);
    }
    setTestViewer(null);
  });

  test("Export Kredit: kartu Total · Terpakai · Tersedia; baris ALOKASI tampil '—' (tidak mengubah saldo)", async () => {
    setTestViewer(await viewer("sari"));
    const res = await m.exportRoute.GET(new Request("http://test/api/export/ledger?format=xlsx"), ctxParams({ table: "ledger" }));
    assert.equal(res.status, 200);
    const rows = await readXlsx(res);
    const bal = await m.db.transaction((tx) => m.credit.getBalance(tx, dsspOrgId));
    assert.equal(rows[1][0], `Total ${bal.total} · Terpakai ${bal.used} · Tersedia ${bal.available} md`);
    assert.equal(bal.available, bal.total - bal.used);
    const header = rows[3];
    const kind = header.indexOf("Jenis");
    const md = header.indexOf("Mandays");
    const alloc = rows.slice(4).filter((r) => /alokasi/i.test(r[kind]));
    assert.ok(alloc.length > 0);
    assert.ok(alloc.every((r) => r[md] === "—"));
    setTestViewer(null);
  });
});

// ---------------------------------------------------------------------------
// Import tiket massal
// ---------------------------------------------------------------------------

describe("Import Tiket (PRD §7.8, §16)", () => {
  const TEAM_HEADERS = ["No. Tiket Lama", "Tgl Lapor", "Jam Lapor", "Pelapor *", "Modul *", "Judul Tiket *", "Deskripsi Masalah *", "Hasil yang Diharapkan", "Klasifikasi", "Status Tiket", "Prioritas"];
  const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  let batchA = 0;
  let batchB = 0;
  const importedA: string[] = [];

  async function upload(fileName: string, body: Buffer | string) {
    const fd = new FormData();
    fd.append("file", new File([typeof body === "string" ? body : new Uint8Array(body)], fileName, { type: fileName.endsWith(".xlsx") ? XLSX : "text/csv" }));
    return m.importRoute.POST(new Request("http://test/api/import", { method: "POST", body: fd }));
  }
  const postJson = (body: unknown) => m.importRoute.POST(new Request("http://test/api/import", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));

  test("hanya .xlsx diterima; template bisa diunduh", async () => {
    setTestViewer(await viewer("reza"));
    const csv = await upload("tiket.csv", "Pelapor,Modul\nbudi.s,SLP\n");
    assert.equal(csv.status, 400);
    assert.match(((await csv.json()) as { error: string }).error, /\.xlsx/);
    const fake = await upload("tiket.xlsx", "bukan file excel");
    assert.equal(fake.status, 400);
    assert.match(((await fake.json()) as { error: string }).error, /Excel/);
    const tpl = await m.importRoute.GET();
    assert.equal(tpl.status, 200);
    const header = (await readXlsx(tpl))[0];
    for (const h of ["Pelapor *", "Modul *", "Judul Tiket *", "No. Tiket Lama", "Tgl Lapor"]) assert.ok(header.includes(h), h);
  });

  test("baris error tidak menghalangi baris valid; baris gagal bisa diunduh + alasan; nomor baru urut Tgl Lapor; tanpa WA per tiket", async () => {
    const reza = await viewer("reza");
    setTestViewer(reza);
    const file = await xlsxFile(TEAM_HEADERS, [
      ["OLD-100", "15-11-2026", "10:00", "budi.s", "SLP", "Import: saldo SLP minus", "Saldo SLP minus setelah cuti bersama", "Saldo tidak minus", "Bug", "Under Development", "Tinggi"],
      ["OLD-101", "01-11-2026", "09:00", "rina.o", "Overtime", "Import: rekap lembur", "Rekap lembur belum per departemen", "Rekap per departemen", "", "", ""],
      ["OLD-103", "02-11-2026", "09:00", "budi.s", "Modul Fiktif", "Import: modul salah", "Modul tidak ada", "-", "", "", ""],
      ["OLD-100", "03-11-2026", "09:00", "budi.s", "SLP", "Import: duplikat", "Nomor lama dobel", "-", "", "", ""],
      ["OLD-102", "20-11-2026", "14:00", "pihak.luar@contoh.com", "Medical", "Import: tanya klaim", "Cara klaim kacamata?", "", "Pertanyaan", "Selesai", ""],
    ]);
    const preview = await upload("tiket-lama.xlsx", file);
    assert.equal(preview.status, 200);
    const p = (await preview.json()) as { rows: { values: Record<string, string>; state: string; errors: Record<string, string> }[] };
    assert.deepEqual(p.rows.map((r) => r.state), ["valid", "valid", "error", "error", "warning"]);

    const from = await lastOutboxId();
    const notifBefore = (await m.db.select().from(m.schema.notifications).where(and(eq(m.schema.notifications.userId, reza.id), eq(m.schema.notifications.event, "import_done")))).length;
    const commit = await postJson({ action: "commit", rows: p.rows.map((r) => r.values), fileName: "tiket-lama.xlsx" });
    assert.equal(commit.status, 200);
    const res = (await commit.json()) as { batchId: number; success: number; failed: (Record<string, string> & { reason: string })[] };
    batchA = res.batchId;
    assert.equal(res.success, 3);
    assert.equal(res.failed.length, 2);
    assert.match(res.failed[0].reason, /Modul tidak ada di master/);
    assert.match(res.failed[1].reason, /Duplikat di file/);

    const failedFile = await postJson({ action: "failed-file", failed: res.failed });
    assert.equal(failedFile.status, 200);
    const fRows = await readXlsx(failedFile);
    assert.equal(fRows[0].at(-1), "Alasan Gagal");
    assert.equal(fRows.length, 3);
    assert.match(fRows[1].at(-1)!, /Modul tidak ada/);

    // Nomor baru C-YYMM/NNNN (YYMM = Tgl Lapor) urut Tgl Lapor terlama; No. Tiket Lama tersimpan.
    const imported = await m.db.select().from(m.schema.tickets).where(eq(m.schema.tickets.importBatchId, batchA));
    const byLegacy = Object.fromEntries(imported.map((t) => [t.legacyNumber, t]));
    for (const t of imported) assert.match(t.number, /^C-2611\/\d{4}$/);
    const seq = (n: string) => Number(n.slice(-4));
    assert.ok(seq(byLegacy["OLD-101"].number) < seq(byLegacy["OLD-100"].number));
    assert.ok(seq(byLegacy["OLD-100"].number) < seq(byLegacy["OLD-102"].number));
    importedA.push(...imported.map((t) => t.number));
    assert.equal(byLegacy["OLD-102"].reporterName, "pihak.luar@contoh.com (eksternal)");
    assert.equal(byLegacy["OLD-102"].status, "CLOSED");
    // Bug Under Development → kartu To Do (opsi default).
    assert.equal(byLegacy["OLD-100"].status, "IN_DEVELOPMENT");
    assert.equal((await cardOf(byLegacy["OLD-100"].id)).column, "todo");

    // No. Tiket Lama bisa dicari (tunggal & multi `;`).
    const multi = await m.query.listTickets(reza, { q: "OLD-100;OLD-102;OLD-999" });
    assert.deepEqual(multi.rows.map((r) => r.legacyNumber).sort(), ["OLD-100", "OLD-102"]);
    assert.deepEqual(multi.notFound, ["OLD-999"]);
    assert.equal((await m.query.listTickets(reza, { q: "OLD-101" })).total, 1);

    // Tidak ada WA per tiket (grup maupun japri); pengimport cukup notifikasi in-app (PRD §10.2 no. 21).
    assert.deepEqual((await outboxAfter(from)).map((r) => r.event), []);
    const notifAfter = await m.db.select().from(m.schema.notifications).where(and(eq(m.schema.notifications.userId, reza.id), eq(m.schema.notifications.event, "import_done")));
    assert.equal(notifAfter.length, notifBefore + 1);
    setTestViewer(null);
  });

  test("customer (PIC) import template customer: semua tiket Diterima, pelapor harus organisasi sendiri, 1 ringkasan ke grup", async () => {
    const rina = await viewer("rina.o");
    setTestViewer(rina);
    const header = (await readXlsx(await m.importRoute.GET()))[0];
    assert.deepEqual(header, ["Pelapor *", "Modul *", "Jenis *", "Judul Tiket *", "Deskripsi Masalah *", "Hasil yang Diharapkan", "Urgensi"]);
    const file = await xlsxFile(header, [
      ["rina.o", "Canteen", "Minta perubahan", "Import cust: tambah menu diet", "Menu diet belum ada", "Menu diet tersedia", "Normal"],
      ["sari", "SLP", "Ada error", "Import cust: pelapor tim", "Pelapor bukan customer", "-", "Normal"],
      ["dewi.l", "ATK", "Ada error", "Import cust: stok ATK", "Stok ATK tidak update", "Stok update", "Mendesak"],
    ]);
    const preview = (await (await upload("tiket-dssp.xlsx", file)).json()) as { rows: { values: Record<string, string>; state: string; errors: Record<string, string> }[] };
    assert.equal(preview.rows[1].errors.reporter, "Pelapor harus user organisasi Anda");
    const from = await lastOutboxId();
    const res = (await (await postJson({ action: "commit", rows: preview.rows.map((r) => r.values), fileName: "tiket-dssp.xlsx" })).json()) as { batchId: number; success: number };
    batchB = res.batchId;
    assert.equal(res.success, 2);
    const imported = await m.db.select().from(m.schema.tickets).where(eq(m.schema.tickets.importBatchId, batchB));
    assert.ok(imported.every((t) => t.status === "NEW" && t.orgId === rina.orgId && t.legacyNumber === null));
    const timers = await m.db.select().from(m.schema.slaTimers).where(inArray(m.schema.slaTimers.ticketId, imported.map((t) => t.id)));
    assert.ok(timers.some((x) => x.kind === "response"), "SLA mulai dihitung sejak import");
    const wa = await outboxAfter(from);
    assert.deepEqual(wa.map((r) => [r.event, r.chatId]), [["import_done", GROUP]], "hanya 1 ringkasan ke grup");
    setTestViewer(null);
  });

  test("batch bisa dibatalkan dalam 24 jam (soft delete, nomor tidak dipakai ulang), tidak setelah 24 jam", async () => {
    const rina = await viewer("rina.o");
    await m.db.update(m.schema.importBatches).set({ createdAt: new Date(Date.now() - 25 * 3600_000) }).where(eq(m.schema.importBatches.id, batchB));
    await assert.rejects(() => m.imp.cancelBatch(rina, batchB), /24 jam/);

    const reza = await viewer("reza");
    const r = await m.imp.cancelBatch(reza, batchA);
    assert.equal(r.cancelled, 3);
    const [b] = await m.db.select().from(m.schema.importBatches).where(eq(m.schema.importBatches.id, batchA));
    assert.equal(b.status, "cancelled");
    assert.equal((await m.query.listTickets(reza, { q: "OLD-100;OLD-101;OLD-102" })).total, 0);
    const fresh = await m.tickets.createTicket(await viewer("budi.s"), { moduleId: modId.SLP, type: "QUESTION", description: "Bagaimana cara cek saldo SLP?", expectedResult: "" });
    const maxCancelled = Math.max(...importedA.map((n) => Number(n.slice(-4))));
    assert.ok(Number(fresh.number.slice(-4)) > maxCancelled, "nomor batch dibatalkan tidak dipakai ulang");
  });
});

// ---------------------------------------------------------------------------
// Tab API: API key & webhook
// ---------------------------------------------------------------------------

describe("Tab API (PRD §11.7, §16)", () => {
  test("API key tampil sekali (tersimpan hash); key aktif 200, scope kurang 403, dicabut/kedaluwarsa 401", async () => {
    const sa = await viewer("admin");
    const { key, prefix } = await m.integrations.createApiKey(sa, { name: "Intraweb DSSP", orgId: dsspOrgId, scopes: ["tickets:read"] });
    assert.match(key, /^pms_/);
    const [row] = await m.db.select().from(m.schema.apiKeys).where(eq(m.schema.apiKeys.prefix, prefix));
    assert.ok(!JSON.stringify(row).includes(key), "key mentah tidak disimpan");
    assert.notEqual(row.keyHash, key);
    const listed = await m.integrations.listApiKeys(sa);
    assert.ok(!JSON.stringify(listed).includes(key) && !JSON.stringify(listed).includes(row.keyHash), "daftar key tidak memuat key/hash");

    const call = (k: string, method: "GET" | "POST" = "GET") =>
      method === "GET"
        ? m.v1Tickets.GET(new Request("http://test/api/v1/tickets?size=100", { headers: { authorization: `Bearer ${k}` } }))
        : m.v1Tickets.POST(new Request("http://test/api/v1/tickets", { method: "POST", headers: { authorization: `Bearer ${k}`, "content-type": "application/json" }, body: JSON.stringify({ reporter: "budi.s", description: "rubah flow approval SLP", expectedResult: "atasan → HR" }) }));
    const ok = await call(key);
    assert.equal(ok.status, 200);
    const body = (await ok.json()) as { total: number; data: Record<string, unknown>[] };
    assert.ok(body.total > 0);
    for (const k of ["developerAnalysis", "responseStatus", "sla", "team"]) assert.ok(!(k in body.data[0]), `API tanpa ${k}`);
    assert.equal((await call(key, "POST")).status, 403, "scope tickets:write tidak dimiliki");

    const listedRow = listed.find((x) => x.prefix === prefix)!;
    await m.integrations.revokeApiKey(sa, listedRow.id);
    assert.equal((await call(key)).status, 401, "dicabut → 401");

    const yesterday = new Date(Date.now() - 2 * 86_400_000).toISOString().slice(0, 10);
    const expired = await m.integrations.createApiKey(sa, { name: "Key lama", orgId: dsspOrgId, scopes: ["tickets:read"], expiresAt: yesterday });
    assert.equal((await call(expired.key)).status, 401, "kedaluwarsa → 401");
    assert.equal((await call("pms_tidak-ada")).status, 401);
  });

  test("webhook terkirim dengan header X-PMS-Signature (HMAC-SHA256 body) yang valid", async () => {
    const got: { headers: IncomingHttpHeaders; body: string }[] = [];
    const server = createServer((req, res) => {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        got.push({ headers: req.headers, body });
        res.writeHead(200).end("ok");
      });
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    try {
      const sa = await viewer("admin");
      const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/hook`;
      const { secret } = await m.integrations.saveWebhook(sa, { url, events: ["ticket.created"], isActive: true });
      assert.ok(secret?.startsWith("whsec_"), "secret ditampilkan sekali saat dibuat");
      assert.ok(!JSON.stringify(await m.integrations.getWebhook(sa)).includes(secret!), "secret tidak bisa dibaca ulang");

      const t = await m.tickets.createTicket(await viewer("budi.s"), { moduleId: modId.Website, type: "CR", description: "Tambah menu FAQ di website", expectedResult: "Menu FAQ tampil" });
      await m.jobs.processWebhooks();
      assert.equal(got.length, 1);
      const { headers, body } = got[0];
      assert.equal(headers["x-pms-event"], "ticket.created");
      const expected = `sha256=${createHmac("sha256", secret!).update(body).digest("hex")}`;
      assert.equal(headers["x-pms-signature"], expected);
      assert.equal((JSON.parse(body) as { data: { number: string } }).data.number, t.number);
      const [d] = await m.db.select().from(m.schema.webhookDeliveries).orderBy(desc(m.schema.webhookDeliveries.id)).limit(1);
      assert.equal(d.status, "sent");
      assert.equal(d.responseCode, 200);
    } finally {
      await new Promise((r) => server.close(r));
    }
  });
});

// ---------------------------------------------------------------------------
// Export customer & laporan bulanan
// ---------------------------------------------------------------------------

describe("Export customer & Laporan Bulanan (PRD §7.5, §7.7, §16)", () => {
  const SECRET = "RAHASIA-ANALISIS-DEV";
  const TEAM_ONLY = ["Status Respon", "Analisis Developer", "SLA", "Prioritas", "Penanggung Jawab"];

  test("export tiket customer tanpa Status Respon / Analisis Developer / SLA - juga bila kolom diminta lewat ?cols", async () => {
    const t = await ticket("C-2612/0014");
    await m.tickets.updateTeamFields(await viewer("dimas"), t.id, { developerAnalysis: `${SECRET}: urutan approver hardcode` });

    setTestViewer(await viewer("reza"));
    const team = await readXlsx(await m.exportRoute.GET(new Request("http://test/api/export/tickets?format=xlsx"), ctxParams({ table: "tickets" })));
    assert.ok(team[3].includes("Status Respon") && team[3].includes("Analisis Developer"), "tim melihat kolom internal (kontrol)");
    assert.ok(JSON.stringify(team).includes(SECRET));

    // Bawaan customer tidak punya izin Export tiket (403); bila Super Admin mencentangnya, isi tetap aman-customer.
    const budi = await viewer("budi.s");
    setTestViewer(budi);
    assert.equal((await m.exportRoute.GET(new Request("http://test/api/export/tickets?format=xlsx"), ctxParams({ table: "tickets" }))).status, 403);
    setTestViewer({ ...budi, perms: { ...budi.perms, tickets: { ...budi.perms.tickets, export: true } } });
    for (const qs of ["format=xlsx", "format=xlsx&cols=number,responseStatus,developerAnalysis,priority,title"]) {
      const res = await m.exportRoute.GET(new Request(`http://test/api/export/tickets?${qs}`), ctxParams({ table: "tickets" }));
      assert.equal(res.status, 200);
      const rows = await readXlsx(res);
      const header = rows[3];
      for (const h of TEAM_ONLY) assert.ok(!header.includes(h), `${qs}: tanpa kolom ${h}`);
      assert.ok(!JSON.stringify(rows).includes(SECRET), "isi Analisis Developer tidak bocor");
      assert.ok(!/Tepat Waktu|Terlambat|Belum Direspon/.test(JSON.stringify(rows)), "nilai Status Respon tidak bocor");
    }
    setTestViewer(null);
  });

  test("laporan bulanan customer tanpa SLA / respon awal; hanya Excel (PDF ditolak)", async () => {
    for (const u of ["budi.s", "sari"]) {
      setTestViewer(await viewer(u));
      const pdf = await m.exportRoute.GET(new Request("http://test/api/export/monthly?format=pdf&month=2026-12"), ctxParams({ table: "monthly" }));
      assert.equal(pdf.status, 400, `${u}: PDF ditolak`);
      assert.match(((await pdf.json()) as { error: string }).error, /hanya bisa diexport ke Excel/);
    }
    setTestViewer(await viewer("budi.s"));
    const xlsx = await m.exportRoute.GET(new Request("http://test/api/export/monthly?format=xlsx&month=2026-12"), ctxParams({ table: "monthly" }));
    assert.equal(xlsx.status, 200);
    assert.equal(xlsx.headers.get("content-type"), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    const rows = await readXlsx(xlsx);
    assert.ok(rows.length > 4, "berisi tiket bulan ini");
    const text = JSON.stringify(rows);
    for (const w of ["SLA", "Respon", "Analisis", SECRET]) assert.ok(!text.includes(w), `laporan tanpa "${w}"`);
    const { monthlyReport } = await import("@/server/services/reports");
    const data = JSON.stringify(await monthlyReport(await viewer("budi.s"), "2026-12"));
    assert.ok(!/responseStatus|respondedAt|developerAnalysis|slaTimer|breach/i.test(data), "data laporan tanpa field SLA/internal");
    setTestViewer(null);
  });
});

// ---------------------------------------------------------------------------
// Pengaturan tanpa ubah kode + Audit Log
// ---------------------------------------------------------------------------

describe("Pengaturan (PRD §11.7, §16)", () => {
  test("batas UAT & sign MoU berlaku untuk tahap baru; tahap berjalan tetap nilai lama; tercatat sebelum → sesudah", async () => {
    const sa = await viewer("admin");
    const sla = await m.getSetting("sla");
    await m.updateSetting("sla", { ...sla, uatDays: 3, mouSignDays: 4 }, m.actorOf(sa));
    const [log] = await m.db.select().from(m.schema.auditLogs).where(eq(m.schema.auditLogs.entity, "settings.sla")).orderBy(desc(m.schema.auditLogs.id)).limit(1);
    assert.equal(log.actorId, sa.id);
    assert.equal((log.oldValue as { uatDays: number }).uatDays, 5);
    assert.equal((log.newValue as { uatDays: number }).uatDays, 3);
    assert.equal((log.newValue as { mouSignDays: number }).mouSignDays, 4);

    const cal = await m.wc.loadCalendar();
    const day = m.wc.dayMinutes(cal);
    // C-2612/0014 (Under Development) → Siap UAT: timer UAT baru = 3 HK.
    const sari = await viewer("sari");
    const t14 = await ticket("C-2612/0014");
    const uatCol = (await m.board.getBoard(sari)).columns.find((c) => c.systemKey === "uat")!;
    await m.board.moveCard(sari, { cardId: (await cardOf(t14.id)).id, toColumnId: uatCol.id, uatNote: "Urutan approval SLP diubah. Cek: ajukan SLP." });
    const [uat] = await m.db.select().from(m.schema.slaTimers).where(and(eq(m.schema.slaTimers.ticketId, t14.id), eq(m.schema.slaTimers.kind, "uat"), isNull(m.schema.slaTimers.completedAt)));
    assert.equal(uat.targetMinutes, 3 * day);
  });

  test("batas mandays tanda tangan MoU diubah (5 → 7): MoU 6 md cukup ditandatangani PIC; sign MoU 4 HK", async () => {
    const sa = await viewer("admin");
    const mouCfg = await m.getSetting("mou");
    await m.updateSetting("mou", { ...mouCfg, picMaxMandays: 7 }, m.actorOf(sa));
    const [log] = await m.db.select().from(m.schema.auditLogs).where(eq(m.schema.auditLogs.entity, "settings.mou")).orderBy(desc(m.schema.auditLogs.id)).limit(1);
    assert.deepEqual([(log.oldValue as { picMaxMandays: number }).picMaxMandays, (log.newValue as { picMaxMandays: number }).picMaxMandays], [5, 7]);

    const [sari, dimas, rina] = [await viewer("sari"), await viewer("dimas"), await viewer("rina.o")];
    const t = await newTicketInAnalysis("rina.o", { moduleId: modId.Overtime, type: "CR", description: "Tambah approval HR untuk lembur hari libur", expectedResult: "Lembur hari libur butuh approval HR" });
    await m.tickets.decide(sari, t.id, { classification: "CR" });
    const mou = await m.mou.createMou(sari, [t.id]);
    const [item] = await m.db.select().from(m.schema.mouItems).where(eq(m.schema.mouItems.mouId, mou.id));
    await m.mou.updateItem(dimas, item.id, { mandays: 6, scheduleStart: "2027-01-04", scheduleEnd: "2027-01-12" });
    const sent = await m.mou.sendMou(sari, mou.id);
    assert.equal(sent.signerRole, "pic");
    const day = m.wc.dayMinutes(await m.wc.loadCalendar());
    const [timer] = await m.db.select().from(m.schema.slaTimers).where(and(eq(m.schema.slaTimers.ticketId, t.id), eq(m.schema.slaTimers.kind, "mou_sign"), isNull(m.schema.slaTimers.completedAt)));
    assert.equal(timer.targetMinutes, 4 * day);
    const r = await m.mou.signMou(rina, mou.id, { decision: "approve" });
    assert.equal(r.status, "signed");
    assert.equal((await ticket(t.number)).status, "IN_DEVELOPMENT");
  });

  test("saldo awal, periode & aturan sisa kredit dari Pengaturan dipakai saat pergantian periode", async () => {
    const sa = await viewer("admin");
    const credit = await m.getSetting("credit");
    await m.updateSetting("credit", { ...credit, initialMandays: 80, remainder: "expire" }, m.actorOf(sa));
    const [log] = await m.db.select().from(m.schema.auditLogs).where(eq(m.schema.auditLogs.entity, "settings.credit")).orderBy(desc(m.schema.auditLogs.id)).limit(1);
    assert.deepEqual([(log.oldValue as { initialMandays: number }).initialMandays, (log.newValue as { initialMandays: number }).initialMandays], [60, 80]);
    assert.equal((log.newValue as { remainder: string }).remainder, "expire");

    const before = await m.db.transaction((tx) => m.credit.getBalance(tx, dsspOrgId));
    assert.ok(before.available > 0);
    const rolled = await m.db.transaction((tx) => m.credit.rolloverIfDue(tx, dsspOrgId, "2027-12-01"));
    assert.equal(rolled, true);
    const after = await m.db.transaction((tx) => m.credit.getBalance(tx, dsspOrgId));
    assert.deepEqual([after.total, after.used, after.available], [80, 0, 80], "sisa hangus, saldo awal baru 80 md");
    assert.equal(after.period.start, "2027-12-01");
  });
});

describe("Audit Log (PRD §11.8, §16)", () => {
  test("status tiket, MoU, kredit, Release, API key, Pengaturan & master data tercatat dengan nilai sebelum & sesudah", async () => {
    const sa = await viewer("admin");
    const [mod] = await m.db.select().from(m.schema.modules).where(eq(m.schema.modules.name, "Canteen"));
    await m.admin.saveModule(sa, { id: mod.id, name: "Canteen", keywords: [...mod.keywords, "katering"] });
    await m.admin.saveHoliday(sa, { date: "2026-12-25", name: "Natal" });
    await m.admin.deleteHoliday(sa, "2026-12-26");
    const hook = await m.integrations.getWebhook(sa);
    await m.integrations.saveWebhook(sa, { url: hook.webhook!.url, events: hook.webhook!.events, isActive: false });

    const logs = await m.db.select().from(m.schema.auditLogs);
    const has = (label: string, f: (l: (typeof logs)[number]) => boolean) => {
      const hit = logs.filter(f);
      assert.ok(hit.length > 0, `${label}: ada entri`);
      assert.ok(hit.some((l) => l.oldValue != null && l.newValue != null), `${label}: sebelum & sesudah`);
    };
    has("status tiket", (l) => l.module === "Tiket" && !!(l.oldValue as { status?: string } | null)?.status);
    has("MoU (tanda tangan)", (l) => l.module === "MoU" && l.action === "approve");
    has("kredit (top-up/alokasi/potong)", (l) => l.module === "Kredit");
    has("Release", (l) => l.module === "Release" && l.action === "approve");
    has("API key", (l) => l.entity === "api_key");
    has("webhook", (l) => l.entity === "webhook");
    has("Pengaturan", (l) => l.entity.startsWith("settings."));
    has("master data modul", (l) => l.entity === "module");
    has("master data hari libur", (l) => l.entity === "holiday");
    assert.ok(logs.some((l) => l.entity === "import_batch" && l.action === "delete"), "import batch (buat & batal)");
    // Perubahan otomatis tercatat sebagai Sistem.
    assert.ok(logs.some((l) => l.actorId === null && l.actorName === "Sistem" && l.module === "MoU"));
  });

  test("Audit Log hanya-baca: tidak ada jalur ubah/hapus selain retensi 2 tahun", () => {
    const files: string[] = [];
    const walk = (d: string) => {
      for (const f of readdirSync(d)) {
        const p = path.join(d, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|tsx)$/.test(f)) files.push(p);
      }
    };
    walk(path.join(process.cwd(), "src"));
    const writers = files.flatMap((f) =>
      readFileSync(f, "utf8")
        .split("\n")
        .filter((line) => /(update|delete)\(\s*schema\.auditLogs\b|(update|delete\s+from)\s+"?audit_logs/i.test(line))
        .map((line) => `${path.relative(process.cwd(), f).replace(/\\/g, "/")}: ${line.trim()}`),
    );
    assert.equal(writers.length, 1, writers.join("\n"));
    assert.match(writers[0], /^src\/server\/jobs\.ts: .*730 \* 86_400_000/);
  });
});

describe("Excel/PDF di semua tabel (PRD §12.6, §16)", () => {
  test("Tugas Saya, Modul & API key: Excel/PDF berisi data, kolom mengikuti ?cols, pencarian ikut diterapkan", async () => {
    const get = (qs: string, table: string) => m.exportRoute.GET(new Request(`http://test/api/export/${table}?${qs}`), ctxParams({ table }));
    setTestViewer(await viewer("sari"));
    const tasks = await readXlsx(await get("format=xlsx", "tasks"));
    assert.deepEqual(tasks[3], ["Tugas", "Referensi", "Judul", "Sumber", "Tenggat", "Status"]);
    assert.equal((await get("format=pdf", "tasks")).headers.get("content-type"), "application/pdf");

    setTestViewer(await viewer("admin"));
    const mods = await readXlsx(await get("format=xlsx&cols=name,keywords", "modules"));
    assert.deepEqual(mods[3], ["Modul", "Kata Kunci"]);
    const slp = await readXlsx(await get("format=xlsx&q=slp", "modules"));
    assert.equal(slp.length - 4, 1, "pencarian 'slp' hanya modul SLP");
    const keys = await readXlsx(await get("format=xlsx", "api-keys"));
    assert.ok(keys[3].includes("Prefix"), "kolom prefix");
    assert.ok(!keys.slice(4).some((r) => r.some((c) => typeof c === "string" && /^pms_[A-Za-z0-9_-]{20,}$/.test(c))), "key mentah tidak pernah ada di export");

    // Customer tidak punya akses Tugas Saya / Modul / API key.
    setTestViewer(await viewer("budi.s"));
    for (const table of ["tasks", "modules", "api-keys"]) assert.equal((await get("format=xlsx", table)).status, 403, table);
    setTestViewer(null);
  });
});

describe("Hapus tiket - soft delete + alasan, Super Admin / L4 (PRD §12.6 kolom Aksi)", () => {
  test("L4 menghapus tiket duplikat: hilang dari daftar, timer SLA berhenti, tercatat di Audit Log; L1 & customer ditolak", async () => {
    const t = await m.tickets.createTicket(await viewer("budi.s"), { moduleId: modId.SLP, type: "BUG", description: "Duplikat: tombol approve SLP tidak muncul", expectedResult: "Tombol approve muncul" });
    await assert.rejects(async () => m.tickets.deleteTicket(await viewer("reza"), t.id, "duplikat dari tiket lain"), /akses|izin|Forbidden/i);
    await assert.rejects(async () => m.tickets.deleteTicket(await viewer("budi.s"), t.id, "duplikat dari tiket lain"));
    await assert.rejects(async () => m.tickets.deleteTicket(await viewer("hendra"), t.id, "dobel"), /10 karakter/);

    await m.tickets.deleteTicket(await viewer("hendra"), t.id, "Duplikat dari tiket SLP sebelumnya");
    const [row] = await m.db.select().from(m.schema.tickets).where(eq(m.schema.tickets.id, t.id));
    assert.ok(row.deletedAt, "soft delete");
    const list = await m.query.listTickets(await viewer("sari"), { q: t.number, view: "all" });
    assert.equal(list.total, 0, "tidak tampil di daftar");
    const open = await m.db.select().from(m.schema.slaTimers).where(and(eq(m.schema.slaTimers.ticketId, t.id), isNull(m.schema.slaTimers.completedAt)));
    assert.equal(open.length, 0, "timer SLA dihentikan");
    const [log] = await m.db.select().from(m.schema.auditLogs).where(and(eq(m.schema.auditLogs.entityId, t.number), eq(m.schema.auditLogs.action, "delete")));
    assert.ok(log && JSON.stringify(log.newValue).includes("Duplikat dari tiket SLP"), "alasan di Audit Log");
    assert.ok(JSON.stringify(log.oldValue).includes("NEW"), "nilai sebelum");
  });

  test("tiket yang sudah masuk Kanban / MoU / Release tidak bisa dihapus", async () => {
    const t = await newTicketInAnalysis("budi.s", { moduleId: modId.Training, type: "BUG", description: "Sertifikat training tidak tercetak", expectedResult: "Sertifikat tercetak" });
    await m.tickets.decide(await viewer("sari"), t.id, { classification: "BUG" });
    await assert.rejects(async () => m.tickets.deleteTicket(await viewer("admin"), t.id, "seharusnya tidak bisa dihapus"), /Kanban, MoU, atau Release/);
  });
});
