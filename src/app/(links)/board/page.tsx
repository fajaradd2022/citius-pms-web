import { redirect } from "next/navigation";
import { requireViewerPage } from "@/server/dal";
import { isMobileRequest } from "@/server/screen";

/** Link kartu di WA: `/board?card=482` (PRD §10.3) → board (desktop: modal kartu terbuka; mobile: detail kartu). */
export default async function BoardLink({ searchParams }: { searchParams: Promise<{ card?: string }> }) {
  const { card } = await searchParams;
  await requireViewerPage(`/board${card ? `?card=${card}` : ""}`);
  const mobile = await isMobileRequest();
  if (card) redirect(mobile ? `/t-m05?card=${card}` : `/t-d04?card=${card}`);
  redirect(mobile ? "/t-m03" : "/t-d04");
}
