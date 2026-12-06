"use server";

import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { run } from "@/server/action";
import { requireViewer } from "@/server/dal";
import { requirePermission } from "@/server/access";
import { db, schema } from "@/server/db";
import { AppError } from "@/server/errors";
import { links, notify, teamByLevel } from "@/server/notify";
import { fmtLongDate } from "@/lib/labels";
import * as R from "@/server/services/release";

/** Server Action pelengkap layar dokumen tim (T-D07, T-D09). Aturan tetap di service. */

/** "Ingatkan L3": kirim ulang permintaan isi mandays & jadwal MoU draft ke semua L3 (WA japri). */
export async function remindL3Action(mouId: number) {
  return run(async () => {
    const v = await requireViewer();
    requirePermission(v, "mou", "create");
    await db.transaction(async (tx) => {
      const [m] = await tx.select().from(schema.mous).where(eq(schema.mous.id, mouId));
      if (!m) throw new AppError("MoU tidak ditemukan.", 404);
      // Pesan galat langsung dalam bahasa aktif (katalog `docs.errors`).
      if (m.status !== "draft") throw new AppError((await getTranslations("docs.errors"))("remindDraftOnly"), 409);
      const items = await tx
        .select({ ticketId: schema.mouItems.ticketId })
        .from(schema.mouItems)
        .where(and(eq(schema.mouItems.mouId, mouId), isNull(schema.mouItems.removedAt)));
      const [timer] = items.length
        ? await tx
            .select({ dueAt: schema.slaTimers.dueAt })
            .from(schema.slaTimers)
            .where(and(inArray(schema.slaTimers.ticketId, items.map((i) => i.ticketId)), eq(schema.slaTimers.kind, "mou_draft"), isNull(schema.slaTimers.completedAt)))
            .orderBy(asc(schema.slaTimers.dueAt))
            .limit(1)
        : [];
      await notify(tx, "mou_mandays_request", {
        to: await teamByLevel(tx, "L3"),
        vars: { no_mou: m.number, jumlah_cr: items.length, batas: timer ? fmtLongDate(timer.dueAt) : "—" },
        link: links.mou(m.number),
      });
    });
  });
}

/** Buat Release draft + catatan perubahan per tiket sekaligus (catatan default = Catatan UAT). */
export async function createReleaseWithNotesAction(input: { version: string; summary?: string; releaseDate?: string; ticketIds: number[] }, notes: Record<number, string> = {}) {
  return run(async () => {
    const v = await requireViewer();
    const r = await R.createRelease(v, input);
    const entries = Object.entries(notes).filter(([, n]) => n != null);
    if (entries.length) {
      const items = await db.select({ id: schema.releaseItems.id, ticketId: schema.releaseItems.ticketId, changeNote: schema.releaseItems.changeNote }).from(schema.releaseItems).where(eq(schema.releaseItems.releaseId, r.id));
      const patch: Record<number, string> = {};
      for (const [ticketId, note] of entries) {
        const item = items.find((i) => i.ticketId === Number(ticketId));
        if (item && item.changeNote !== note) patch[item.id] = note;
      }
      if (Object.keys(patch).length) await R.updateRelease(v, r.id, { notes: patch });
    }
    return { id: r.id, version: r.version };
  });
}
