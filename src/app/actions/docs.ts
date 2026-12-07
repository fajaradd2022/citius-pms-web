"use server";

import { eq } from "drizzle-orm";
import { run } from "@/server/action";
import { requireViewer } from "@/server/dal";
import { db, schema } from "@/server/db";
import * as R from "@/server/services/release";

/** Server Action pelengkap layar dokumen tim (T-D09). Aturan tetap di service. */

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
