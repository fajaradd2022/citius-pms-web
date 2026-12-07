"use server";

import { run } from "@/server/action";
import { requireViewer } from "@/server/dal";
import { actorOf } from "@/server/access";
import { db } from "@/server/db";
import * as B from "@/server/services/board";
import { topUp } from "@/server/services/credit";
import * as S from "@/server/services/scope";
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

// --- Ruang lingkup CR di tiket (PRD v1.7 §11.1–11.2) ------------------------------

export async function saveScopeDraftAction(ticketId: number, input: S.ScopeInput) {
  return run(async () => {
    await S.saveScopeDraft(await requireViewer(), ticketId, input);
  });
}

export async function submitScopeAction(ticketId: number, input: S.ScopeInput) {
  return run(async () => {
    await S.submitScope(await requireViewer(), ticketId, input);
  });
}

export async function editScopeAction(ticketId: number, input: S.ScopeInput & { editNote: string }) {
  return run(async () => {
    const r = await S.editScope(await requireViewer(), ticketId, input);
    return { reapprove: r.reapprove };
  });
}

export async function decideScopeAction(ticketId: number, decision: "approve" | "request_revision" | "cancel_approval", reason?: string) {
  return run(async () => {
    await S.decideScope(await requireViewer(), ticketId, { decision, reason });
  });
}

export async function setMandaysAction(ticketId: number, input: { mandays: number; scheduleStart: string; scheduleEnd: string }) {
  return run(async () => S.setMandays(await requireViewer(), ticketId, input));
}

export async function escalateScopeDisputeAction(ticketId: number, note: string) {
  return run(async () => {
    await S.escalateScopeDispute(await requireViewer(), ticketId, note);
  });
}

export async function resolveScopeDisputeAction(ticketId: number, outcome: "approve" | "revise" | "close", note: string) {
  return run(async () => {
    await S.resolveScopeDispute(await requireViewer(), ticketId, { outcome, note });
  });
}

// --- Kredit (PRD §11.4) ------------------------------------------------------

export async function topUpAction(input: { orgId: number; mandays: number; reference: string; note?: string }) {
  return run(async () => {
    const v = await requireViewer();
    await topUp(v, input);
    // Saldo bertambah → CR yang menunggu kredit diproses (urut terlama).
    await db.transaction((tx) => S.processWaitingCredit(tx, input.orgId, actorOf(v)));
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
