import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { listMous } from "@/server/services/mou";
import { parseSearch } from "@/server/services/ticket-query";
import Screen, { type MouFilter } from "@/screens/customer-desktop/CD08DaftarMoU";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D08");

const GROUPS: Record<Exclude<MouFilter, "all">, string[]> = {
  waiting: ["waiting_sign"],
  signed: ["signed", "waiting_credit"],
  rejected: ["rejected", "dispute"],
  expired: ["expired", "cancelled"],
};

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D08");
  const sp = await searchParams;
  const all = await listMous(v);

  const status = one(sp.status);
  const filter: MouFilter = status && status in GROUPS ? (status as MouFilter) : "all";
  const counts = {
    all: all.length,
    ...(Object.fromEntries(Object.entries(GROUPS).map(([k, st]) => [k, all.filter((m) => st.includes(m.status)).length])) as Record<Exclude<MouFilter, "all">, number>),
  };

  // Pencarian (min. 3 karakter / multi dengan `;`): No. MoU atau No. Tiket di dalamnya.
  const { tokens, multi } = parseSearch(one(sp.q));
  const norm = (s: string) => s.toUpperCase().replace(/^(C-\d{4})-/, "$1/");
  const hit = (m: (typeof all)[number], tk: string) => {
    const t = norm(tk);
    return m.number.toUpperCase().includes(t) || m.tickets.some((n) => n.includes(t) || (/^\d+$/.test(tk) && n.endsWith(`/${tk.padStart(4, "0")}`)));
  };
  let rows = filter === "all" ? all : all.filter((m) => GROUPS[filter].includes(m.status));
  if (tokens.length) rows = rows.filter((m) => tokens.some((tk) => hit(m, tk)));
  const notFound = multi ? tokens.filter((tk) => !rows.some((m) => hit(m, tk))) : [];

  // Urutan (default service: menunggu TTD dulu, lalu terbaru).
  const sort = one(sp.sort);
  const dir = one(sp.dir) === "asc" ? 1 : -1;
  const key: Record<string, (m: (typeof all)[number]) => string | number> = {
    number: (m) => m.number,
    date: (m) => (m.sentAt ?? m.createdAt).getTime(),
    total: (m) => Number(m.totalMandays),
    status: (m) => m.status,
  };
  if (sort && key[sort]) rows = [...rows].sort((a, b) => (key[sort](a) > key[sort](b) ? dir : key[sort](a) < key[sort](b) ? -dir : 0));

  const size = Math.min(Math.max(Number(one(sp.size) ?? 10) || 10, 5), 100);
  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(Math.max(Number(one(sp.page) ?? 1) || 1, 1), pageCount);

  return (
    <Screen
      rows={rows.slice((page - 1) * size, page * size)}
      total={rows.length}
      page={page}
      size={size}
      pageCount={pageCount}
      notFound={notFound}
      filter={filter}
      counts={counts}
      canExport={can(v, "mou", "export")}
    />
  );
}
