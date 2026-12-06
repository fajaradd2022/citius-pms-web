import { apiJson, authApi } from "@/server/api-v1";
import { AppError } from "@/server/errors";
import { handle } from "@/server/http";
import { monthlyReport } from "@/server/services/reports";

/** GET /api/v1/reports/monthly?month=2026-12 (scope reports:read) - tanpa SLA (PRD §7.5). */
export async function GET(req: Request) {
  return handle(async () => {
    const ctx = await authApi(req, "reports:read");
    const month = new URL(req.url).searchParams.get("month") ?? new Date().toISOString().slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) throw new AppError("Format month: YYYY-MM.");
    const r = await monthlyReport(ctx.viewer, month);
    return apiJson({ ...r, tickets: r.tickets.map((t) => ({ ...t, reportedAt: t.reportedAt.toISOString(), closedAt: t.closedAt?.toISOString() ?? null })) });
  });
}
