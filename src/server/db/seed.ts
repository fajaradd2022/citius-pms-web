/**
 * `npm run db:seed` - isi database dengan data awal + data contoh yang konsisten dengan mockup
 * (PRD §19 keputusan 06-12-2026). Data contoh dibentuk lewat service sungguhan sebagai persona
 * masing-masing, sehingga timeline, SLA, kartu, ledger kredit, dan audit log ikut terisi.
 *
 * PERINGATAN: menghapus seluruh isi database.
 */
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { hashPassword } from "better-auth/crypto";
import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { loadViewer, type Viewer } from "@/server/access";
import { NOTIFY_EVENTS, type NotifyEvent } from "@/server/notify-templates";
import { createUser, ensureSystemRoles } from "@/server/services/admin";
import { createInternalCard, getBoard, moveCard, setAssignees } from "@/server/services/board";
import { currentPeriod } from "@/server/services/credit";
import { createRelease, publishRelease } from "@/server/services/release";
import { decideScope, saveScopeDraft, setMandays, submitScope } from "@/server/services/scope";
import { classify, createTicket, decide, escalate, requestInfo, respond, uatAccept } from "@/server/services/tickets";

const PASSWORD = "citius123";

export const MODULES: [string, string[]][] = [
  ["SLP", ["slp", "saldo leave", "cuti tahunan", "sisa cuti"]],
  ["Leave Permit", ["leave permit", "izin", "ijin", "cuti", "leave"]],
  ["Overtime", ["overtime", "lembur", "spl"]],
  ["Car Request", ["car request", "mobil", "kendaraan", "driver"]],
  ["Medical", ["medical", "klaim", "kacamata", "rawat jalan", "berobat"]],
  ["Training", ["training", "pelatihan", "sertifikat"]],
  ["ATK", ["atk", "consumable", "alat tulis", "stok"]],
  ["Canteen", ["canteen", "kantin", "makan", "menu"]],
  ["Helpdesk IT", ["helpdesk", "it support", "email notifikasi"]],
  ["Website", ["website", "web", "beranda", "banner", "portal"]],
  // Kata umum seperti "approval" sengaja tidak dipakai: "rubah flow approval SLP" harus terdeteksi SLP (PRD §16).
  ["Workflow Approval", ["workflow", "workflow approval", "alur persetujuan umum"]],
];

export const HOLIDAYS: [string, string][] = [
  ["2026-12-25", "Hari Raya Natal"],
  ["2026-12-26", "Cuti Bersama Natal"],
  ["2027-01-01", "Tahun Baru 2027 Masehi"],
  ["2027-02-06", "Tahun Baru Imlek"],
  ["2027-03-10", "Hari Raya Nyepi"],
  ["2027-03-26", "Wafat Yesus Kristus"],
  ["2027-05-01", "Hari Buruh Internasional"],
  ["2027-08-17", "Hari Kemerdekaan RI"],
];

async function reset() {
  const tables = await db.execute<{ tablename: string }>(sql`select tablename from pg_tables where schemaname = 'public' and tablename <> '__drizzle_migrations'`);
  const names = tables.map((t) => `"${t.tablename}"`).join(", ");
  if (names) await db.execute(sql.raw(`truncate ${names} restart identity cascade`));
}

/** Super Admin pertama dibuat langsung (belum ada pelaku untuk audit); user lain dibuat atas namanya. */
async function bootstrapAdmin(orgId: number, roleId: number): Promise<string> {
  const id = randomUUID();
  await db.insert(schema.users).values({ id, name: "Super Admin Citius", email: "admin@pms.local", username: "admin", displayUsername: "admin", orgId, roleId, jobTitle: "Super Admin", waNumber: "6281100000001" });
  await db.insert(schema.accounts).values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: await hashPassword(PASSWORD) });
  return id;
}

async function setCounter(key: "ticket", value: number) {
  await db.insert(schema.counters).values({ key, value }).onConflictDoUpdate({ target: schema.counters.key, set: { value } });
}

/**
 * Data dasar yang wajib ada sebelum aplikasi dipakai (dipakai seed demo & bootstrap produksi):
 * organisasi Citius (vendor) + customer, role sistem, modul & kata kunci, hari libur, template WA, board Kanban.
 */
export async function createMasterData(customer: { name: string; shortName: string }) {
  const [cust] = await db.insert(schema.organizations).values({ name: customer.name, shortName: customer.shortName, type: "customer" }).returning();
  const [vendor] = await db.insert(schema.organizations).values({ name: "PT Citius Solusi Indonesia", shortName: "Citius", type: "vendor" }).returning();
  const roles = await db.transaction((tx) => ensureSystemRoles(tx));

  await db.insert(schema.modules).values(MODULES.map(([name, keywords], i) => ({ name, keywords, position: i + 1 })));
  await db.insert(schema.holidays).values(HOLIDAYS.map(([date, name]) => ({ date, name })));
  await db.insert(schema.waTemplates).values(
    (Object.keys(NOTIFY_EVENTS) as NotifyEvent[]).flatMap((event) => [
      { event, lang: "id" as const, name: NOTIFY_EVENTS[event].name, body: NOTIFY_EVENTS[event].id },
      { event, lang: "en" as const, name: NOTIFY_EVENTS[event].name, body: NOTIFY_EVENTS[event].en },
    ]),
  );
  const [board] = await db.insert(schema.boards).values({ id: 1, name: `Board Intraweb ${customer.shortName}` }).returning();
  await db.insert(schema.boardColumns).values([
    { boardId: board.id, name: "To Do", position: 0, systemKey: "todo" },
    { boardId: board.id, name: "In Progress", position: 1 },
    { boardId: board.id, name: "Review / Testing", position: 2 },
    { boardId: board.id, name: "Siap UAT", position: 3, systemKey: "uat" },
    { boardId: board.id, name: "Done", position: 4, systemKey: "done" },
  ]);
  return { customer: cust, vendor, roles };
}

export async function seed() {
  console.log("• Reset database");
  await reset();

  const { customer: dssp, vendor: citius, roles } = await createMasterData({ name: "PT DSSP Power Sumsel", shortName: "DSSP" });

  console.log("• User (password semua akun demo: citius123)");
  const adminId = await bootstrapAdmin(citius.id, roles.super_admin);
  const boot = (await loadViewer(adminId))!;
  const mk =(username: string, name: string, org: number, role: number, extra: { level?: "L1" | "L2" | "L3" | "L4"; jobTitle?: string; wa?: string } = {}) =>
    createUser(boot, { username, name, orgId: org, roleId: role, level: extra.level ?? null, jobTitle: extra.jobTitle ?? "", waNumber: extra.wa ?? null, password: PASSWORD });
  const ids = {
    admin: adminId,
    reza: await mk("reza", "Reza Pratama", citius.id, roles.l1, { level: "L1", jobTitle: "Tim Operation", wa: "6281100000011" }),
    maya: await mk("maya", "Maya Anggraini", citius.id, roles.l1, { level: "L1", jobTitle: "Tim Operation", wa: "6281100000012" }),
    sari: await mk("sari", "Sari Wulandari", citius.id, roles.l2, { level: "L2", jobTitle: "Project Supervisor", wa: "6281100000021" }),
    dimas: await mk("dimas", "Dimas Saputra", citius.id, roles.l3, { level: "L3", jobTitle: "Senior Developer", wa: "6281100000031" }),
    fajar: await mk("fajar", "Fajar Nugroho", citius.id, roles.l3, { level: "L3", jobTitle: "Developer", wa: "6281100000032" }),
    hendra: await mk("hendra", "Hendra Gunawan", citius.id, roles.l4, { level: "L4", jobTitle: "Project Manager", wa: "6281100000041" }),
    budi: await mk("budi.s", "Budi Santoso", dssp.id, roles.approver, { jobTitle: "IT Manager", wa: "6281200001001" }),
    andi: await mk("andi.w", "Andi Wijaya", dssp.id, roles.approver, { jobTitle: "HRGA Manager", wa: "6281200001002" }),
    rina: await mk("rina.o", "Rina Oktavia", dssp.id, roles.pic, { jobTitle: "HR Staff", wa: "6281200004411" }),
    dewi: await mk("dewi.l", "Dewi Lestari", dssp.id, roles.pic, { jobTitle: "GA Staff – Kantin", wa: "6281200001004" }),
  };
  await db.update(schema.users).set({ waVerifiedAt: new Date() });
  const V = async (id: string) => (await loadViewer(id))!;
  const [budi, andi, rina, dewi, reza, sari, dimas] = await Promise.all([ids.budi, ids.andi, ids.rina, ids.dewi, ids.reza, ids.sari, ids.dimas].map(V));
  const modId = Object.fromEntries((await db.select().from(schema.modules)).map((m) => [m.name, m.id]));

  console.log("• Kredit periode berjalan");
  await db.transaction((tx) => currentPeriod(tx, dssp.id));

  console.log("• Tiket contoh");
  type T = { n: number; by: Viewer; module: string; type: "BUG" | "CR" | "QUESTION"; title: string; description: string; expected: string; at: string };
  const create = async (t: T) => {
    await setCounter("ticket", t.n - 1);
    const row = await createTicket(t.by, { moduleId: modId[t.module], type: t.type, title: t.title, description: t.description, expectedResult: t.expected });
    await db.update(schema.tickets).set({ reportedAt: new Date(`${t.at}:00+07:00`) }).where(eq(schema.tickets.id, row.id));
    return row;
  };
  const toAnalysis = async (id: number, priority: "CRITICAL" | "HIGH" | "NORMAL" = "NORMAL") => {
    await respond(reza, id, { priority, note: "Tiket diterima, kami cek dulu terhadap Baseline v1.0." });
    await escalate(reza, id, "Perlu analisis SPV");
  };
  const toCardColumn = async (ticketId: number, columnName: string, uatNote?: string) => {
    const b = await getBoard(sari);
    const col = b.columns.find((c) => c.name === columnName)!;
    const [k] = await db.select({ id: schema.cards.id }).from(schema.cards).where(eq(schema.cards.ticketId, ticketId));
    await moveCard(sari, { cardId: k.id, toColumnId: col.id, uatNote });
    return k.id;
  };
  const assign = async (ticketId: number, userIds: string[]) => {
    const [k] = await db.select({ id: schema.cards.id }).from(schema.cards).where(eq(schema.cards.ticketId, ticketId));
    await setAssignees(sari, k.id, userIds);
  };
  /** Ruang lingkup CR di tiket (PRD v1.7 §11.1–11.2): L2 ajukan → DSSP setujui → L3 isi mandays & jadwal. */
  const scope = async (ticketId: number, inScope: string[], opts: { outOfScope?: string[]; approveBy?: Viewer; mandays?: { md: number; start: string; end: string } } = {}) => {
    await submitScope(sari, ticketId, { inScope, outOfScope: opts.outOfScope ?? [] });
    if (!opts.approveBy) return;
    await decideScope(opts.approveBy, ticketId, { decision: "approve" });
    if (opts.mandays) await setMandays(dimas, ticketId, { mandays: opts.mandays.md, scheduleStart: opts.mandays.start, scheduleEnd: opts.mandays.end });
  };

  // --- Sudah rilis di v1.1 -------------------------------------------------
  const t2 = await create({ n: 2, by: budi, module: "ATK", type: "BUG", title: "Stok ATK tidak berkurang setelah approval", description: "Stok tidak terpotong setelah pengajuan ATK disetujui.", expected: "Stok terpotong otomatis saat approval.", at: "2026-12-01T08:20" });
  await toAnalysis(t2.id, "HIGH");
  await decide(sari, t2.id, { classification: "BUG", baselineRef: "Baseline v1.0 – ATK §2" });
  await assign(t2.id, [ids.fajar]);
  await toCardColumn(t2.id, "Siap UAT", "Pemotongan stok dipindah ke event approval final. Cek: ajukan ATK → approve → stok berkurang.");
  await uatAccept(budi, t2.id);

  const t4 = await create({ n: 4, by: budi, module: "Website", type: "CR", title: "Update banner halaman beranda", description: "Banner beranda perlu diganti untuk pengumuman HR.", expected: "Banner baru + link pengumuman.", at: "2026-12-01T09:15" });
  await toAnalysis(t4.id);
  await decide(sari, t4.id, { classification: "CR" });
  await scope(t4.id, ["Ganti banner beranda", "Tautan banner ke halaman pengumuman HR"], { approveBy: budi, mandays: { md: 1, start: "2026-12-02", end: "2026-12-03" } });
  await assign(t4.id, [ids.fajar]);
  await toCardColumn(t4.id, "Siap UAT", "Banner baru tampil di beranda, klik banner membuka halaman pengumuman HR.");
  await uatAccept(budi, t4.id);

  const rel = await createRelease(sari, { version: "v1.1", summary: "Perbaikan stok ATK & banner beranda baru.", ticketIds: [t2.id, t4.id] });
  await publishRelease(sari, rel.id, { deployedConfirmed: true });
  await db.update(schema.releases).set({ publishedAt: new Date("2026-12-03T16:30:00+07:00"), releaseDate: "2026-12-03" }).where(eq(schema.releases.id, rel.id));

  // --- CR disetujui Budi, mandays dari developer (2 md + 2 md) = C-2612/0006 + C-2612/0014 -----
  const t6 = await create({ n: 6, by: rina, module: "Overtime", type: "CR", title: "Batasi jam lembur maksimal 56 jam per bulan", description: "Form Overtime belum membatasi total jam lembur per bulan.", expected: "Pengajuan ditolak bila total jam lembur bulan berjalan > 56 jam.", at: "2026-12-02T10:05" });
  const t14 = await create({ n: 14, by: budi, module: "SLP", type: "CR", title: "SLP – Ubah flow approval SLP", description: "rubah flow approval SLP. Saat ini approval SLP langsung ke HR tanpa atasan & Dept Head.", expected: "atasan langsung → dept head → HR", at: "2026-12-03T08:51" });
  for (const t of [t6, t14]) {
    await toAnalysis(t.id);
    await decide(sari, t.id, { classification: "CR", baselineRef: t.id === t14.id ? "Baseline v1.0 – SLP §3.2" : "Baseline v1.0 – Overtime §2.4" });
  }
  await scope(t6.id, ["Validasi total jam lembur per bulan di form pengajuan Overtime", "Validasi yang sama di API pengajuan Overtime"], { outOfScope: ["Perubahan laporan Overtime"], approveBy: budi, mandays: { md: 2, start: "2026-12-07", end: "2026-12-09" } });
  await scope(t14.id, ["Urutan approval SLP: atasan langsung → Dept Head → HR", "Notifikasi approval mengikuti urutan baru"], { outOfScope: ["Perubahan saldo SLP"], approveBy: budi, mandays: { md: 2, start: "2026-12-09", end: "2026-12-11" } });
  await assign(t6.id, [ids.fajar]);
  await assign(t14.id, [ids.dimas]);
  await toCardColumn(t14.id, "In Progress");

  // --- Bug Helpdesk: lolos UAT, menunggu rilis -------------------------------
  const t9 = await create({ n: 9, by: andi, module: "Helpdesk IT", type: "BUG", title: "Notifikasi email Helpdesk tidak terkirim", description: "Email notifikasi tiket Helpdesk tidak terkirim ke requester.", expected: "Email terkirim ke requester.", at: "2026-12-01T16:02" });
  await toAnalysis(t9.id, "HIGH");
  await decide(sari, t9.id, { classification: "BUG", baselineRef: "Baseline v1.0 – Helpdesk §5" });
  await assign(t9.id, [ids.dimas]);
  await toCardColumn(t9.id, "Siap UAT", "Konfigurasi SMTP diperbaiki. Cek: buat tiket Helpdesk → email masuk ke requester.");
  await uatAccept(andi, t9.id);

  // --- Ruang lingkup menunggu persetujuan (0018, 0026) & disetujui menunggu mandays L3 (0022) -------
  const t18 = await create({ n: 18, by: rina, module: "Overtime", type: "CR", title: "Tambah kolom NIK di laporan Overtime", description: "Laporan Overtime belum ada NIK, HR perlu untuk payroll.", expected: "Kolom NIK tampil di laporan & export Excel.", at: "2026-12-05T10:12" });
  const t22 = await create({ n: 22, by: andi, module: "Leave Permit", type: "CR", title: "Ubah aturan saldo Leave Permit", description: "Saldo Leave Permit belum pro-rata untuk karyawan baru.", expected: "Saldo dihitung pro-rata per bulan masuk kerja.", at: "2026-12-02T11:18" });
  const t26 = await create({ n: 26, by: rina, module: "SLP", type: "CR", title: "Tampilkan sisa saldo SLP di form pengajuan", description: "Karyawan tidak tahu sisa saldo SLP saat mengajukan.", expected: "Sisa saldo SLP tampil di atas form pengajuan.", at: "2026-12-04T09:30" });
  for (const t of [t18, t22, t26]) {
    await toAnalysis(t.id);
    await decide(sari, t.id, { classification: "CR" });
  }
  await scope(t18.id, ["Kolom NIK tampil di laporan Overtime (layar & export Excel)", "NIK diambil dari master karyawan"], { outOfScope: ["Perubahan format laporan lain"] });
  await scope(t22.id, ["Perhitungan saldo Leave Permit pro-rata untuk karyawan baru", "Saldo dihitung per bulan masuk kerja"], { approveBy: andi });
  await scope(t26.id, ["Sisa saldo SLP tampil di atas form pengajuan"]);

  // --- Bug Car Request di UAT ------------------------------------------------
  const t25 = await create({ n: 25, by: budi, module: "Car Request", type: "BUG", title: "Tombol Submit tidak bisa diklik di form Car Request", description: "Tombol Submit mati saat field opsional dikosongkan.", expected: "Pengajuan bisa disubmit.", at: "2026-12-04T15:22" });
  await toAnalysis(t25.id, "HIGH");
  await decide(sari, t25.id, { classification: "BUG", baselineRef: "Baseline v1.0 – Car Req §2.1" });
  await assign(t25.id, [ids.fajar]);
  await toCardColumn(t25.id, "Siap UAT", "Validasi field opsional diperbaiki. Cek: kosongkan field Catatan → Submit bisa diklik.");

  // --- Pertanyaan Medical: butuh info ----------------------------------------
  const t27 = await create({ n: 27, by: rina, module: "Medical", type: "QUESTION", title: "Cara input klaim kacamata di modul Medical", description: "Menu input klaim kacamata tidak ketemu.", expected: "", at: "2026-12-05T09:40" });
  await respond(reza, t27.id, { priority: "NORMAL" });
  await classify(reza, t27.id, "QUESTION");
  await requestInfo(reza, t27.id, "Mohon kirim screenshot form klaim yang Ibu buka, agar kami bisa arahkan menunya.");

  // --- Bug Training: sedang ditinjau -----------------------------------------
  const t29 = await create({ n: 29, by: budi, module: "Training", type: "BUG", title: "Error saat export sertifikat Training ke PDF", description: "Export sertifikat error 500 setelah loading lama.", expected: "Sertifikat bisa diunduh dalam format PDF.", at: "2026-12-05T13:05" });
  await respond(reza, t29.id, { priority: "HIGH", note: "Sedang dicek tim, update maks. sore ini." });
  await classify(reza, t29.id, "BUG");

  // --- Data Master Canteen: baru ---------------------------------------------
  await create({ n: 31, by: dewi, module: "Canteen", type: "CR", title: "Tambah menu vegetarian di master Canteen", description: "Menu vegetarian belum ada di pilihan.", expected: "Menu vegetarian tersedia di form pesanan.", at: "2026-12-05T14:30" });

  // --- Penyusunan ruang lingkup: 0033 (draft tersimpan) & 0035 (belum disusun) -----------
  const t33 = await create({ n: 33, by: andi, module: "Training", type: "CR", title: "Tambah filter departemen di laporan Training", description: "Laporan Training belum bisa difilter per departemen.", expected: "Filter departemen di laporan Training & export.", at: "2026-12-05T15:10" });
  const t35 = await create({ n: 35, by: rina, module: "Medical", type: "CR", title: "Notifikasi email saat klaim Medical disetujui", description: "Karyawan tidak tahu klaimnya sudah disetujui.", expected: "Email otomatis ke karyawan saat klaim disetujui.", at: "2026-12-05T16:20" });
  for (const t of [t33, t35]) {
    await toAnalysis(t.id);
    await decide(sari, t.id, { classification: "CR" });
  }
  await saveScopeDraft(sari, t33.id, { inScope: ["Filter departemen di laporan Training", "Filter ikut ke export Excel"], outOfScope: [] });

  // --- Kartu internal --------------------------------------------------------
  const internal = await createInternalCard(sari, { title: "Backup bulanan database Intraweb", description: "Backup & uji restore database production.", dueDate: "2026-12-10" });
  await setAssignees(sari, internal.id, [ids.dimas]);

  await setCounter("ticket", 35);
  // Pesan WA hasil seed tidak dikirim (agar tidak membanjiri nomor demo).
  await db.delete(schema.waOutbox);
  console.log("✓ Seed selesai. Login: admin / reza / sari / dimas / hendra / budi.s / andi.w / rina.o / dewi.l – password: citius123");
}

// Dijalankan langsung (`npm run db:seed`), bukan diimpor tes.
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  seed()
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
