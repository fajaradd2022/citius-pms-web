import { headers } from "next/headers";
import { one, type SearchParams } from "@/server/params";
import { getSetting } from "@/server/settings";
import Screen from "@/screens/customer-mobile/CM12TawaranInstallAppDariLinkWA";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M12");

/**
 * `/c-m12?next=/t/C-2612-0014` - dialihkan dari link WA (`androidInstallOffer`) di browser Android tanpa aplikasi.
 * Tidak memerlukan login (sesi opsional dibaca layout `(mobile)`); `next` hanya path internal.
 */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const raw = one((await searchParams).next) ?? "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/c-m12") ? raw : "/";
  const [general, h] = await Promise.all([getSetting("general"), headers()]);
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "pms.citius.id";
  const intentUrl = `intent://${host}${next}#Intent;scheme=https;package=id.citius.pms;end`;
  return <Screen apkUrl={general.apkUrl} next={next} intentUrl={intentUrl} />;
}
