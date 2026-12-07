import { eq } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { requireViewer } from "@/server/dal";
import { NotFoundError } from "@/server/errors";
import { fileResponse, handle } from "@/server/http";
import { releasePdf } from "@/server/pdf/documents";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { getLabels } from "@/i18n/labels-server";
import { getRelease } from "@/server/services/release";
import { fmtDateTime } from "@/lib/labels";

/** PDF Release Doc otomatis (PRD §11.3). `[id]` = id numerik atau versi (mis. v1.1). */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const v = await requireViewer();
    const { id } = await ctx.params;
    let version = decodeURIComponent(id);
    if (/^\d+$/.test(version)) {
      const [r] = await db.select({ version: schema.releases.version }).from(schema.releases).where(eq(schema.releases.id, Number(version)));
      if (!r) throw new NotFoundError();
      version = r.version;
    }
    const r = await getRelease(v, version);
    const [by] = r.publishedBy ? await db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, r.publishedBy)) : [];
    const locale = (await getLocale()) as Locale;
    const L = await getLabels(locale);
    const pdf = await releasePdf({
      version: r.version,
      releaseDate: r.releaseDate,
      summary: r.summary,
      status: r.status,
      publishedAt: r.publishedAt ? fmtDateTime(r.publishedAt) : null,
      publishedBy: by?.name ?? null,
      items: r.items.map((i) => ({ number: i.number, title: i.title, module: i.module, classificationLabel: L.classification(i.classification), mandays: i.mandays == null ? null : Number(i.mandays), changeNote: i.changeNote })),
    }, locale);
    return fileResponse(pdf, `Release-${r.version}.pdf`, "application/pdf", true);
  });
}
