"use server";

import { run } from "@/server/action";
import { requireViewer } from "@/server/dal";
import type { Classification, Priority } from "@/server/db/schema";
import * as cr from "@/server/services/cr";
import { detectRequest } from "@/server/services/detect";
import * as T from "@/server/services/tickets";
import { getTicketDetail, listTickets, type TicketQuery } from "@/server/services/ticket-query";

/** Halaman Buat Tiket - deteksi kata kunci di server (PRD §8.6). */
export async function detectAction(text: string) {
  return run(async () => {
    await requireViewer();
    return detectRequest(text);
  }, { revalidate: false });
}

export async function createTicketAction(input: T.CreateTicketInput) {
  return run(async () => {
    const t = await T.createTicket(await requireViewer(), input);
    return { id: t.id, number: t.number };
  });
}

export async function saveDraftAction(answers: Record<string, unknown>, step: string) {
  return run(async () => T.saveDraft(await requireViewer(), answers, step), { revalidate: false });
}

export async function deleteDraftAction() {
  return run(async () => T.deleteDraft(await requireViewer()));
}

export async function updateTicketAction(id: number, patch: Parameters<typeof T.updateByReporter>[2]) {
  return run(async () => {
    await T.updateByReporter(await requireViewer(), id, patch);
  });
}

export async function cancelTicketAction(id: number, reason: string) {
  return run(async () => {
    await T.cancelByReporter(await requireViewer(), id, reason);
  });
}

/** Hapus tiket (soft delete + alasan) - Super Admin / L4 (PRD §12.6). */
export async function deleteTicketAction(id: number, reason: string) {
  return run(async () => T.deleteTicket(await requireViewer(), id, reason));
}

export async function replyAction(id: number, body: string, opts: { internal?: boolean; attachmentIds?: number[]; mentionIds?: string[] } = {}) {
  return run(async () => {
    const m = await T.addMessage(await requireViewer(), id, { body, ...opts });
    return { id: m.id };
  });
}

/** Daftar orang yang bisa di-mention di diskusi tiket (dimuat saat user mengetik "@"). */
export async function mentionCandidatesAction(id: number, internal = false) {
  return run(async () => T.mentionCandidates(await requireViewer(), id, internal), { revalidate: false });
}

export async function confirmResolvedAction(id: number) {
  return run(async () => {
    await T.confirmResolved(await requireViewer(), id);
  });
}

export async function uatAcceptAction(id: number) {
  return run(async () => {
    await T.uatAccept(await requireViewer(), id);
  });
}

export async function uatRejectAction(id: number, note: string) {
  return run(async () => {
    await T.uatReject(await requireViewer(), id, note);
  });
}

// --- Tim -------------------------------------------------------------------

export async function respondAction(id: number, priority: Priority, note?: string) {
  return run(async () => {
    const t = await T.respond(await requireViewer(), id, { priority, note });
    return { responseStatus: t.responseStatus };
  });
}

export async function classifyAction(id: number, classification: Classification) {
  return run(async () => {
    const t = await T.classify(await requireViewer(), id, classification);
    return { stage: t.classificationStage };
  });
}

export async function requestInfoAction(id: number, question: string) {
  return run(async () => {
    await T.requestInfo(await requireViewer(), id, question);
  });
}

export async function escalateAction(id: number, note: string) {
  return run(async () => {
    await T.escalate(await requireViewer(), id, note);
  });
}

export async function answerAction(id: number, text: string) {
  return run(async () => {
    await T.answer(await requireViewer(), id, text);
  });
}

export async function decideAction(id: number, classification: "BUG" | "CR", baselineRef?: string) {
  return run(async () => {
    await T.decide(await requireViewer(), id, { classification, baselineRef });
  });
}

export async function updateTeamFieldsAction(id: number, patch: Parameters<typeof T.updateTeamFields>[2]) {
  return run(async () => {
    await T.updateTeamFields(await requireViewer(), id, patch);
  });
}

// --- Aturan CR (PRD §11.5) --------------------------------------------------

export async function cancelCRAction(id: number, reason: string) {
  return run(async () => {
    await cr.cancelCR(await requireViewer(), id, reason);
  });
}

export async function closePreviewAction(id: number) {
  return run(async () => cr.closePreview(await requireViewer(), id), { revalidate: false });
}

export async function closeCRAction(id: number, reason: string) {
  return run(async () => {
    const r = await cr.closeCR(await requireViewer(), id, reason);
    return { consumed: r.consumed };
  });
}

export async function changeRequestAction(id: number, input: Omit<T.CreateTicketInput, "type">) {
  return run(async () => cr.changeRequest(await requireViewer(), id, input));
}

// --- Baca (dipakai komponen client: filter tabel, polling) ------------------

export async function listTicketsAction(query: TicketQuery) {
  return run(async () => listTickets(await requireViewer(), query), { revalidate: false });
}

export async function ticketDetailAction(number: string) {
  return run(async () => getTicketDetail(await requireViewer(), number), { revalidate: false });
}
