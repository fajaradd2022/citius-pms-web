import { redirect } from "next/navigation";
import { requireViewerPage } from "@/server/dal";
import { androidInstallOffer, isMobileRequest } from "@/server/screen";
import { ticketFromSlug } from "@/lib/labels";

/** Link tiket di pesan WA: `/t/C-2612-0014` (PRD §10.5) → detail tiket sesuai peran & perangkat. */
export default async function TicketLink({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await androidInstallOffer(`/t/${slug}`);
  const v = await requireViewerPage(`/t/${slug}`);
  const mobile = await isMobileRequest();
  const no = encodeURIComponent(ticketFromSlug(slug));
  if (v.orgType === "customer") redirect(`${mobile ? "/c-m07" : "/c-d04"}?no=${no}`);
  redirect(`${mobile ? "/t-m17" : "/t-d03"}?no=${no}`);
}
