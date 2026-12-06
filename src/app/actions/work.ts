"use server";

import { run } from "@/server/action";
import { requireViewer } from "@/server/dal";
import { actorOf } from "@/server/access";
import { db } from "@/server/db";
import * as B from "@/server/services/board";
import { topUp } from "@/server/services/credit";
import * as M from "@/server/services/mou";
import * as R from "@/server/services/release";

// --- Board Kanban (PRD §9) ---------------------------------------------------

export async function boardAction(filters: B.BoardFilters = {}) {
  return run(async () => B.getBoard(await requireViewer(), filters), { revalidate: false });
}

export async function cardDetailAction(cardId: number) {
  return run(async () => B.getCardDetail(await requireViewer(), cardId), { revalidate: false });
}

export async function moveCardAction(input: { cardId: number; toColumnId: number; toIndex?: number; uatNote?: string }) {
  return run(async () => B.moveCard(await requireViewer(), input));
}

export async function createCardAction(input: Parameters<typeof B.createInternalCard>[1]) {
  return run(async () => {
    const c = await B.createInternalCard(await requireViewer(), input);
    return { id: c.id };
  });
}

export async function updateCardAction(cardId: number, patch: Parameters<typeof B.updateCard>[2]) {
  return run(async () => {
    await B.updateCard(await requireViewer(), cardId, patch);
  });
}

export async function deleteCardAction(cardId: number) {
  return run(async () => B.deleteCard(await requireViewer(), cardId));
}

export async function setAssigneesAction(cardId: number, userIds: string[]) {
  return run(async () => B.setAssignees(await requireViewer(), cardId, userIds));
}

export async function addChecklistAction(cardId: number, text: string) {
  return run(async () => {
    const i = await B.addChecklistItem(await requireViewer(), cardId, text);
    return { id: i.id };
  });
}

export async function toggleChecklistAction(itemId: number, isDone: boolean) {
  return run(async () => B.toggleChecklistItem(await requireViewer(), itemId, isDone));
}

export async function deleteChecklistAction(itemId: number) {
  return run(async () => B.deleteChecklistItem(await requireViewer(), itemId));
}

export async function cardCommentAction(cardId: number, body: string) {
  return run(async () => {
    await B.addCardComment(await requireViewer(), cardId, body);
  });
}

export async function addColumnAction(name: string) {
  return run(async () => {
    await B.addColumn(await requireViewer(), name);
  });
}

export async function renameColumnAction(columnId: number, name: string) {
  return run(async () => B.renameColumn(await requireViewer(), columnId, name));
}

export async function deleteColumnAction(columnId: number) {
  return run(async () => B.deleteColumn(await requireViewer(), columnId));
}

// --- MoU (PRD §11.1–11.2) -----------------------------------------------------

export async function createMouAction(ticketIds: number[]) {
  return run(async () => {
    const m = await M.createMou(await requireViewer(), ticketIds);
    return { id: m.id, number: m.number };
  });
}

export async function addMouTicketsAction(mouId: number, ticketIds: number[]) {
  return run(async () => M.addTickets(await requireViewer(), mouId, ticketIds));
}

export async function removeMouTicketAction(mouId: number, ticketId: number) {
  return run(async () => M.removeTicket(await requireViewer(), mouId, ticketId));
}

export async function updateMouItemAction(itemId: number, patch: Parameters<typeof M.updateItem>[2]) {
  return run(async () => M.updateItem(await requireViewer(), itemId, patch));
}

export async function updateMouTermsAction(mouId: number, terms: string) {
  return run(async () => M.updateTerms(await requireViewer(), mouId, terms));
}

export async function sendMouAction(mouId: number) {
  return run(async () => M.sendMou(await requireViewer(), mouId));
}

export async function signMouAction(mouId: number, decision: "approve" | "reject", reason?: string) {
  return run(async () => M.signMou(await requireViewer(), mouId, { decision, reason }));
}

export async function reviseMouAction(mouId: number) {
  return run(async () => M.reviseMou(await requireViewer(), mouId));
}

export async function escalateDisputeAction(mouId: number) {
  return run(async () => M.escalateDispute(await requireViewer(), mouId));
}

export async function resolveDisputeAction(mouId: number, outcome: "resend" | "revise" | "close", note: string) {
  return run(async () => M.resolveDispute(await requireViewer(), mouId, { outcome, note }));
}

// --- Kredit (PRD §11.4) ------------------------------------------------------

export async function topUpAction(input: { orgId: number; mandays: number; reference: string; note?: string }) {
  return run(async () => {
    const v = await requireViewer();
    await topUp(v, input);
    // Saldo bertambah → MoU yang menunggu kredit diproses (urut terlama).
    await db.transaction((tx) => M.processWaitingCredit(tx, input.orgId, actorOf(v)));
  });
}

// --- Release (PRD §11.3) -----------------------------------------------------

export async function createReleaseAction(input: Parameters<typeof R.createRelease>[1]) {
  return run(async () => {
    const r = await R.createRelease(await requireViewer(), input);
    return { id: r.id, version: r.version };
  });
}

export async function updateReleaseAction(id: number, patch: Parameters<typeof R.updateRelease>[2]) {
  return run(async () => R.updateRelease(await requireViewer(), id, patch));
}

export async function deleteReleaseAction(id: number) {
  return run(async () => R.deleteRelease(await requireViewer(), id));
}

export async function publishReleaseAction(id: number, deployedConfirmed: boolean) {
  return run(async () => R.publishRelease(await requireViewer(), id, { deployedConfirmed }));
}
