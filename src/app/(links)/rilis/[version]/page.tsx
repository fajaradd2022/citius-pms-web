import { redirect } from "next/navigation";
import { requireViewerPage } from "@/server/dal";
import { isMobileRequest } from "@/server/screen";

/** Link rilis di WA: `/rilis/v1.1` (PRD §11.3) → Riwayat Rilis (customer) / Daftar Release (tim). */
export default async function ReleaseLink({ params }: { params: Promise<{ version: string }> }) {
  const { version } = await params;
  const v = await requireViewerPage(`/rilis/${version}`);
  const mobile = await isMobileRequest();
  const q = `?v=${encodeURIComponent(decodeURIComponent(version))}`;
  if (v.orgType === "customer") redirect(`${mobile ? "/c-m16" : "/c-d07"}${q}`);
  redirect(`${mobile ? "/t-m11" : "/t-d09a"}${q}`);
}
