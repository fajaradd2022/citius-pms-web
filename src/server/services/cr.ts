import { and, eq, isNull } from "drizzle-orm";
import { db, schema, type Tx } from "@/server/db";
import type { TicketStatus } from "@/server/db/schema";
import { actorOf, can, isCustomer, type Viewer } from "@/server/access";
import { AppError, ForbiddenError, assert } from "@/server/errors";
import { links, notify, teamByLevel, type Recipient } from "@/server/notify";
import { moveTicketCardTo } from "@/server/services/board";
import { consumeItem, unallocateItem } from "@/server/services/credit";
import { reissueAfterRemoval } from "@/server/services/mou";
import { getTicketForUpdate, transition, type TicketRow } from "@/server/services/ticket-core";
import { canSeeTicket, createTicket, createTicketInput, type CreateTicketInput } from "@/server/services/tickets";

/**
 * Aturan pembatalan & perubahan CR (PRD §11.5). Perhitungan kredit di sini (backend);
 * frontend hanya menampilkan hasil `closePreview`.
 */

const CANCELLABLE: TicketStatus[] = ["ANALYSIS", "MOU_DRAFTING", "MOU_WAITING_SIGN", "DISPUTE", "WAITING_CREDIT"];
const CLOSABLE: TicketStatus[] = ["IN_DEVELOPMENT", "UAT", "READY_RELEASE"];

/** Customer (PIC/Approver organisasi tiket) atau L2 (Setujui klasifikasi). */
function assertMayChangeCR(v: Viewer, t: TicketRow) {
  if (!canSeeTicket(v, t) || !can(v, "tickets", "update")) throw new ForbiddenError();
  if (!isCustomer(v) && !can(v, "classification", "approve")) throw new ForbiddenError("Batalkan / Tutup CR dilakukan customer atau L2 – SPV.");
  if (t.classification !== "CR") throw new AppError("Tindakan ini khusus tiket CR.", 409);
}

async function activeMouItem(tx: Tx, ticketId: number) {
  const [r] = await tx
    .select({ item: schema.mouItems, mou: schema.mous })
    .from(schema.mouItems)
    .innerJoin(schema.mous, eq(schema.mous.id, schema.mouItems.mouId))
    .where(and(eq(schema.mouItems.ticketId, ticketId), isNull(schema.mouItems.removedAt)));
  return r ?? null;
}

async function notifyChange(tx: Tx, t: TicketRow, keterangan: string, alasan: string) {
  const [card] = await tx.select({ id: schema.cards.id }).from(schema.cards).where(eq(schema.cards.ticketId, t.id));
  const assignees: Recipient[] = card ? await tx.select({ userId: schema.cardAssignees.userId }).from(schema.cardAssignees).where(eq(schema.cardAssignees.cardId, card.id)) : [];
  await notify(tx, "cr_changed", { to: [{ group: true }, ...(await teamByLevel(tx, "L2")), ...assignees], vars: { no_tiket: t.number, judul: t.title, keterangan, alasan }, link: links.ticket(t.number) });
}

/** Batalkan CR di tahap MoU: alokasi dilepas, tidak ada potongan; MoU berisi CR lain → revisi & kirim ulang. */
export async function cancelCR(v: Viewer, ticketId: number, reason: string) {
  assert(reason.trim().length >= 10, "Alasan pembatalan minimal 10 karakter.");
  return db.transaction(async (tx) => {
    const t = await getTicketForUpdate(tx, ticketId);
    assertMayChangeCR(v, t);
    if (!CANCELLABLE.includes(t.status)) {
      throw new AppError("CR yang sudah masuk tahap developer tidak bisa dibatalkan. Gunakan Tutup CR.", 409);
    }
    const actor = actorOf(v);
    const link = await activeMouItem(tx, t.id);
    if (link) {
      await unallocateItem(tx, link.item.id, "CR dibatalkan", actor);
      await tx.update(schema.mouItems).set({ removedAt: new Date() }).where(eq(schema.mouItems.id, link.item.id));
    }
    const updated = await transition(tx, t, "CANCELLED", actor, { closeReason: reason.trim(), extra: { followUpNote: "CR dibatalkan" } });
    if (link) await reissueAfterRemoval(tx, link.mou, actor);
    await notifyChange(tx, t, "dibatalkan", reason.trim());
    return updated;
  });
}

/** Rincian pop-up Tutup CR (PRD §11.5): Dialokasikan di MoU · Dipotong dari saldo · Dikembalikan ke saldo. */
export async function closePreview(v: Viewer, ticketId: number) {
  const t = await getTicketForUpdate(db, ticketId);
  assertMayChangeCR(v, t);
  const link = await activeMouItem(db, t.id);
  const allocated = Number(link?.item.mandays ?? 0);
  const developer = CLOSABLE.includes(t.status);
  return {
    number: t.number,
    stage: developer ? ("developer" as const) : CANCELLABLE.includes(t.status) ? ("mou" as const) : ("closed" as const),
    mouNumber: link?.mou.number ?? null,
    allocated,
    consumed: developer ? allocated : 0,
    returned: developer ? 0 : allocated,
  };
}

/** Tutup CR setelah tahap developer → Dihentikan, kredit dipotong penuh, kartu ke Done berlabel Dihentikan. */
export async function closeCR(v: Viewer, ticketId: number, reason: string, tx?: Tx) {
  assert(reason.trim().length >= 10, "Alasan penutupan minimal 10 karakter.");
  const run = async (tx: Tx) => {
    const t = await getTicketForUpdate(tx, ticketId);
    assertMayChangeCR(v, t);
    if (!CLOSABLE.includes(t.status)) throw new AppError("Tutup CR hanya untuk CR yang Under Development / Siap UAT / Menunggu Rilis.", 409);
    const actor = actorOf(v);
    const link = await activeMouItem(tx, t.id);
    const consumed = link ? await consumeItem(tx, link.item.id, `CR dihentikan: ${reason.trim()}`, actor) : 0;
    const updated = await transition(tx, t, "TERMINATED", actor, { closeReason: reason.trim(), extra: { followUpNote: `CR dihentikan – kredit ${consumed} md dipotong sesuai MoU` } });
    await moveTicketCardTo(tx, t.id, "done", { terminated: true });
    await notifyChange(tx, t, "dihentikan", reason.trim());
    return { ticket: updated, consumed };
  };
  return tx ? run(tx) : db.transaction(run);
}

/**
 * Ubah Permintaan saat Under Development (PRD §11.5): CR lama Dihentikan (kredit dipotong) +
 * CR baru "Pengganti dari" langsung masuk antrian analisis L2.
 */
export async function changeRequest(v: Viewer, ticketId: number, raw: Omit<CreateTicketInput, "type">) {
  const input = createTicketInput.parse({ ...raw, type: "CR" });
  return db.transaction(async (tx) => {
    const old = await getTicketForUpdate(tx, ticketId);
    assertMayChangeCR(v, old);
    if (!CLOSABLE.includes(old.status)) throw new AppError("Ubah Permintaan hanya untuk CR yang sudah masuk tahap developer.", 409);
    const created = await createTicket(v, { ...input, reporterId: old.reporterId ?? undefined }, { replacesTicketId: old.id, startAt: "ANALYSIS", tx });
    const { consumed } = await closeCR(v, old.id, `Diganti dengan ${created.number}`, tx);
    return { oldNumber: old.number, newNumber: created.number, consumed };
  });
}
