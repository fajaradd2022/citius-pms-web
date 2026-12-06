import { eq } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { requireViewer } from "@/server/dal";
import { fileResponse, handle } from "@/server/http";
import { mouPdf } from "@/server/pdf/documents";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { getLabels } from "@/i18n/labels-server";
import { getMou } from "@/server/services/mou";
import { fmtDate, fmtDateTime } from "@/lib/labels";

/** PDF MoU (PRD §11.2 no. 6) - akses mengikuti izin MoU & organisasi. */
export async function GET(_req: Request, ctx: { params: Promise<{ number: string }> }) {
  return handle(async () => {
    const v = await requireViewer();
    const { number } = await ctx.params;
    const m = await getMou(v, decodeURIComponent(number));
    const sig = m.signatures.find((s) => s.decision === "approve" && s.revision === m.revision);
    const [org] = await db.select({ name: schema.organizations.name }).from(schema.organizations).where(eq(schema.organizations.id, m.orgId));
    const locale = (await getLocale()) as Locale;
    const L = await getLabels(locale);
    const pdf = await mouPdf({
      number: m.number,
      revision: m.revision,
      orgName: org?.name ?? "—",
      status: L.mouStatus(m.status),
      createdAt: fmtDate(m.createdAt),
      items: m.items,
      totalMandays: m.totalMandays,
      scheduleStart: m.scheduleStart,
      scheduleEnd: m.scheduleEnd,
      credit: m.credit,
      terms: m.terms,
      signerLabel: m.signerRole === "approver" ? `Approver DSSP (total > ${m.picMaxMandays} md)` : `PIC DSSP (total ≤ ${m.picMaxMandays} md)`,
      docHash: m.docHash,
      signature: sig ? { name: sig.signerName, title: sig.signerTitle, at: fmtDateTime(sig.signedAt) } : null,
    }, locale);
    return fileResponse(pdf, `${m.number}${m.revision ? `-rev${m.revision}` : ""}.pdf`, "application/pdf", true);
  });
}
