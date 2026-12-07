import { apiJson, authApi } from "@/server/api-v1";
import { handle } from "@/server/http";
import { getTicketDetail } from "@/server/services/ticket-query";
import { ticketFromSlug } from "@/lib/labels";

/** GET /api/v1/tickets/C-2612-0014 (scope tickets:read) - tanpa data internal tim. */
export async function GET(req: Request, ctx: { params: Promise<{ number: string }> }) {
  return handle(async () => {
    const api = await authApi(req, "tickets:read");
    const { number } = await ctx.params;
    const t = await getTicketDetail(api.viewer, ticketFromSlug(decodeURIComponent(number)));
    return apiJson({
      number: t.number,
      title: t.title,
      module: t.module,
      status: t.status,
      statusLabel: t.customerStatus,
      classification: t.classification,
      description: t.description,
      expectedResult: t.expectedResult,
      reportedAt: t.reportedAt,
      updatedAt: t.updatedAt,
      closedAt: t.closedAt,
      followUpNote: t.followUpNote,
      scope: t.scope ? { version: t.scope.activeVersion, locked: t.scope.locked, mandays: t.scope.mandays, scheduleStart: t.scope.scheduleStart, scheduleEnd: t.scope.scheduleEnd } : null,
      release: t.release,
      timeline: t.timeline.map((e) => ({ from: e.fromStatus, to: e.toStatus, at: e.createdAt })),
    });
  });
}
