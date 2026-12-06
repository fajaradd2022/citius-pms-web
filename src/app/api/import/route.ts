import { NextResponse } from "next/server";
import { isCustomer } from "@/server/access";
import { requireViewer } from "@/server/dal";
import { AppError } from "@/server/errors";
import { XLSX_MIME, fileResponse, handle, stampName } from "@/server/http";
import { assertImportAccess, buildFailedRowsFile, buildTemplate, columnsFor, commitImport, parseWorkbook, validateRows, type Audience, type ImportRow } from "@/server/services/import";

/**
 * Import tiket massal (PRD §7.8):
 *  GET  ?template=1          → unduh template resmi (versi tim / customer sesuai pengguna)
 *  POST multipart file        → baca & validasi (pratinjau)
 *  POST json {action:"validate", rows}  → validasi ulang setelah baris diedit / dihapus
 *  POST json {action:"commit", rows, fileName, notifyGroup, createCards} → import baris valid
 *  POST json {action:"failed-file", failed} → Excel baris gagal + "Alasan Gagal"
 */
const audienceOf = (customer: boolean): Audience => (customer ? "customer" : "team");

export async function GET() {
  return handle(async () => {
    const v = await requireViewer();
    const audience = audienceOf(isCustomer(v));
    assertImportAccess(v, audience);
    return fileResponse(await buildTemplate(audience), `template-import-tiket-${audience === "team" ? "tim" : "customer"}.xlsx`, XLSX_MIME);
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const v = await requireViewer();
    const audience = audienceOf(isCustomer(v));
    assertImportAccess(v, audience);
    const type = req.headers.get("content-type") ?? "";
    if (type.startsWith("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) throw new AppError("Pilih file Excel (.xlsx).");
      if (!/\.xlsx$/i.test(file.name)) throw new AppError("Hanya file Excel (.xlsx) dari template resmi yang diterima.");
      const rows = await parseWorkbook(await file.arrayBuffer(), audience);
      return NextResponse.json({ fileName: file.name, audience, columns: columnsFor(audience), rows: await validateRows(v, rows, audience) });
    }
    const body = (await req.json()) as { action: string; rows?: ImportRow[]; fileName?: string; notifyGroup?: boolean; createCards?: boolean; failed?: (ImportRow & { reason: string })[] };
    if (body.action === "validate") return NextResponse.json({ rows: await validateRows(v, body.rows ?? [], audience) });
    if (body.action === "commit") return NextResponse.json(await commitImport(v, { rows: body.rows ?? [], audience, fileName: body.fileName ?? "import.xlsx", notifyGroup: body.notifyGroup, createCards: body.createCards }));
    if (body.action === "failed-file") return fileResponse(await buildFailedRowsFile(audience, body.failed ?? []), stampName("baris-gagal-import", "xlsx"), XLSX_MIME);
    throw new AppError("Aksi import tidak dikenal.");
  });
}
