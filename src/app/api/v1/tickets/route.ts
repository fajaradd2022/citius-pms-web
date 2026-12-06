import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/server/db";
import { apiJson, authApi, reporterViewer } from "@/server/api-v1";
import { AppError } from "@/server/errors";
import { handle } from "@/server/http";
import { detectRequest } from "@/server/services/detect";
import { listTickets } from "@/server/services/ticket-query";
import { createTicket } from "@/server/services/tickets";

const body = z.object({
  reporter: z.string().min(3),
  module: z.string().optional(),
  type: z.enum(["BUG", "CR", "QUESTION"]).optional(),
  description: z.string().min(5),
  expectedResult: z.string().default(""),
  title: z.string().max(100).optional(),
  urgency: z.enum(["URGENT", "NORMAL", "LOW"]).default("NORMAL"),
});

/** POST /api/v1/tickets (scope tickets:write) - modul/jenis kosong → dideteksi dari kata kunci. */
export async function POST(req: Request) {
  return handle(async () => {
    const ctx = await authApi(req, "tickets:write");
    const input = body.parse(await req.json());
    const reporter = await reporterViewer(ctx, input.reporter);
    const detected = await detectRequest(input.description);
    let moduleId = detected.module?.id;
    if (input.module) {
      const [m] = await db.select({ id: schema.modules.id }).from(schema.modules).where(eq(schema.modules.name, input.module));
      if (!m) throw new AppError(`Modul "${input.module}" tidak ada di master modul.`, 422);
      moduleId = m.id;
    }
    if (!moduleId) throw new AppError("Modul tidak terdeteksi - isi field module.", 422);
    const type = input.type ?? detected.type;
    if (!type) throw new AppError("Jenis tidak terdeteksi - isi field type (BUG/CR/QUESTION).", 422);
    const t = await createTicket(reporter, { moduleId, type, description: input.description, expectedResult: input.expectedResult, title: input.title, urgency: input.urgency });
    return apiJson({ number: t.number, status: "NEW", title: t.title, url: `/t/${t.number.replace("/", "-")}` }, 201);
  });
}

/** GET /api/v1/tickets?q=&status=&page=&size= (scope tickets:read) - data aman-customer saja. */
export async function GET(req: Request) {
  return handle(async () => {
    const ctx = await authApi(req, "tickets:read");
    const p = new URL(req.url).searchParams;
    const res = await listTickets(ctx.viewer, {
      q: p.get("q") ?? undefined,
      status: p.get("status") ? (p.get("status")!.split(",") as never) : undefined,
      page: Number(p.get("page") ?? 1),
      size: Number(p.get("size") ?? 25),
    });
    return apiJson({
      total: res.total,
      page: res.page,
      pageCount: res.pageCount,
      notFound: res.notFound,
      data: res.rows.map((r) => ({ number: r.number, reportedAt: r.reportedAt, module: r.module, title: r.title, status: r.status, statusLabel: r.customerStatus, classification: r.classification, followUpNote: r.followUpNote, updatedAt: r.updatedAt, mouNumber: r.mouNumber, releaseVersion: r.releaseVersion })),
    });
  });
}
