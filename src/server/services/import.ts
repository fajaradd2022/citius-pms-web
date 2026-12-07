import ExcelJS from "exceljs";
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db, schema, type Tx, outer } from "@/server/db";
import type { Classification, Priority, TicketStatus, Urgency } from "@/server/db/schema";
import { audit } from "@/server/audit";
import { actorOf, can, isCustomer, requirePermission, type Viewer } from "@/server/access";
import { AppError, ForbiddenError, NotFoundError, assert } from "@/server/errors";
import { notify } from "@/server/notify";
import { getSetting } from "@/server/settings";
import { createCardForTicket } from "@/server/services/board";
import { defaultCustomerOrg } from "@/server/services/credit";
import { startTimer } from "@/server/services/sla";
import { nextTicketNumber } from "@/server/services/ticket-core";
import { ensureBugCard } from "@/server/services/tickets";
import { dayMinutes, loadCalendar } from "@/server/work-calendar";

/** Import tiket massal - Excel saja (PRD §7.8). */

export const MAX_ROWS = 1000;
export const MAX_BYTES = 5 * 1024 * 1024;

export type Audience = "team" | "customer";

type ColDef = { key: string; header: string; required?: boolean; width: number; note?: string };

const TEAM_COLUMNS: ColDef[] = [
  { key: "legacyNumber", header: "No. Tiket Lama", width: 16 },
  { key: "date", header: "Tgl Lapor", width: 12, note: "DD-MM-YYYY" },
  { key: "time", header: "Jam Lapor", width: 10, note: "HH:mm" },
  { key: "reporter", header: "Pelapor", required: true, width: 22, note: "username / no. WA" },
  { key: "module", header: "Modul", required: true, width: 16 },
  { key: "title", header: "Judul Tiket", required: true, width: 36 },
  { key: "description", header: "Deskripsi Masalah", required: true, width: 40 },
  { key: "expected", header: "Hasil yang Diharapkan", width: 36, note: "wajib kecuali Pertanyaan" },
  { key: "classification", header: "Klasifikasi", width: 14, note: "Pertanyaan / Data Master / Bug / CR" },
  { key: "status", header: "Status Tiket", width: 20, note: "Diterima / Sedang Ditinjau / Under Development / Siap Dicek (UAT) / Selesai / Dibatalkan" },
  { key: "priority", header: "Prioritas", width: 12, note: "Kritis / Tinggi / Normal" },
  { key: "baselineRef", header: "Acuan Baseline / CR", width: 24 },
  { key: "followUp", header: "Catatan Tindak Lanjut", width: 30 },
  { key: "analysis", header: "Analisis Developer", width: 30 },
];

const CUSTOMER_COLUMNS: ColDef[] = [
  { key: "reporter", header: "Pelapor", required: true, width: 22, note: "username / no. WA" },
  { key: "module", header: "Modul", required: true, width: 16 },
  { key: "type", header: "Jenis", required: true, width: 22, note: "Ada error / Minta perubahan / Tanya" },
  { key: "title", header: "Judul Tiket", required: true, width: 36 },
  { key: "description", header: "Deskripsi Masalah", required: true, width: 40 },
  { key: "expected", header: "Hasil yang Diharapkan", width: 36, note: "wajib kecuali Tanya" },
  { key: "urgency", header: "Urgensi", width: 14, note: "Mendesak / Normal / Tidak mendesak" },
];

export const columnsFor = (a: Audience) => (a === "team" ? TEAM_COLUMNS : CUSTOMER_COLUMNS);

export type ImportRow = Record<string, string>;
export type ValidatedRow = {
  index: number;
  values: ImportRow;
  errors: Record<string, string>;
  warnings: Record<string, string>;
  state: "valid" | "warning" | "error";
};

const STATUS_MAP: Record<string, TicketStatus> = {
  diterima: "NEW",
  "sedang ditinjau": "TRIAGE",
  "under development": "IN_DEVELOPMENT",
  "siap dicek (uat)": "UAT",
  "siap dicek": "UAT",
  uat: "UAT",
  selesai: "CLOSED",
  dibatalkan: "CANCELLED",
};
const CLASS_MAP: Record<string, Classification> = { pertanyaan: "QUESTION", "data master": "DATA_MASTER", bug: "BUG", cr: "CR" };
const PRIORITY_MAP: Record<string, Priority> = { kritis: "CRITICAL", tinggi: "HIGH", normal: "NORMAL" };
const URGENCY_MAP: Record<string, Urgency> = { mendesak: "URGENT", normal: "NORMAL", "tidak mendesak": "LOW" };
const TYPE_MAP: Record<string, "BUG" | "CR" | "QUESTION"> = {
  "ada error": "BUG",
  "ada error / tidak jalan": "BUG",
  bug: "BUG",
  "minta perubahan": "CR",
  "minta perubahan / tambahan": "CR",
  cr: "CR",
  tanya: "QUESTION",
  "tanya / minta panduan": "QUESTION",
  pertanyaan: "QUESTION",
};

export function assertImportAccess(v: Viewer, audience: Audience) {
  requirePermission(v, "ticket_import", "create");
  if (audience === "team" && isCustomer(v)) throw new ForbiddenError();
}

/** Template resmi (tombol "Unduh Template"). */
export async function buildTemplate(audience: Audience): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Tiket");
  const cols = columnsFor(audience);
  ws.columns = cols.map((c) => ({ header: c.required ? `${c.header} *` : c.header, key: c.key, width: c.width }));
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDC2626" } };
  cols.forEach((c, i) => {
    if (c.note) ws.getCell(1, i + 1).note = c.note;
  });
  ws.views = [{ state: "frozen", ySplit: 1 }];
  const mods = await db.select({ name: schema.modules.name }).from(schema.modules).where(eq(schema.modules.isActive, true));
  const ref = wb.addWorksheet("Daftar Modul");
  ref.columns = [{ header: "Modul", key: "m", width: 24 }];
  mods.forEach((m) => ref.addRow({ m: m.name }));
  return Buffer.from(await wb.xlsx.writeBuffer());
}

function cellText(v: ExcelJS.CellValue): string {
  if (v == null) return "";
  if (v instanceof Date) {
    const d = v;
    return `${String(d.getUTCDate()).padStart(2, "0")}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${d.getUTCFullYear()}`;
  }
  if (typeof v === "object") {
    if ("text" in v && typeof v.text === "string") return v.text;
    if ("richText" in v) return v.richText.map((r) => r.text).join("");
    if ("result" in v) return cellText(v.result as ExcelJS.CellValue);
  }
  return String(v).trim();
}

/** Baca file .xlsx → baris mentah (kolom dicocokkan dari judul header). */
export async function parseWorkbook(buf: ArrayBuffer | Buffer, audience: Audience): Promise<ImportRow[]> {
  assert(buf.byteLength <= MAX_BYTES, "Ukuran file maksimal 5 MB.");
  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load(buf as ArrayBuffer);
  } catch {
    throw new AppError("File harus berformat Excel (.xlsx) dari template resmi.");
  }
  const ws = wb.worksheets[0];
  if (!ws) throw new AppError("Sheet tiket tidak ditemukan.");
  const cols = columnsFor(audience);
  const headerRow = ws.getRow(1);
  const map = new Map<number, string>();
  headerRow.eachCell((cell, col) => {
    const h = cellText(cell.value).replace(/\*$/, "").trim().toLowerCase();
    const def = cols.find((c) => c.header.toLowerCase() === h);
    if (def) map.set(col, def.key);
  });
  const missing = cols.filter((c) => c.required && ![...map.values()].includes(c.key));
  if (missing.length) throw new AppError(`Kolom wajib tidak ada: ${missing.map((m) => m.header).join(", ")}. Gunakan template resmi.`);
  const rows: ImportRow[] = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const r: ImportRow = {};
    map.forEach((key, col) => (r[key] = cellText(row.getCell(col).value)));
    if (Object.values(r).some((x) => x !== "")) rows.push(r);
  });
  assert(rows.length > 0, "File tidak berisi baris tiket.");
  assert(rows.length <= MAX_ROWS, `Maksimal ${MAX_ROWS} baris per file (file ini ${rows.length} baris).`);
  return rows;
}

function parseWhen(date: string, time: string, now: Date): Date | "invalid" | null {
  if (!date && !time) return null;
  const m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(date || "");
  const t = /^(\d{1,2})[:.](\d{2})$/.exec(time || "00:00");
  if (!m || !t) return "invalid";
  const d = new Date(`${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}T${t[1].padStart(2, "0")}:${t[2]}:00+07:00`);
  if (Number.isNaN(d.getTime())) return "invalid";
  return d > now ? "invalid" : d;
}

/** Validasi per sel: hijau (valid) / kuning (peringatan) / merah (error) - PRD §7.8 langkah 3. */
export async function validateRows(v: Viewer, rows: ImportRow[], audience: Audience): Promise<ValidatedRow[]> {
  assertImportAccess(v, audience);
  assert(rows.length <= MAX_ROWS, `Maksimal ${MAX_ROWS} baris.`);
  const cols = columnsFor(audience);
  const mods = await db.select({ id: schema.modules.id, name: schema.modules.name }).from(schema.modules).where(eq(schema.modules.isActive, true));
  const users = await db.select({ id: schema.users.id, username: schema.users.username, wa: schema.users.waNumber, email: schema.users.email, orgId: schema.users.orgId, name: schema.users.name }).from(schema.users);
  const legacy = rows.map((r) => r.legacyNumber).filter(Boolean);
  const existingLegacy = legacy.length
    ? new Set((await db.select({ l: schema.tickets.legacyNumber }).from(schema.tickets).where(and(inArray(schema.tickets.legacyNumber, legacy), isNull(schema.tickets.deletedAt)))).map((r) => r.l))
    : new Set<string | null>();
  const now = new Date();

  return rows.map((values, index) => {
    const errors: Record<string, string> = {};
    const warnings: Record<string, string> = {};
    for (const c of cols) if (c.required && !values[c.key]?.trim()) errors[c.key] = "Wajib diisi";

    if (values.module && !mods.some((m) => m.name.toLowerCase() === values.module.trim().toLowerCase())) errors.module = "Modul tidak ada di master";
    if (values.title && values.title.length > 100) errors.title = "Maks. 100 karakter";

    const rep = values.reporter?.trim().toLowerCase();
    if (rep) {
      const u = users.find((x) => x.username === rep || x.email === rep || (x.wa && x.wa === rep.replace(/\D/g, "").replace(/^0/, "62")));
      if (!u) {
        if (audience === "customer") errors.reporter = "Pelapor harus user organisasi Anda";
        else warnings.reporter = "Tidak cocok dengan user – disimpan sebagai Pelapor (eksternal)";
      } else if (audience === "customer" && u.orgId !== v.orgId) errors.reporter = "Pelapor harus user organisasi Anda";
    }

    if (audience === "team") {
      if (values.legacyNumber) {
        if (existingLegacy.has(values.legacyNumber)) errors.legacyNumber = "Sudah ada di database";
        else if (rows.findIndex((r) => r.legacyNumber === values.legacyNumber) !== index) errors.legacyNumber = "Duplikat di file";
      }
      const when = parseWhen(values.date ?? "", values.time ?? "", now);
      if (when === "invalid") errors.date = "Format DD-MM-YYYY / HH:mm, tidak boleh di masa depan";
      const cls = values.classification ? CLASS_MAP[values.classification.toLowerCase()] : undefined;
      if (values.classification && !cls) errors.classification = "Pertanyaan / Data Master / Bug / CR";
      if (values.status) {
        const st = STATUS_MAP[values.status.toLowerCase()];
        if (!st) errors.status = /ruang lingkup|persetujuan|penawaran|mou/i.test(values.status) ? "Status ruang lingkup tidak bisa diimport – ruang lingkup CR wajib diajukan & disetujui di sistem" : "Status tidak dikenal";
        else if ((st === "IN_DEVELOPMENT" || st === "UAT") && cls !== "BUG" && cls !== "CR") warnings.status = "Isi Klasifikasi Bug/CR agar kartu Kanban dibuat";
      }
      if (values.priority && !PRIORITY_MAP[values.priority.toLowerCase()]) errors.priority = "Kritis / Tinggi / Normal";
      if (!values.expected?.trim() && cls !== "QUESTION") errors.expected = "Wajib (kecuali Pertanyaan)";
    } else {
      const type = values.type ? TYPE_MAP[values.type.toLowerCase()] : undefined;
      if (values.type && !type) errors.type = "Ada error / Minta perubahan / Tanya";
      if (values.urgency && !URGENCY_MAP[values.urgency.toLowerCase()]) errors.urgency = "Mendesak / Normal / Tidak mendesak";
      if (!values.expected?.trim() && type !== "QUESTION") errors.expected = "Wajib (kecuali Tanya)";
    }
    const state = Object.keys(errors).length ? "error" : Object.keys(warnings).length ? "warning" : "valid";
    return { index, values, errors, warnings, state };
  });
}

/** Import baris valid; nomor baru urut Tgl Lapor terlama (PRD §7.8). */
export async function commitImport(v: Viewer, input: { rows: ImportRow[]; audience: Audience; fileName: string; notifyGroup?: boolean; createCards?: boolean }) {
  const validated = await validateRows(v, input.rows, input.audience);
  const ok = validated.filter((r) => r.state !== "error");
  const failed = validated.filter((r) => r.state === "error");
  assert(ok.length > 0, "Tidak ada baris valid untuk diimport.");
  const customer = input.audience === "customer";
  const createCards = !customer && (input.createCards ?? true);

  const mods = await db.select({ id: schema.modules.id, name: schema.modules.name }).from(schema.modules);
  const users = await db.select({ id: schema.users.id, username: schema.users.username, wa: schema.users.waNumber, email: schema.users.email, orgId: schema.users.orgId }).from(schema.users);
  const now = new Date();
  const prepared = ok
    .map((r) => {
      const when = customer ? null : parseWhen(r.values.date ?? "", r.values.time ?? "", now);
      return { r, reportedAt: when instanceof Date ? when : now };
    })
    .sort((a, b) => a.reportedAt.getTime() - b.reportedAt.getTime() || a.r.index - b.r.index);

  return db.transaction(async (tx) => {
    const actor = actorOf(v);
    const orgDefault = customer ? v.orgId : await defaultCustomerOrg(tx);
    const [batch] = await tx
      .insert(schema.importBatches)
      .values({ orgId: orgDefault, fileName: input.fileName, uploadedBy: v.id, totalRows: validated.length, successRows: ok.length, failedRows: failed.length, options: { notifyGroup: customer || !!input.notifyGroup, createCards, audience: input.audience } })
      .returning();
    const sla = await getSetting("sla", tx);
    const cal = await loadCalendar(tx);

    for (const { r, reportedAt } of prepared) {
      const val = r.values;
      const mod = mods.find((m) => m.name.toLowerCase() === val.module.trim().toLowerCase())!;
      const rep = val.reporter.trim().toLowerCase();
      const user = users.find((x) => x.username === rep || x.email === rep || (x.wa && x.wa === rep.replace(/\D/g, "").replace(/^0/, "62")));
      const classification = customer ? null : val.classification ? CLASS_MAP[val.classification.toLowerCase()] : null;
      const status: TicketStatus = customer ? "NEW" : val.status ? STATUS_MAP[val.status.toLowerCase()] : "NEW";
      const final = status === "CLOSED" || status === "CANCELLED";
      const [t] = await tx
        .insert(schema.tickets)
        .values({
          number: await nextTicketNumber(tx, reportedAt),
          orgId: user?.orgId ?? orgDefault,
          reporterId: user?.id ?? null,
          reporterName: user ? null : `${val.reporter} (eksternal)`,
          moduleId: mod.id,
          reportedAt,
          title: val.title.trim().slice(0, 100),
          description: val.description,
          expectedResult: val.expected ?? "",
          typeSuggested: customer ? TYPE_MAP[val.type.toLowerCase()] : classification === "BUG" ? "BUG" : classification === "CR" ? "CR" : classification === "QUESTION" ? "QUESTION" : null,
          urgency: customer && val.urgency ? URGENCY_MAP[val.urgency.toLowerCase()] : "NORMAL",
          priority: !customer && val.priority ? PRIORITY_MAP[val.priority.toLowerCase()] : "NORMAL",
          classification,
          classificationStage: classification ? "initial" : null,
          status,
          baselineRef: customer ? null : val.baselineRef || null,
          followUpNote: customer ? "Tiket diterima (import)" : val.followUp || "Tiket hasil import",
          developerAnalysis: customer ? null : val.analysis || null,
          responseStatus: status === "NEW" ? "PENDING" : "ON_TIME",
          respondedAt: status === "NEW" ? null : now,
          closedAt: final ? now : null,
          legacyNumber: customer ? null : val.legacyNumber || null,
          importBatchId: batch.id,
          updatedBy: v.id,
        })
        .returning();
      await tx.insert(schema.ticketEvents).values({ ticketId: t.id, actorId: v.id, fromStatus: null, toStatus: status, note: `Import batch #${batch.id}` });
      // SLA tiket aktif dihitung sejak waktu import, bukan Tgl Lapor lama (PRD §7.8).
      if (status === "NEW") {
        await startTimer(tx, t.id, "response", sla.responseMinutes, cal, now);
        await startTimer(tx, t.id, "classify", Math.round(sla.classifyDays * dayMinutes(cal)), cal, now);
      }
      if (status === "UAT") await startTimer(tx, t.id, "uat", Math.round(sla.uatDays * dayMinutes(cal)), cal, now);
      if (createCards && (classification === "BUG" || classification === "CR") && (status === "IN_DEVELOPMENT" || status === "UAT")) {
        if (classification === "BUG" && status === "IN_DEVELOPMENT") await ensureBugCard(tx, t, actor);
        else await createCardForTicket(tx, t, actor);
      }
    }
    await audit(tx, actor, { module: "Import", entity: "import_batch", entityId: batch.id, action: "create", newValue: { file: input.fileName, success: ok.length, failed: failed.length, audience: input.audience } });
    // Tidak ada WA per tiket; opsional 1 ringkasan ke grup (otomatis untuk import customer).
    if (customer || input.notifyGroup) {
      await notify(tx, "import_done", { to: [{ group: true }], vars: { jumlah: ok.length, pengimport: v.name }, link: "/tiket" });
    }
    // Pengimport cukup notifikasi in-app (PRD §10.2 no. 21) - bukan WA japri.
    await notify(tx, "import_done", { to: [{ userId: v.id }], vars: { jumlah: ok.length, pengimport: v.name }, link: "/tiket", inAppOnly: true });
    return { batchId: batch.id, success: ok.length, failed: failed.map((f) => ({ ...f.values, reason: Object.entries(f.errors).map(([k, m]) => `${k}: ${m}`).join("; ") })) };
  });
}

/** File Excel baris gagal + kolom "Alasan Gagal". */
export async function buildFailedRowsFile(audience: Audience, failed: (ImportRow & { reason: string })[]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Baris Gagal");
  const cols = columnsFor(audience);
  ws.columns = [...cols.map((c) => ({ header: c.header, key: c.key, width: c.width })), { header: "Alasan Gagal", key: "reason", width: 50 }];
  ws.getRow(1).font = { bold: true };
  failed.forEach((f) => ws.addRow(f));
  return Buffer.from(await wb.xlsx.writeBuffer());
}

export async function listBatches(v: Viewer) {
  requirePermission(v, "ticket_import", "view");
  return db
    .select({ batch: schema.importBatches, by: schema.users.name })
    .from(schema.importBatches)
    .innerJoin(schema.users, eq(schema.users.id, schema.importBatches.uploadedBy))
    .where(isCustomer(v) ? eq(schema.importBatches.orgId, v.orgId) : undefined)
    .orderBy(desc(schema.importBatches.createdAt))
    .limit(50);
}

/** Batalkan batch ≤ 24 jam selama tiketnya belum diproses lanjut (soft delete; nomor tidak dipakai ulang). */
export async function cancelBatch(v: Viewer, batchId: number) {
  return db.transaction(async (tx: Tx) => {
    const [b] = await tx.select().from(schema.importBatches).where(eq(schema.importBatches.id, batchId)).for("update");
    if (!b) throw new NotFoundError();
    if (b.uploadedBy !== v.id && !can(v, "ticket_import", "delete")) throw new ForbiddenError();
    if (b.status === "cancelled") throw new AppError("Batch sudah dibatalkan.", 409);
    if (Date.now() - b.createdAt.getTime() > 24 * 3600_000) throw new AppError("Batch hanya bisa dibatalkan dalam 24 jam.", 409);
    const [{ processed }] = await tx
      .select({
        processed: sql<number>`count(*)::int`,
      })
      .from(schema.tickets)
      .where(
        and(
          eq(schema.tickets.importBatchId, batchId),
          sql`(exists (select 1 from ${schema.ticketEvents} e where e.ticket_id = ${outer("tickets")} and e.note not like 'Import batch%')
            or exists (select 1 from ${schema.ticketMessages} m where m.ticket_id = ${outer("tickets")}))`,
        ),
      );
    if (processed > 0) throw new AppError(`${processed} tiket dari batch ini sudah diproses lanjut – batch tidak bisa dibatalkan.`, 409);
    const ids = (await tx.select({ id: schema.tickets.id }).from(schema.tickets).where(eq(schema.tickets.importBatchId, batchId))).map((r) => r.id);
    if (ids.length) {
      await tx.update(schema.tickets).set({ deletedAt: new Date() }).where(inArray(schema.tickets.id, ids));
      await tx.update(schema.slaTimers).set({ completedAt: new Date() }).where(inArray(schema.slaTimers.ticketId, ids));
      await tx.delete(schema.cards).where(inArray(schema.cards.ticketId, ids));
    }
    await tx.update(schema.importBatches).set({ status: "cancelled", cancelledAt: new Date() }).where(eq(schema.importBatches.id, batchId));
    await audit(tx, actorOf(v), { module: "Import", entity: "import_batch", entityId: batchId, action: "delete", newValue: { cancelledTickets: ids.length } });
    return { cancelled: ids.length };
  });
}
