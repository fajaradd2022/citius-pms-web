import { requireViewer } from "@/server/dal";
import { AppError } from "@/server/errors";
import { exportData, toXlsx } from "@/server/exports";
import { XLSX_MIME, fileResponse, handle, stampName } from "@/server/http";
import { tablePdf } from "@/server/pdf/documents";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";

/** GET /api/export/<tickets|audit|ledger|mous|releases|users|sla-report|monthly|tasks|cards|modules|api-keys>?format=xlsx|pdf&cols=…&q=… */
export async function GET(req: Request, ctx: { params: Promise<{ table: string }> }) {
  return handle(async () => {
    const v = await requireViewer();
    const { table } = await ctx.params;
    const p = new URL(req.url).searchParams;
    const format = p.get("format") === "pdf" ? "pdf" : "xlsx";
    // Laporan bulanan diexport ke Excel saja (PRD §4.1 no. 14).
    if (table === "monthly" && format === "pdf") throw new AppError("Laporan bulanan hanya bisa diexport ke Excel.");
    const data = await exportData(v, table, p);
    const name = data.title.replace(/[^\w-]+/g, "_");
    if (format === "pdf") return fileResponse(await tablePdf(data.title, data.subtitle, data.columns, data.rows, (await getLocale()) as Locale), stampName(name, "pdf"), "application/pdf");
    return fileResponse(await toXlsx(data), stampName(name, "xlsx"), XLSX_MIME);
  });
}
