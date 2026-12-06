/**
 * Tes integrasi alur bisnis terhadap PostgreSQL sungguhan (database terpisah `<db>_test`).
 * Menguji kriteria penerimaan PRD §16 di lapisan service (backend). Jalankan: `npm test`.
 */
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import postgres from "postgres";

const baseUrl = process.env.DATABASE_URL!;
const testUrl = baseUrl.replace(/\/([^/?]+)(\?|$)/, "/$1_test$2");
process.env.DATABASE_URL = testUrl;

// Modul aplikasi diimpor dinamis SETELAH DATABASE_URL diarahkan ke database tes.
let m: Awaited<ReturnType<typeof load>>;
async function load() {
  const [dbm, access, tickets, query, mou, cr, release, board, credit, detect, admin, eq] = await Promise.all([
    import("@/server/db"),
    import("@/server/access"),
    import("@/server/services/tickets"),
    import("@/server/services/ticket-query"),
    import("@/server/services/mou"),
    import("@/server/services/cr"),
    import("@/server/services/release"),
    import("@/server/services/board"),
    import("@/server/services/credit"),
    import("@/server/services/detect"),
    import("@/server/services/admin"),
    import("drizzle-orm"),
  ]);
  return { ...dbm, ...access, tickets, query, mou, cr, release, board, credit, detect, admin, eq: eq.eq };
}

async function viewer(username: string) {
  const [u] = await m.db.select({ id: m.schema.users.id }).from(m.schema.users).where(m.eq(m.schema.users.username, username));
  return (await m.loadViewer(u.id))!;
}
async function ticket(number: string) {
  const [t] = await m.db.select().from(m.schema.tickets).where(m.eq(m.schema.tickets.number, number));
  return t;
}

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
});

after(async () => {
  setTimeout(() => process.exit(0), 100).unref();
});

describe("Halaman Buat Tiket (PRD §8, §16)", () => {
  test('"rubah flow approval SLP" → Modul SLP & Jenis Minta perubahan, tanpa AI', async () => {
    const d = await m.detect.detectRequest("rubah flow approval SLP");
    assert.equal(d.module?.name, "SLP");
    assert.equal(d.type, "CR");
  });

  test("tidak terdeteksi → modul null (UI menampilkan chips)", async () => {
    const d = await m.detect.detectRequest("tolong dibantu ya");
    assert.equal(d.module, null);
    assert.equal(d.type, null);
  });

  test("tiket baru: nomor C-YYMM/NNNN, status NEW, judul otomatis [Modul] – kalimat pertama", async () => {
    const budi = await viewer("budi.s");
    const d = await m.detect.detectRequest("rubah flow approval SLP");
    const t = await m.tickets.createTicket(budi, { moduleId: d.module!.id, type: "CR", description: "rubah flow approval SLP", expectedResult: "atasan langsung → dept head → HR" });
    assert.match(t.number, /^C-\d{4}\/\d{4}$/);
    assert.equal(t.status, "NEW");
    assert.equal(t.title, "SLP – Rubah flow approval SLP");
  });

  test("Hasil yang Diharapkan wajib kecuali Tanya", async () => {
    const budi = await viewer("budi.s");
    await assert.rejects(() => m.tickets.createTicket(budi, { moduleId: 1, type: "BUG", description: "error terus", expectedResult: "" }), /Hasil yang diharapkan/);
    const q = await m.tickets.createTicket(budi, { moduleId: 1, type: "QUESTION", description: "bagaimana cara cek saldo?", expectedResult: "" });
    assert.equal(q.status, "NEW");
  });

  test("pelapor bisa batalkan selama Diterima, tidak setelah ditinjau", async () => {
    const dewi = await viewer("dewi.l");
    const t31 = await ticket("C-2612/0031");
    await m.tickets.cancelByReporter(dewi, t31.id, "Sudah tidak dibutuhkan lagi");
    assert.equal((await ticket("C-2612/0031")).status, "CANCELLED");
    const budi = await viewer("budi.s");
    const t29 = await ticket("C-2612/0029");
    await assert.rejects(() => m.tickets.cancelByReporter(budi, t29.id, "Sudah tidak dibutuhkan lagi"), /Diterima/);
  });
});

describe("Visibilitas customer (PRD §5.1, §7.7)", () => {
  test("customer tidak menerima Status Respon / Analisis Developer / SLA / komentar internal", async () => {
    const sari = await viewer("sari");
    const t = await ticket("C-2612/0014");
    await m.tickets.updateTeamFields(sari, t.id, { developerAnalysis: "Penyebab: urutan approver hardcode." });
    await m.tickets.addMessage(sari, t.id, { body: "Catatan internal tim", internal: true });
    const budi = await viewer("budi.s");
    const detail = await m.query.getTicketDetail(budi, "C-2612/0014");
    assert.equal(detail.team, null);
    assert.ok(!JSON.stringify(detail).includes("hardcode"));
    assert.ok(!detail.messages.some((x) => x.isInternal));
    const list = await m.query.listTickets(budi, { q: "C-2612/0014;C-2612/0018" });
    assert.ok(list.rows.every((r) => r.team === null));
  });

  test("customer tidak pernah bisa melihat Board walau izinnya dicentang", async () => {
    const budi = await viewer("budi.s");
    assert.equal(m.can(budi, "board", "view"), false);
    await assert.rejects(() => m.board.getBoard(budi), /akses/);
  });
});

describe("Pencarian tabel (PRD §12.6, §16)", () => {
  test("multi `;` menampilkan semua yang cocok & menyebut token tidak ditemukan", async () => {
    const reza = await viewer("reza");
    const r = await m.query.listTickets(reza, { q: "C-2612/0014;C-2612/0018;0025;9999" });
    assert.deepEqual(r.rows.map((x) => x.number).sort(), ["C-2612/0014", "C-2612/0018", "C-2612/0025"]);
    assert.deepEqual(r.notFound, ["9999"]);
  });

  test("< 3 karakter tidak memicu pencarian", async () => {
    const reza = await viewer("reza");
    const all = await m.query.listTickets(reza, {});
    const short = await m.query.listTickets(reza, { q: "SL" });
    assert.equal(short.total, all.total);
    assert.equal(short.searched, false);
  });

  test("paste kolom Excel (baris baru) dibaca sebagai multi-search", async () => {
    const reza = await viewer("reza");
    const r = await m.query.listTickets(reza, { q: "C-2612/0002\nC-2612/0004" });
    assert.equal(r.total, 2);
  });

  test("token multi 'mengandung': 2612/0031 & C-2612-0014 (format link WA) menemukan tiketnya", async () => {
    const reza = await viewer("reza");
    const r = await m.query.listTickets(reza, { q: "2612/0031;C-2612-0014" });
    assert.deepEqual(r.rows.map((x) => x.number).sort(), ["C-2612/0014", "C-2612/0031"]);
    assert.deepEqual(r.notFound, []);
  });

  test("cari tunggal mengandung: No. Tiket sebagian, Hasil yang Diharapkan, Pelapor (PRD §12.6d)", async () => {
    const reza = await viewer("reza");
    const all = await m.query.listTickets(reza, { view: "all", size: 100 });
    const byNumber = await m.query.listTickets(reza, { q: "C-2612", view: "all", size: 100 });
    assert.equal(byNumber.total, all.rows.filter((x) => x.number.includes("C-2612")).length);
    assert.ok(byNumber.total > 0);
    const t31 = all.rows.find((x) => x.number === "C-2612/0031")!;
    const expected = t31.expectedResult!.split(/\s+/).slice(0, 3).join(" ");
    assert.ok((await m.query.listTickets(reza, { q: expected, view: "all" })).rows.some((x) => x.number === "C-2612/0031"), "Hasil yang Diharapkan");
    const byReporter = await m.query.listTickets(reza, { q: "dewi lest", view: "all", size: 100 });
    assert.ok(byReporter.total > 0 && byReporter.rows.every((x) => x.reporterName === "Dewi Lestari" || /dewi lest/i.test(`${x.title} ${x.description} ${x.expectedResult} ${x.followUpNote}`)));
  });
});

describe("MoU multi-CR & kredit (PRD §11.1–11.4, §16)", () => {
  test("1 tiket CR tidak bisa masuk 2 MoU aktif", async () => {
    const sari = await viewer("sari");
    const t33 = await ticket("C-2612/0033");
    await assert.rejects(() => m.mou.createMou(sari, [t33.id]), /1 MoU aktif/);
  });

  test("MoU > 5 md hanya bisa ditandatangani Approver; sign tidak mengurangi Tersedia & membuat 1 kartu per CR", async () => {
    const [mou7] = await m.db.select().from(m.schema.mous).where(m.eq(m.schema.mous.number, "MOU-2612-0007"));
    assert.equal(Number(mou7.totalMandays), 6);
    const rina = await viewer("rina.o");
    await assert.rejects(() => m.mou.signMou(rina, mou7.id, { decision: "approve" }), /Approver/);

    const before = await m.db.transaction((tx) => m.credit.getBalance(tx, mou7.orgId));
    const andi = await viewer("andi.w");
    const r = await m.mou.signMou(andi, mou7.id, { decision: "approve" });
    assert.equal(r.status, "signed");
    const after = await m.db.transaction((tx) => m.credit.getBalance(tx, mou7.orgId));
    assert.equal(after.available, before.available, "Tersedia tidak berubah saat sign");
    assert.equal(after.allocated, before.allocated + 6);
    for (const n of ["C-2612/0018", "C-2612/0022", "C-2612/0026"]) {
      const t = await ticket(n);
      assert.equal(t.status, "IN_DEVELOPMENT");
      const cards = await m.db.select().from(m.schema.cards).where(m.eq(m.schema.cards.ticketId, t.id));
      assert.equal(cards.length, 1);
    }
    const [sig] = await m.db.select().from(m.schema.mouSignatures).where(m.eq(m.schema.mouSignatures.mouId, mou7.id));
    assert.equal(sig.docHash, mou7.docHash, "jejak audit menyimpan hash dokumen");
  });

  test("Tutup CR tahap developer: kredit dipotong penuh, kartu Done berlabel Dihentikan", async () => {
    const budi = await viewer("budi.s");
    const t = await ticket("C-2612/0022");
    const preview = await m.cr.closePreview(budi, t.id);
    assert.deepEqual([preview.allocated, preview.consumed, preview.returned], [3, 3, 0]);
    const before = await m.db.transaction((tx) => m.credit.getBalance(tx, t.orgId));
    const r = await m.cr.closeCR(budi, t.id, "Kebijakan saldo cuti berubah");
    assert.equal(r.consumed, 3);
    const after = await m.db.transaction((tx) => m.credit.getBalance(tx, t.orgId));
    assert.equal(after.available, before.available - 3);
    assert.equal((await ticket("C-2612/0022")).status, "TERMINATED");
    const [card] = await m.db.select().from(m.schema.cards).where(m.eq(m.schema.cards.ticketId, t.id));
    assert.equal(card.terminated, true);
  });

  test("CR di tahap MoU tidak punya Tutup CR, Batalkan tanpa potong kredit", async () => {
    const sari = await viewer("sari");
    const t35 = await ticket("C-2612/0035");
    await assert.rejects(() => m.cr.closeCR(sari, t35.id, "Tidak jadi dikerjakan sama sekali"), /Tutup CR hanya/);
    const before = await m.db.transaction((tx) => m.credit.getBalance(tx, t35.orgId));
    await m.cr.cancelCR(sari, t35.id, "Tidak jadi dikerjakan sama sekali");
    const after = await m.db.transaction((tx) => m.credit.getBalance(tx, t35.orgId));
    assert.equal(after.available, before.available);
    assert.equal((await ticket("C-2612/0035")).status, "CANCELLED");
  });

  test("Ubah Permintaan: CR lama Dihentikan + CR baru 'Pengganti dari' di antrian analisis", async () => {
    const budi = await viewer("budi.s");
    const old = await ticket("C-2612/0014");
    const r = await m.cr.changeRequest(budi, old.id, { moduleId: old.moduleId, description: "Approval SLP: atasan → HR saja", expectedResult: "Dept Head dilewati" });
    const fresh = await ticket(r.newNumber);
    assert.equal(fresh.status, "ANALYSIS");
    assert.equal(fresh.replacesTicketId, old.id);
    const closed = await ticket(old.number);
    assert.equal(closed.status, "TERMINATED");
    assert.match(closed.closeReason ?? "", new RegExp(`Diganti dengan ${r.newNumber.replace("/", "\\/")}`));
  });
});

describe("Kanban & UAT (PRD §9, §16)", () => {
  test("Siap UAT wajib catatan; UAT Belum Sesuai → kartu kembali ke To Do", async () => {
    const sari = await viewer("sari");
    const t6 = await ticket("C-2612/0006");
    const b = await m.board.getBoard(sari);
    const uat = b.columns.find((c) => c.systemKey === "uat")!;
    const [card] = await m.db.select().from(m.schema.cards).where(m.eq(m.schema.cards.ticketId, t6.id));
    await assert.rejects(() => m.board.moveCard(sari, { cardId: card.id, toColumnId: uat.id }), /Catatan UAT/);
    await m.board.moveCard(sari, { cardId: card.id, toColumnId: uat.id, uatNote: "Validasi 56 jam aktif. Cek: ajukan lembur > 56 jam." });
    assert.equal((await ticket("C-2612/0006")).status, "UAT");
    const rina = await viewer("rina.o");
    await m.tickets.uatReject(rina, t6.id, "Masih bisa submit 60 jam di bulan ini");
    const [after] = await m.db.select({ col: m.schema.boardColumns.systemKey }).from(m.schema.cards).innerJoin(m.schema.boardColumns, m.eq(m.schema.boardColumns.id, m.schema.cards.columnId)).where(m.eq(m.schema.cards.ticketId, t6.id));
    assert.equal(after.col, "todo");
    assert.equal((await ticket("C-2612/0006")).status, "IN_DEVELOPMENT");
  });

  test("kolom Siap UAT & Done terkunci", async () => {
    const sari = await viewer("sari");
    const b = await m.board.getBoard(sari);
    const done = b.columns.find((c) => c.systemKey === "done")!;
    await assert.rejects(() => m.board.renameColumn(sari, done.id, "Selesai"), /terkunci/);
  });
});

describe("Release multi-tiket (PRD §11.3, §16)", () => {
  test("Publish wajib konfirmasi deploy; publish → tiket Selesai", async () => {
    const sari = await viewer("sari");
    const t9 = await ticket("C-2612/0009");
    const rel = await m.release.createRelease(sari, { version: "v1.2", ticketIds: [t9.id] });
    await assert.rejects(() => m.release.publishRelease(sari, rel.id, { deployedConfirmed: false }), /deploy/);
    await m.release.publishRelease(sari, rel.id, { deployedConfirmed: true });
    assert.equal((await ticket("C-2612/0009")).status, "CLOSED");
    await assert.rejects(() => m.release.createRelease(sari, { version: "v1.3", ticketIds: [t9.id] }), /Menunggu Rilis/);
  });
});

describe("Role & Hak Akses (PRD §5.1, §16)", () => {
  test("Super Admin terkunci; role bawaan tidak bisa dihapus; perubahan izin tercatat di Audit Log", async () => {
    const admin = await viewer("admin");
    const roles = await m.admin.listRoles(admin);
    const sa = roles.find((r) => r.systemKey === "super_admin")!;
    await assert.rejects(() => m.admin.updateRolePermissions(admin, sa.id, {}), /terkunci/);
    const l3 = roles.find((r) => r.systemKey === "l3")!;
    await assert.rejects(() => m.admin.deleteRole(admin, l3.id), /bawaan/);
    const r = await m.admin.updateRolePermissions(admin, l3.id, { release: { view: false, create: false, update: false, delete: false, approve: false, export: false, scope: "all" } });
    assert.equal(r.changed, 1);
    const dimas = await viewer("dimas");
    assert.equal(m.can(dimas, "release", "view"), false);
    await m.admin.resetRoleToDefault(admin, l3.id);
    assert.equal(m.can(await viewer("dimas"), "release", "view"), true);
  });
});

describe("Bahasa notifikasi in-app (PRD §13.1)", () => {
  test("notifikasi lama dirender ulang sesuai bahasa akun pembaca", async () => {
    const { listNotifications } = await import("@/server/services/account");
    const budi = await viewer("budi.s");
    const id = await listNotifications({ ...budi, language: "id" }, 10);
    const en = await listNotifications({ ...budi, language: "en" }, 10);
    assert.ok(id.rows.length > 0, "seed membuat notifikasi untuk Approver");
    assert.equal(en.rows.length, id.rows.length);
    assert.ok(id.rows.some((r) => /Mohon|menunggu|Tiket/.test(`${r.title} ${r.body}`)));
    assert.ok(!en.rows.some((r) => /\b(Mohon|menunggu|sedang dikerjakan)\b/.test(`${r.title} ${r.body}`)), "teks template EN");
    assert.ok(en.rows.every((r) => r.title.length > 0));
    assert.ok(id.rows.some((r) => / (Des|Jan) \d{4}/.test(r.body)), "tanggal ID di notifikasi");
    assert.ok(!en.rows.some((r) => / (Mei|Agu|Okt|Des) \d{4}/.test(r.body)), "tanggal di-lokalkan ke EN");
  });
});

describe("Mention di diskusi tiket", () => {
  const userId = async (username: string) => (await viewer(username)).id;
  const mentionNotifs = async (uid: string) =>
    m.db.select().from(m.schema.notifications).where(m.eq(m.schema.notifications.userId, uid)).then((r) => r.filter((n) => n.event === "ticket_mention"));
  /** Tiket organisasi Budi yang masih terbuka (tes lain bisa menutup tiket contoh). */
  async function openTicket() {
    const budi = await viewer("budi.s");
    const rows = (await m.db.select().from(m.schema.tickets).where(m.eq(m.schema.tickets.orgId, budi.orgId))).sort((a, b) => a.id - b.id);
    const t = rows.find((r) => !["CLOSED", "CANCELLED", "TERMINATED", "DRAFT"].includes(r.status));
    assert.ok(t, "ada tiket terbuka");
    return t!;
  }

  test("tim me-mention customer & rekan tim: tersimpan, keduanya dapat notifikasi, pengirim tidak", async () => {
    const sari = await viewer("sari");
    const t = await openTicket();
    const [budi, dimas] = [await userId("budi.s"), await userId("dimas")];
    const before = { budi: (await mentionNotifs(budi)).length, dimas: (await mentionNotifs(dimas)).length, sari: (await mentionNotifs(sari.id)).length };
    const msg = await m.tickets.addMessage(sari, t.id, { body: "Mbak @Budi Santoso mohon cek, @Dimas Saputra tolong dibantu", mentionIds: [budi, dimas, sari.id] });
    const rows = await m.db.select().from(m.schema.ticketMessageMentions).where(m.eq(m.schema.ticketMessageMentions.messageId, msg.id));
    assert.deepEqual(rows.map((r) => r.userId).sort(), [budi, dimas].sort());
    assert.equal((await mentionNotifs(budi)).length, before.budi + 1);
    assert.equal((await mentionNotifs(dimas)).length, before.dimas + 1);
    assert.equal((await mentionNotifs(sari.id)).length, before.sari, "tidak me-mention diri sendiri");
    const [n] = (await mentionNotifs(dimas)).slice(-1);
    assert.match(n.title, /Sari Wulandari/);
    assert.match(n.body, /"Mbak @Budi Santoso mohon cek, @Dimas Saputra tolong dibantu"/, "cuplikan pesan utuh");
    const detail = await m.query.getTicketDetail(await viewer("budi.s"), t.number);
    const shown = detail.messages.find((x) => x.id === msg.id)!;
    assert.deepEqual(shown.mentions.map((x) => x.name).sort(), ["Budi Santoso", "Dimas Saputra"]);
  });

  test("pesan internal tidak bisa me-mention customer; id tanpa @Nama di teks diabaikan", async () => {
    const sari = await viewer("sari");
    const t = await openTicket();
    const [budi, dimas, hendra] = [await userId("budi.s"), await userId("dimas"), await userId("hendra")];
    const msg = await m.tickets.addMessage(sari, t.id, { body: "Catatan internal @Budi Santoso @Dimas Saputra", internal: true, mentionIds: [budi, dimas, hendra] });
    const rows = await m.db.select().from(m.schema.ticketMessageMentions).where(m.eq(m.schema.ticketMessageMentions.messageId, msg.id));
    assert.deepEqual(rows.map((r) => r.userId), [dimas]);
  });

  test("customer hanya bisa me-mention rekan seorganisasi & tim yang sudah ikut membalas", async () => {
    const budi = await viewer("budi.s");
    const t = await openTicket();
    const names = (await m.tickets.mentionCandidates(budi, t.id)).map((c) => c.name);
    assert.ok(names.includes("Sari Wulandari"), "sari sudah membalas (non-internal) di tiket ini");
    assert.ok(!names.includes("Dimas Saputra"), "dimas hanya disebut di pesan internal, belum membalas");
    assert.ok(!names.includes("Hendra Gunawan"), "tim yang belum terlibat tidak terlihat");
    assert.ok(!names.includes("Budi Santoso"), "tanpa diri sendiri");
    assert.ok(names.includes("Andi Wijaya"), "rekan seorganisasi");
    await assert.rejects(() => m.tickets.mentionCandidates(budi, t.id, true));
  });
});

describe("Notifikasi dibaca", () => {
  test("membuka satu notifikasi menandainya dibaca & mengurangi jumlah belum dibaca", async () => {
    const { listNotifications, markNotificationsRead } = await import("@/server/services/account");
    const budi = await viewer("budi.s");
    const before = await listNotifications(budi, 50);
    const target = before.rows.find((n) => !n.readAt)!;
    assert.ok(target, "ada notifikasi belum dibaca");
    await markNotificationsRead(budi, [target.id]);
    const after = await listNotifications(budi, 50);
    assert.ok(after.rows.find((n) => n.id === target.id)!.readAt, "readAt terisi");
    assert.equal(after.unread, before.unread - 1);
  });

  test("tidak bisa menandai notifikasi milik user lain", async () => {
    const { listNotifications, markNotificationsRead } = await import("@/server/services/account");
    const [budi, andi] = [await viewer("budi.s"), await viewer("andi.w")];
    const other = (await listNotifications(andi, 50)).rows.find((n) => !n.readAt)!;
    await markNotificationsRead(budi, [other.id]);
    assert.equal((await listNotifications(andi, 50)).rows.find((n) => n.id === other.id)!.readAt, null);
  });
});
