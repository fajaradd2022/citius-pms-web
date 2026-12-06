import "server-only";
import ExcelJS from "exceljs";
import { isCustomer, requirePermission, type Viewer } from "@/server/access";
import { AppError, ForbiddenError } from "@/server/errors";
import { listAuditLogs, listModules, listUsers } from "@/server/services/admin";
import { listApiKeys } from "@/server/services/integrations";
import { getBoard } from "@/server/services/board";
import { listLedger } from "@/server/services/credit";
import { listMous } from "@/server/services/mou";
import { listReleases } from "@/server/services/release";
import { monthlyReport, myTasks, teamSlaReport } from "@/server/services/reports";
import { listTickets, type TicketQuery } from "@/server/services/ticket-query";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { subtitle, term } from "@/i18n/export-terms";
import { getLabels } from "@/i18n/labels-server";
import { fmtDate, fmtDateTime, fmtTime } from "@/lib/labels";

/**
 * Export tabel (PRD §12.6): Excel/PDF mengikuti kolom yang tampil dan SELURUH hasil filter/search.
 * Izin Export dicek di server; export customer tidak pernah memuat data internal tim (PRD §7.5, §7.7).
 */
export type ExportCol = { header: string; key: string; width?: number };
export type ExportData = { title: string; subtitle: string; columns: ExportCol[]; rows: Record<string, unknown>[] };

/** Kolom tabel tiket - customer: §7.7 no. 1–9 & 11–14; tim: semua + kolom opsional. */
export const TICKET_EXPORT_COLUMNS: (ExportCol & { team?: boolean })[] = [
  { header: "No. Tiket", key: "number", width: 1.1 },
  { header: "Tgl Lapor", key: "date", width: 0.9 },
  { header: "Jam Lapor", key: "time", width: 0.6 },
  { header: "Modul", key: "module", width: 1 },
  { header: "Judul Tiket", key: "title", width: 2.2 },
  { header: "Deskripsi Masalah", key: "description", width: 2.2 },
  { header: "Hasil yang Diharapkan", key: "expectedResult", width: 2 },
  { header: "Acuan Baseline / CR", key: "baselineRef", width: 1.4 },
  { header: "Lampiran", key: "attachments", width: 0.6 },
  { header: "Status Respon", key: "responseStatus", width: 1.2, team: true },
  { header: "Status Tiket", key: "status", width: 1.4 },
  { header: "Catatan Tindak Lanjut", key: "followUpNote", width: 1.8 },
  { header: "Update Terakhir", key: "updated", width: 1.4 },
  { header: "Klasifikasi", key: "classification", width: 1 },
  { header: "Analisis Developer", key: "developerAnalysis", width: 2, team: true },
  { header: "Prioritas", key: "priority", width: 0.8, team: true },
  { header: "Urgensi", key: "urgency", width: 0.9 },
  { header: "Penanggung Jawab", key: "assignee", width: 1.2, team: true },
  { header: "No. MoU", key: "mouNumber", width: 1.1 },
  { header: "No. Release", key: "releaseVersion", width: 0.8 },
  { header: "Mandays", key: "mandays", width: 0.6 },
  { header: "Pelapor", key: "reporterName", width: 1.2 },
  { header: "No. Tiket Lama", key: "legacyNumber", width: 1 },
];

function pickColumns<C extends ExportCol>(all: C[], keys: string[] | undefined): C[] {
  if (!keys?.length) return all;
  const set = new Set(keys);
  const chosen = all.filter((c) => set.has(c.key));
  return chosen.length ? chosen : all;
}

/** Export dalam bahasa user: judul, subjudul & header diterjemahkan setelah data dibangun. */
export async function exportData(v: Viewer, table: string, p: URLSearchParams): Promise<ExportData> {
  const locale = (await getLocale()) as Locale;
  const d = await buildExport(v, table, p, await getLabels(locale), locale);
  return { ...d, title: subtitle(d.title, locale), subtitle: subtitle(d.subtitle, locale), columns: d.columns.map((c) => ({ ...c, header: term(c.header, locale) })) };
}

async function buildExport(v: Viewer, table: string, p: URLSearchParams, L: Awaited<ReturnType<typeof getLabels>>, locale: Locale): Promise<ExportData> {
  const cols = p.get("cols")?.split(",").filter(Boolean);
  const q = p.get("q") ?? undefined;
  switch (table) {
    case "tickets": {
      requirePermission(v, "tickets", "export");
      const query: TicketQuery = { all: true, q, view: (p.get("view") as TicketQuery["view"]) ?? undefined, sort: (p.get("sort") as TicketQuery["sort"]) ?? undefined, dir: p.get("dir") === "asc" ? "asc" : "desc" };
      const res = await listTickets(v, query);
      const customer = isCustomer(v);
      const columns = pickColumns(TICKET_EXPORT_COLUMNS.filter((c) => !(customer && c.team)), cols);
      return {
        title: customer ? "Daftar Tiket" : "Inbox Tiket",
        subtitle: `${res.total} tiket${q ? ` · cari "${q}"` : ""}`,
        columns,
        rows: res.rows.map((r) => ({
          number: r.number,
          date: fmtDate(r.reportedAt),
          time: `${fmtTime(r.reportedAt)} WIB`,
          module: r.module,
          title: r.title,
          description: r.description,
          expectedResult: r.expectedResult,
          baselineRef: r.baselineRef,
          attachments: r.attachments,
          status: customer ? L.status(r.status) : r.status,
          followUpNote: r.followUpNote,
          updated: `${fmtDateTime(r.updatedAt)} · ${r.updatedByName}`,
          classification: r.classification ? `${L.classification(r.classification)} (${L.classificationStage(r.classificationStage ?? "initial")})` : "",
          urgency: L.urgency(r.urgency),
          mouNumber: r.mouNumber,
          releaseVersion: r.releaseVersion,
          mandays: r.mandays ? Number(r.mandays) : null,
          reporterName: r.reporterName,
          legacyNumber: r.legacyNumber,
          ...(r.team
            ? {
                responseStatus: L.responseStatus(r.team.responseStatus),
                developerAnalysis: r.team.developerAnalysis,
                priority: L.priority(r.team.priority),
                assignee: r.team.assigneeName ? `${r.team.currentLevel} · ${r.team.assigneeName}` : r.team.currentLevel,
              }
            : {}),
        })),
      };
    }
    case "audit": {
      requirePermission(v, "audit_log", "export");
      const res = await listAuditLogs(v, { all: true, q, module: p.get("module") ?? undefined, action: p.get("action") ?? undefined, from: p.get("from") ?? undefined, to: p.get("to") ?? undefined });
      return {
        title: "Audit Log",
        subtitle: `${res.total} entri`,
        columns: pickColumns(
          [
            { header: "Waktu", key: "time", width: 1.2 },
            { header: "Pengguna", key: "actor", width: 1.4 },
            { header: "Modul", key: "module", width: 1 },
            { header: "Aksi", key: "action", width: 0.7 },
            { header: "Objek", key: "object", width: 1.4 },
            { header: "Sebelum", key: "old", width: 2.2 },
            { header: "Sesudah", key: "new", width: 2.2 },
            { header: "IP / Perangkat", key: "ip", width: 1.2 },
          ],
          cols,
        ),
        rows: res.rows.map((r) => ({
          time: fmtDateTime(r.createdAt),
          actor: `${r.actorName}${r.actorRole ? ` (${r.actorRole})` : ""}`,
          module: r.module,
          action: L.auditAction(r.action),
          object: `${r.entity}${r.entityId ? ` · ${r.entityId}` : ""}`,
          old: r.oldValue ? JSON.stringify(r.oldValue) : "",
          new: r.newValue ? JSON.stringify(r.newValue) : "",
          ip: [r.ip, r.userAgent?.slice(0, 40)].filter(Boolean).join(" · "),
        })),
      };
    }
    case "ledger": {
      requirePermission(v, "credit", "export");
      const res = await listLedger(v, p.get("org") ? Number(p.get("org")) : undefined);
      return {
        title: "Kredit Mandays",
        subtitle: `Total ${res.balance.total} · Terpakai ${res.balance.used} · Tersedia ${res.balance.available} md`,
        columns: pickColumns(
          [
            { header: "Tanggal", key: "date", width: 1.1 },
            { header: "Jenis", key: "kind", width: 1 },
            { header: "Mandays", key: "mandays", width: 0.7 },
            { header: "Referensi", key: "reference", width: 1.2 },
            { header: "Keterangan", key: "note", width: 2.4 },
            { header: "Saldo Tersedia", key: "available", width: 0.9 },
            { header: "Oleh", key: "by", width: 1 },
          ],
          cols,
        ),
        rows: res.rows.map((r) => ({
          date: fmtDateTime(r.createdAt),
          kind: L.creditKind(r.kind),
          mandays: r.kind === "allocate" || r.kind === "unallocate" ? "—" : Number(r.mandays),
          reference: r.reference,
          note: r.note,
          available: Number(r.availableAfter),
          by: r.by ?? term("Sistem", locale),
        })),
      };
    }
    case "mous": {
      requirePermission(v, "mou", "export");
      const rows = await listMous(v);
      return {
        title: "Daftar MoU",
        subtitle: `${rows.length} MoU`,
        columns: pickColumns(
          [
            { header: "No. MoU", key: "number" },
            { header: "Status", key: "status" },
            { header: "Jumlah CR", key: "itemCount", width: 0.6 },
            { header: "Tiket", key: "tickets", width: 2 },
            { header: "Total md", key: "total", width: 0.6 },
            { header: "Jadwal", key: "schedule", width: 1.4 },
            { header: "Dikirim", key: "sentAt" },
          ],
          cols,
        ),
        rows: rows.map((m) => ({ number: m.number, status: L.mouStatus(m.status), itemCount: m.itemCount, tickets: m.tickets.join(", "), total: Number(m.totalMandays), schedule: `${m.scheduleStart ?? "—"} ${term("s.d.", locale)} ${m.scheduleEnd ?? "—"}`, sentAt: fmtDateTime(m.sentAt) })),
      };
    }
    case "releases": {
      requirePermission(v, "release", "export");
      const rows = await listReleases(v);
      return {
        title: "Daftar Release",
        subtitle: `${rows.length} release`,
        columns: pickColumns(
          [
            { header: "Versi", key: "version" },
            { header: "Tanggal", key: "date" },
            { header: "Status", key: "status" },
            { header: "Tiket", key: "ticketCount", width: 0.6 },
            { header: "CR", key: "crCount", width: 0.5 },
            { header: "Bug", key: "bugCount", width: 0.5 },
            { header: "Mandays", key: "mandays", width: 0.6 },
            { header: "Ringkasan", key: "summary", width: 3 },
          ],
          cols,
        ),
        rows: rows.map((r) => ({ ...r, date: r.releaseDate ?? "—", status: L.releaseStatus(r.status) })),
      };
    }
    case "users": {
      requirePermission(v, "md_users", "export");
      const rows = await listUsers(v, q);
      return {
        title: "Master Data – User",
        subtitle: `${rows.length} user`,
        columns: pickColumns(
          [
            { header: "Nama", key: "name", width: 1.4 },
            { header: "Username", key: "username" },
            { header: "Pihak", key: "orgName", width: 0.8 },
            { header: "Role", key: "roleName", width: 1.4 },
            { header: "Layer", key: "level", width: 0.5 },
            { header: "No. WA", key: "waNumber" },
            { header: "Status", key: "status", width: 0.6 },
          ],
          cols,
        ),
        rows: rows.map((u) => ({ ...u, status: term(u.isActive ? "Aktif" : "Nonaktif", locale) })),
      };
    }
    case "sla-report": {
      requirePermission(v, "reports", "export");
      if (isCustomer(v)) throw new ForbiddenError("Laporan SLA khusus Tim Citius.");
      const from = p.get("from") ?? new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);
      const to = p.get("to") ?? new Date().toISOString().slice(0, 10);
      const r = await teamSlaReport(v, { from, to, moduleId: p.get("module") ? Number(p.get("module")) : undefined, level: p.get("level") ?? undefined });
      return {
        title: "Laporan Tim – SLA & Respon",
        subtitle: `${from} s.d. ${to} · ${r.kpi.masuk} tiket masuk · respon tepat waktu ${r.kpi.onTimePct ?? "—"}%`,
        columns: [
          { header: "SLA", key: "label", width: 1.6 },
          { header: "Selesai", key: "total" },
          { header: "Tepat waktu", key: "onTime" },
          { header: "Kepatuhan %", key: "pct" },
        ],
        rows: r.compliance.map((c) => ({ ...c, label: L.slaKind(c.kind) })),
      };
    }
    case "monthly": {
      requirePermission(v, "reports", "export");
      const month = p.get("month") ?? new Date().toISOString().slice(0, 7);
      const r = await monthlyReport(v, month);
      // Laporan bulanan customer TANPA SLA / respon awal (PRD §7.5).
      return {
        title: `Laporan Bulanan ${month}`,
        subtitle: `${r.totals.total} tiket · ${r.totals.closed} selesai · kredit terpakai ${r.credit.usedThisMonth} md · tersedia ${r.credit.available} md`,
        columns: [
          { header: "No. Tiket", key: "number" },
          { header: "Tgl Lapor", key: "date" },
          { header: "Modul", key: "module" },
          { header: "Judul", key: "title", width: 2.4 },
          { header: "Jenis", key: "classification" },
          { header: "Status", key: "status" },
          { header: "Selesai", key: "closedAt" },
        ],
        rows: r.tickets.map((t) => ({
          number: t.number,
          date: fmtDate(t.reportedAt),
          module: t.module,
          title: t.title,
          classification: L.classification(t.classification),
          // Customer melihat label status sederhana (PRD §7.3), tim melihat status internal.
          status: isCustomer(v) ? L.status(t.status) : t.status,
          closedAt: fmtDate(t.closedAt),
        })),
      };
    }
    // Tabel lain (PRD §12.6: semua tabel punya Excel/PDF). Fitur ini tidak punya izin Export tersendiri di matriks
    // role (§5.1), jadi cukup izin Lihat - isi export = data yang sudah bisa dilihat user.
    case "tasks": {
      requirePermission(v, "my_tasks", "view");
      const kind = { card: "Kartu Kanban", ticket: "Tindakan tiket", mou: "MoU" } as const;
      const state = { ok: "Dalam batas", warn: "Hampir lewat", breached: "Lewat", paused: "Dijeda", none: "—" } as const;
      const rows = (await myTasks(v))
        .map((t) => ({
          task: t.action,
          reference: t.kind === "card" ? `#${t.key.replace("card-", "")}` : t.kind === "mou" ? t.key.replace("mou-", "") : t.subtitle,
          title: t.title,
          source: term(kind[t.kind], locale),
          due: t.dueAt ? fmtDateTime(t.dueAt) : "—",
          status: term(state[t.state], locale),
        }))
        .filter((r) => matchesSearch(q, `${r.task} ${r.reference} ${r.title}`));
      return {
        title: "Tugas Saya",
        subtitle: `${rows.length} tugas`,
        columns: pickColumns(
          [
            { header: "Tugas", key: "task", width: 1.6 },
            { header: "Referensi", key: "reference", width: 1 },
            { header: "Judul", key: "title", width: 2.4 },
            { header: "Sumber", key: "source", width: 0.9 },
            { header: "Tenggat", key: "due", width: 1.1 },
            { header: "Status", key: "status", width: 0.9 },
          ],
          cols,
        ),
        rows,
      };
    }
    case "cards": {
      // Board tampilan List - filter sama dengan halaman Board (Saya/Assignee/Label/Prioritas/Modul/Cari).
      requirePermission(v, "board", "view");
      const board = await getBoard(v, {
        mine: p.get("mine") === "1",
        assigneeId: p.get("assignee") ?? undefined,
        label: p.get("label") ?? undefined,
        priority: p.get("priority") ?? undefined,
        moduleId: Number(p.get("module")) || undefined,
        q,
      });
      const rows = board.columns.flatMap((c) =>
        c.cards.map((card) => ({
          title: card.title,
          ticket: card.ticketNumber ?? term("Internal", locale),
          column: c.name,
          labels: card.labels.join(", "),
          priority: L.priority(card.priority),
          assignee: card.assignees.map((a) => a.name).join(", ") || "—",
          due: card.dueDate ? fmtDate(card.dueDate) : "—",
          checklist: card.checklist ? `${card.checklist.done}/${card.checklist.total}` : "—",
        })),
      );
      return {
        title: "Board Kanban",
        subtitle: `${rows.length} kartu`,
        columns: pickColumns(
          [
            { header: "Judul Kartu", key: "title", width: 2.4 },
            { header: "No. Tiket", key: "ticket", width: 1 },
            { header: "Kolom", key: "column", width: 1 },
            { header: "Label", key: "labels", width: 1.4 },
            { header: "Prioritas", key: "priority", width: 0.8 },
            { header: "Assignee", key: "assignee", width: 1.4 },
            { header: "Due", key: "due", width: 0.9 },
            { header: "Checklist", key: "checklist", width: 0.7 },
          ],
          cols,
        ),
        rows,
      };
    }
    case "modules": {
      requirePermission(v, "md_modules", "view");
      const rows = (await listModules(v))
        .map(({ module: mo, tickets }) => ({ name: mo.name, keywords: mo.keywords.join(", "), tickets, status: term(mo.isActive ? "Aktif" : "Nonaktif", locale) }))
        .filter((r) => matchesSearch(q, `${r.name} ${r.keywords}`));
      return {
        title: "Master Data – Modul & Kata Kunci",
        subtitle: `${rows.length} modul`,
        columns: pickColumns(
          [
            { header: "Modul", key: "name", width: 1.2 },
            { header: "Kata Kunci", key: "keywords", width: 3 },
            { header: "Jumlah Tiket", key: "tickets", width: 0.7 },
            { header: "Status", key: "status", width: 0.7 },
          ],
          cols,
        ),
        rows,
      };
    }
    case "api-keys": {
      requirePermission(v, "settings", "view");
      // Hanya prefix - key mentah tidak pernah disimpan (PRD §11.7 tab API).
      const rows = (await listApiKeys(v))
        .map((k) => ({
          name: k.name,
          prefix: `${k.prefix}…`,
          org: k.orgName,
          scopes: k.scopes.join(", "),
          expiresAt: k.expiresAt ? fmtDate(k.expiresAt) : "—",
          lastUsedAt: k.lastUsedAt ? fmtDateTime(k.lastUsedAt) : "—",
          status: term(k.revokedAt ? "Dicabut" : k.expiresAt && new Date(k.expiresAt) < new Date() ? "Kedaluwarsa" : "Aktif", locale),
        }))
        .filter((r) => matchesSearch(q, `${r.name} ${r.prefix} ${r.org} ${r.scopes}`));
      return {
        title: "API Key",
        subtitle: `${rows.length} key`,
        columns: pickColumns(
          [
            { header: "Nama", key: "name", width: 1.4 },
            { header: "Prefix", key: "prefix", width: 0.9 },
            { header: "Organisasi", key: "org", width: 0.9 },
            { header: "Scope", key: "scopes", width: 2 },
            { header: "Kedaluwarsa", key: "expiresAt", width: 0.9 },
            { header: "Terakhir dipakai", key: "lastUsedAt", width: 1.1 },
            { header: "Status", key: "status", width: 0.7 },
          ],
          cols,
        ),
        rows,
      };
    }
    default:
      throw new AppError("Tabel export tidak dikenal.", 404);
  }
}

/** Pencarian tabel sisi klien (Tugas Saya, Modul, API key) - sama dengan kotak Cari: ≥ 3 karakter, multi `;`. */
function matchesSearch(q: string | undefined, text: string): boolean {
  const tokens = (q ?? "").split(/[;\n]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!tokens.length || (tokens.length === 1 && tokens[0].length < 3)) return true;
  const hay = text.toLowerCase();
  return tokens.some((t) => hay.includes(t));
}

export async function toXlsx(d: ExportData): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Citius PMS";
  const ws = wb.addWorksheet(d.title.slice(0, 31));
  ws.addRow([d.title]).font = { bold: true, size: 14 };
  ws.addRow([d.subtitle]).font = { color: { argb: "FF6B7280" } };
  ws.addRow([]);
  const header = ws.addRow(d.columns.map((c) => c.header));
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.eachCell((c) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDC2626" } }));
  for (const r of d.rows) ws.addRow(d.columns.map((c) => (r[c.key] == null ? "" : (r[c.key] as ExcelJS.CellValue))));
  d.columns.forEach((c, i) => (ws.getColumn(i + 1).width = Math.round(14 * (c.width ?? 1))));
  ws.views = [{ state: "frozen", ySplit: 4 }];
  ws.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4, column: d.columns.length } };
  return Buffer.from(await wb.xlsx.writeBuffer());
}
