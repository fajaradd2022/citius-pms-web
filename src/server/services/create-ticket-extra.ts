import "server-only";
import { can, type Viewer } from "@/server/access";
import { NotFoundError } from "@/server/errors";
import { activeModules } from "@/server/services/admin";
import { closePreview } from "@/server/services/cr";
import { getTicketDetail } from "@/server/services/ticket-query";
import { getDraft } from "@/server/services/tickets";
import { ticketFromSlug } from "@/lib/labels";

/**
 * Data awal halaman Buat Tiket (C-D02, C-M03, C-M04) - dipakai bersama desktop & mobile.
 * - `draft`: jawaban tersimpan (PRD §8.5 no. 5); tidak dipakai saat Ubah Permintaan.
 * - `replace`: CR lama untuk Ubah Permintaan (PRD §11.5) bila `?ganti=` valid & boleh diganti.
 */
export type ReplaceInfo = {
  ticketId: number;
  number: string;
  moduleId: number;
  description: string;
  expectedResult: string;
  /** Kredit yang dipotong saat CR lama dihentikan (dihitung backend). */
  consumed: number;
};

/**
 * `?ganti=` tidak bisa dipakai - dikirim sebagai kode, teksnya diterjemahkan di UI
 * (katalog `createTicket.replace.<code>`).
 */
export type ReplaceError = { code: "notChangeable" | "notFound"; number: string };

export type CreateTicketSetup = {
  modules: { id: number; name: string }[];
  draft: { answers: Record<string, unknown>; step: string; savedAt: string } | null;
  replace: ReplaceInfo | null;
  /** Pesan bila `?ganti=` tidak bisa dipakai (tiket tidak ada / bukan CR tahap developer). */
  replaceError: ReplaceError | null;
  canCreate: boolean;
};

export async function loadCreateTicketSetup(v: Viewer, ganti?: string | null): Promise<CreateTicketSetup> {
  const modules = await activeModules();
  if (ganti) {
    const number = ticketFromSlug(ganti);
    try {
      const t = await getTicketDetail(v, number);
      if (!t.actions.changeRequest) {
        return { modules, draft: null, replace: null, replaceError: { code: "notChangeable", number: t.number }, canCreate: can(v, "tickets", "create") };
      }
      const preview = await closePreview(v, t.id);
      return {
        modules,
        draft: null,
        replace: { ticketId: t.id, number: t.number, moduleId: t.moduleId, description: t.description, expectedResult: t.expectedResult ?? "", consumed: preview.consumed },
        replaceError: null,
        canCreate: true,
      };
    } catch (e) {
      if (e instanceof NotFoundError) return { modules, draft: null, replace: null, replaceError: { code: "notFound", number }, canCreate: can(v, "tickets", "create") };
      throw e;
    }
  }
  const d = can(v, "tickets", "create") ? await getDraft(v) : null;
  return {
    modules,
    draft: d ? { answers: d.answers, step: d.step, savedAt: d.updatedAt.toISOString() } : null,
    replace: null,
    replaceError: null,
    canCreate: can(v, "tickets", "create"),
  };
}
