import { ticketFromSlug } from "@/lib/labels";

/**
 * Link dari service (Tugas Saya, notifikasi) memakai rute pendek `/board?card=`, `/t/<slug>`, `/mou/<no>`,
 * `/rilis/<versi>` yang dialihkan menurut user-agent. Di layar mobile tim langsung arahkan ke layar mobile
 * agar tidak bergantung pada deteksi perangkat (mis. bingkai mobile di browser desktop).
 */
export function teamMobileHref(href: string | null | undefined): string | null {
  if (!href) return null;
  const card = href.match(/^\/board\?card=(\d+)/);
  if (card) return `/t-m05?card=${card[1]}`;
  if (href === "/board") return "/t-m03";
  const ticket = href.match(/^\/t\/([^/?#]+)/);
  if (ticket) return `/t-m17?no=${encodeURIComponent(ticketFromSlug(decodeURIComponent(ticket[1])))}`;
  const mou = href.match(/^\/mou\/([^/?#]+)/);
  if (mou) return `/t-m15?no=${encodeURIComponent(decodeURIComponent(mou[1]))}`;
  const rel = href.match(/^\/rilis\/([^/?#]+)/);
  if (rel) return `/t-m11?v=${encodeURIComponent(decodeURIComponent(rel[1]))}`;
  if (href === "/tugas") return "/t-m01";
  if (href === "/tiket") return "/t-m02";
  return href;
}

/** Inisial nama (maks. 2 huruf) untuk avatar. */
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
