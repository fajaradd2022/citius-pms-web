import { getTranslations } from "next-intl/server";
import { requireScreen } from "@/server/screen";
import { listNotifications } from "@/server/services/account";
import Screen from "@/screens/customer-mobile/CM11NotifikasiInApp";
import { fmtDate, ticketFromSlug } from "@/lib/labels";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M11");

type T = Awaited<ReturnType<typeof getTranslations<"time">>>;

/** Waktu relatif dihitung di server (hindari beda teks saat hydrate). */
function ago(d: Date, now: Date, t: T, justNow: string) {
  const min = Math.floor((now.getTime() - d.getTime()) / 60_000);
  if (min < 1) return justNow;
  if (min < 60) return t("minutesAgo", { n: min });
  const h = Math.floor(min / 60);
  if (h < 24) return t("hoursAgo", { n: h });
  const days = Math.floor(h / 24);
  if (days === 1) return t("yesterday");
  if (days < 7) return t("daysAgo", { n: days });
  return fmtDate(d);
}

/** Link WA (`/t/…`, `/mou/…`, `/rilis/…`) → layar mobile customer langsung (tanpa tawaran install app). */
function screenHref(link: string | null): string | null {
  if (!link) return null;
  const path = link.replace(/^https?:\/\/[^/]+/, "");
  let m: RegExpMatchArray | null;
  if ((m = path.match(/^\/t\/([^/?#]+)/))) return `/c-m07?no=${encodeURIComponent(ticketFromSlug(decodeURIComponent(m[1])))}`;
  if ((m = path.match(/^\/mou\/([^/?#]+)/))) return `/c-m08?no=${encodeURIComponent(decodeURIComponent(m[1]))}`;
  if ((m = path.match(/^\/rilis\/([^/?#]+)/))) return `/c-m16?v=${encodeURIComponent(decodeURIComponent(m[1]))}`;
  if (path.startsWith("/tiket")) return "/c-m06";
  return path.startsWith("/") ? path : null;
}

/**
 * Judul ramah per jenis notifikasi diterjemahkan di `NotificationList` (`customerMobile.notifications.events`);
 * judul tersimpan (bisa berupa sapaan pesan WA "Halo Budi,") hanya cadangan untuk event lain.
 */
const clean = (s: string) => s.replace(/\*/g, "").trim();

export default async function Page() {
  const v = await requireScreen("C-M11");
  const { rows, unread } = await listNotifications(v, 50);
  const [tt, t] = await Promise.all([getTranslations("time"), getTranslations("CM11")]);
  const now = new Date();
  const data = rows.map((r) => ({ id: r.id, event: r.event, title: clean(r.title), body: clean(/^\W*(halo|hello)\b/i.test(r.title) ? r.body : r.body || r.title), href: screenHref(r.link), read: !!r.readAt, ago: ago(r.createdAt, now, tt, t("justNow")) }));
  return <Screen rows={data} unread={unread} />;
}
