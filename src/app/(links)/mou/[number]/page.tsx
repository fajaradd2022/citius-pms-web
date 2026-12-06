import { redirect } from "next/navigation";
import { requireViewerPage } from "@/server/dal";
import { androidInstallOffer, isMobileRequest } from "@/server/screen";

/** Link MoU di pesan WA: `/mou/MOU-2612-0007` (PRD §11.2 langkah 1) → halaman tinjau & tanda tangan / editor. */
export default async function MouLink({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  await androidInstallOffer(`/mou/${number}`);
  const v = await requireViewerPage(`/mou/${number}`);
  const mobile = await isMobileRequest();
  const no = encodeURIComponent(number);
  if (v.orgType === "customer") redirect(`${mobile ? "/c-m08" : "/c-d05"}?no=${no}`);
  redirect(`${mobile ? "/t-m15" : "/t-d07"}?no=${no}`);
}
