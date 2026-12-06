"use server";

import { run } from "@/server/action";
import { requireViewer } from "@/server/dal";
import { linkCardAttachments } from "@/server/services/team-extra";

/** Aksi tambahan layar Tim yang belum ada di actions inti. */

export async function attachCardFilesAction(cardId: number, attachmentIds: number[]) {
  return run(async () => linkCardAttachments(await requireViewer(), cardId, attachmentIds));
}
