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
  const [dbm, access, tickets, query, scope, cr, release, board, credit, detect, admin, eq] = await Promise.all([
    import("@/server/db"),
    import("@/server/access"),
    import("@/server/services/tickets"),
    import("@/server/services/ticket-query"),
    import("@/server/services/scope"),
    import("@/server/services/cr"),
    import("@/server/services/release"),
    import("@/server/services/board"),
    import("@/server/services/credit"),
    import("@/server/services/detect"),
    import("@/server/services/admin"),
    import("drizzle-orm"),
  ]);
  return { ...dbm, ...access, tickets, query, scope, cr, release, board, credit, detect, admin, eq: eq.eq };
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

  test("pelapor bisa batalkan selama Diterima; Bug sedang ditinjau tetap bisa dibatalkan dengan alasan (§11.5a)", async () => {
    const dewi = await viewer("dewi.l");
    const t31 = await ticket("C-2612/0031");
    await m.tickets.cancelTicket(dewi, t31.id, "Sudah tidak dibutuhkan lagi");
    assert.equal((await ticket("C-2612/0031")).status, "CANCELLED");
    const budi = await viewer("budi.s");
    const t29 = await ticket("C-2612/0029");
    assert.equal(t29.status, "TRIAGE");
    await assert.rejects(() => m.tickets.cancelTicket(budi, t29.id, "salah"), /minimal 10/);
    // PIC lain (bukan pelapor, bukan Approver) tidak boleh membatalkan.
    await assert.rejects(() => m.tickets.cancelTicket(dewi, t29.id, "Duplikat dari C-2612/0025"), /pelapor, Approver/);
    await m.tickets.cancelTicket(budi, t29.id, "Duplikat dari C-2612/0025");
    const after = await ticket("C-2612/0029");
    assert.equal(after.status, "CANCELLED");
    assert.equal(after.closeReason, "Duplikat dari C-2612/0025");
    const [msg] = await m.db.select().from(m.schema.ticketMessages).where(m.eq(m.schema.ticketMessages.ticketId, t29.id)).orderBy(m.schema.ticketMessages.id);
    assert.ok(msg, "alasan pembatalan tercatat di Diskusi");
  });

  test("Bug yang sudah Under Development tidak bisa dibatalkan; CR memakai Batalkan CR", async () => {
    const budi = await viewer("budi.s");
    const t25 = await ticket("C-2612/0025");
    assert.equal(t25.status, "UAT");
    await assert.rejects(() => m.tickets.cancelTicket(budi, t25.id, "Sudah normal kembali sekarang"), /tidak bisa dibatalkan/);
    const t18 = await ticket("C-2612/0018");
    await assert.rejects(async () => m.tickets.cancelTicket(await viewer("rina.o"), t18.id, "Tidak jadi diperlukan lagi"), /Batalkan CR/);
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

describe("Ruang lingkup CR di tiket & kredit (PRD v1.7 §11.1–11.5, §16)", () => {
  test("draft tidak terlihat customer; Ajukan → kartu Ruang Lingkup di Diskusi + Menunggu Persetujuan", async () => {
    const sari = await viewer("sari");
    const andi = await viewer("andi.w");
    const t33 = await ticket("C-2612/0033");
    assert.equal(t33.status, "SCOPE_DRAFTING");
    assert.equal((await m.query.getTicketDetail(andi, t33.number)).scope?.versions.length, 0, "draft tim tidak tampil ke customer");
    assert.equal((await m.query.getTicketDetail(sari, t33.number)).scope?.versions[0].status, "draft");
    await assert.rejects(() => m.scope.submitScope(sari, t33.id, { inScope: [], outOfScope: [] }), /minimal 1 item/);
    await m.scope.submitScope(sari, t33.id, { inScope: ["Filter departemen di laporan Training", "Filter ikut ke export Excel"], outOfScope: ["Laporan lain"] });
    assert.equal((await ticket("C-2612/0033")).status, "SCOPE_WAITING_APPROVAL");
    const d = await m.query.getTicketDetail(andi, t33.number);
    assert.equal(d.scope?.versions.at(-1)?.status, "submitted");
    assert.ok(d.messages.some((x) => x.kind === "scope" && x.scopeId === d.scope?.versions.at(-1)?.id), "kartu Ruang Lingkup ada di Diskusi");
    assert.equal(d.actions.approveScope, true);
  });

  test("hanya PIC tiket / Approver DSSP yang menyetujui; Setujui tidak mengurangi Tersedia & belum membuat kartu", async () => {
    const t18 = await ticket("C-2612/0018");
    const dewi = await viewer("dewi.l");
    await assert.rejects(() => m.scope.decideScope(dewi, t18.id, { decision: "approve" }), /PIC tiket atau Approver/);
    await assert.rejects(async () => m.scope.decideScope(await viewer("sari"), t18.id, { decision: "approve" }));
    const before = await m.db.transaction((tx) => m.credit.getBalance(tx, t18.orgId));
    await m.scope.decideScope(await viewer("rina.o"), t18.id, { decision: "approve" });
    const after = await m.db.transaction((tx) => m.credit.getBalance(tx, t18.orgId));
    assert.equal((await ticket("C-2612/0018")).status, "SCOPE_APPROVED");
    assert.deepEqual([after.available, after.allocated], [before.available, before.allocated]);
    assert.equal((await m.db.select().from(m.schema.cards).where(m.eq(m.schema.cards.ticketId, t18.id))).length, 0);
    const [dec] = await m.db.select().from(m.schema.scopeDecisions).where(m.eq(m.schema.scopeDecisions.ticketId, t18.id));
    assert.deepEqual([dec.decision, dec.version, dec.userName], ["approve", 1, "Rina Oktavia"]);
    // Customer tidak bisa mengisi mandays.
    await assert.rejects(async () => m.scope.setMandays(await viewer("rina.o"), t18.id, { mandays: 1, scheduleStart: "2027-01-04", scheduleEnd: "2027-01-05" }));
  });

  test("Batalkan Persetujuan / Minta Revisi sebelum Under Development; sengketa diputuskan L4", async () => {
    const rina = await viewer("rina.o");
    const t18 = await ticket("C-2612/0018");
    await assert.rejects(() => m.scope.decideScope(rina, t18.id, { decision: "cancel_approval", reason: "pendek" }), /min\. 10/);
    await m.scope.decideScope(rina, t18.id, { decision: "cancel_approval", reason: "Perlu konfirmasi ulang ke payroll" });
    assert.equal((await ticket("C-2612/0018")).status, "SCOPE_WAITING_APPROVAL");
    await m.scope.decideScope(rina, t18.id, { decision: "request_revision", reason: "NIK harus juga muncul di layar detail" });
    assert.equal((await ticket("C-2612/0018")).status, "SCOPE_DRAFTING");
    const sari = await viewer("sari");
    assert.equal((await m.query.getTicketDetail(sari, t18.number)).team?.actions.escalateDispute, true);
    await m.scope.escalateScopeDispute(sari, t18.id, "Customer meminta perubahan di luar baseline");
    assert.equal((await ticket("C-2612/0018")).status, "DISPUTE");
    await assert.rejects(() => m.scope.resolveScopeDispute(sari, t18.id, { outcome: "approve", note: "Disetujui sesuai versi diajukan" }), /L4/);
    await m.scope.resolveScopeDispute(await viewer("hendra"), t18.id, { outcome: "approve", note: "Disetujui sesuai versi diajukan" });
    assert.equal((await ticket("C-2612/0018")).status, "SCOPE_APPROVED");
  });

  test("edit tim atas ruang lingkup yang sudah disetujui → versi baru & wajib disetujui ulang", async () => {
    const sari = await viewer("sari");
    const t18 = await ticket("C-2612/0018");
    await assert.rejects(() => m.scope.editScope(sari, t18.id, { inScope: ["x"], outOfScope: [], editNote: "pendek" }), /catatan perubahan/);
    const r = await m.scope.editScope(sari, t18.id, { inScope: ["Kolom NIK di laporan Overtime (layar & export)", "NIK juga tampil di layar detail"], outOfScope: [], editNote: "Menambah NIK di layar detail sesuai permintaan" });
    assert.equal(r.reapprove, true);
    assert.equal((await ticket("C-2612/0018")).status, "SCOPE_WAITING_APPROVAL");
    const versions = await m.db.select().from(m.schema.ticketScopes).where(m.eq(m.schema.ticketScopes.ticketId, t18.id)).orderBy(m.schema.ticketScopes.version);
    assert.deepEqual(versions.map((v) => v.status), ["superseded", "submitted"]);
    assert.equal(versions[1].editNote, "Menambah NIK di layar detail sesuai permintaan");
  });

  test("mandays dari developer: saldo cukup → Under Development + 1 kartu + ALOKASI; ruang lingkup & mandays terkunci", async () => {
    const dimas = await viewer("dimas");
    const andi = await viewer("andi.w");
    const t22 = await ticket("C-2612/0022");
    assert.equal(t22.status, "SCOPE_APPROVED");
    const before = await m.db.transaction((tx) => m.credit.getBalance(tx, t22.orgId));
    await assert.rejects(() => m.scope.setMandays(dimas, t22.id, { mandays: 3, scheduleStart: "2026-12-17", scheduleEnd: "2026-12-15" }), /Tanggal selesai/);
    const r = await m.scope.setMandays(dimas, t22.id, { mandays: 3, scheduleStart: "2026-12-15", scheduleEnd: "2026-12-17" });
    assert.equal(r.status, "started");
    const after = await m.db.transaction((tx) => m.credit.getBalance(tx, t22.orgId));
    assert.equal(after.available, before.available, "alokasi tidak mengurangi Tersedia");
    assert.equal(after.allocated, before.allocated + 3);
    assert.equal((await ticket("C-2612/0022")).status, "IN_DEVELOPMENT");
    assert.equal((await m.db.select().from(m.schema.cards).where(m.eq(m.schema.cards.ticketId, t22.id))).length, 1);
    const d = await m.query.getTicketDetail(andi, t22.number);
    assert.equal(d.scope?.locked, true);
    assert.equal(d.actions.cancelScopeApproval || d.actions.requestScopeRevision, false);
    await assert.rejects(() => m.scope.decideScope(andi, t22.id, { decision: "cancel_approval", reason: "Ingin dibatalkan saja persetujuannya" }), /terkunci/);
    await assert.rejects(() => m.scope.setMandays(dimas, t22.id, { mandays: 4, scheduleStart: "2026-12-15", scheduleEnd: "2026-12-18" }), /terkunci/);
    // Tim tetap bisa mengedit (versi baru langsung berlaku, tanpa persetujuan ulang).
    const e = await m.scope.editScope(await viewer("sari"), t22.id, { inScope: ["Perhitungan pro-rata saldo Leave Permit", "Pembulatan ke bawah"], outOfScope: [], editNote: "Klarifikasi aturan pembulatan saldo" });
    assert.equal(e.reapprove, false);
    assert.equal((await ticket("C-2612/0022")).status, "IN_DEVELOPMENT");
  });

  test("saldo kurang → Menunggu Kredit; top-up → otomatis Under Development", async () => {
    const t26 = await ticket("C-2612/0026");
    await m.scope.decideScope(await viewer("rina.o"), t26.id, { decision: "approve" });
    const bal = await m.db.transaction((tx) => m.credit.getBalance(tx, t26.orgId));
    const need = Math.ceil(bal.free) + 5;
    const r = await m.scope.setMandays(await viewer("dimas"), t26.id, { mandays: need, scheduleStart: "2027-01-04", scheduleEnd: "2027-02-26" });
    assert.equal(r.status, "waiting_credit");
    assert.equal((await ticket("C-2612/0026")).status, "WAITING_CREDIT");
    const admin = await viewer("admin");
    await m.credit.topUp(admin, { orgId: t26.orgId, mandays: 10, reference: "PO-TEST-01" });
    await m.db.transaction((tx) => m.scope.processWaitingCredit(tx, t26.orgId));
    assert.equal((await ticket("C-2612/0026")).status, "IN_DEVELOPMENT");
  });

  test("Tutup CR tahap developer: kredit dipotong penuh, kartu Done berlabel Dihentikan", async () => {
    const budi = await viewer("budi.s");
    const t = await ticket("C-2612/0022");
    const preview = await m.cr.closePreview(budi, t.id);
    assert.deepEqual([preview.mandays, preview.consumed, preview.returned], [3, 3, 0]);
    const before = await m.db.transaction((tx) => m.credit.getBalance(tx, t.orgId));
    const r = await m.cr.closeCR(budi, t.id, "Kebijakan saldo cuti berubah");
    assert.equal(r.consumed, 3);
    const after = await m.db.transaction((tx) => m.credit.getBalance(tx, t.orgId));
    assert.equal(after.available, before.available - 3);
    assert.equal((await ticket("C-2612/0022")).status, "TERMINATED");
    const [card] = await m.db.select().from(m.schema.cards).where(m.eq(m.schema.cards.ticketId, t.id));
    assert.equal(card.terminated, true);
  });

  test("CR sebelum Under Development tidak punya Tutup CR, Batalkan tanpa potong kredit", async () => {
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
    // Tiket non-CR yang masih terbuka: di tiket CR, developer (mandays) & L4 (sengketa) ikut menulis di Diskusi.
    const t = rows.find((r) => !["CLOSED", "CANCELLED", "TERMINATED", "DRAFT"].includes(r.status) && r.classification !== "CR");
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
