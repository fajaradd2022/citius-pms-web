import "server-only";
import { TICKET_VIEWS, type TicketQuery } from "@/server/services/ticket-query";

/** searchParams halaman (Next 16: Promise) → objek mentah. */
export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const SORTS = ["number", "reportedAt", "module", "title", "status", "updatedAt", "priority"] as const;

/** Parameter tabel tiket dari URL (`view`, `q`, `page`, `size`, `sort`, `dir`). */
export function ticketQueryFrom(sp: Record<string, string | string[] | undefined>, defaults: Partial<TicketQuery> = {}): TicketQuery {
  const view = one(sp.view);
  const sort = one(sp.sort);
  return {
    ...defaults,
    view: view && (TICKET_VIEWS as readonly string[]).includes(view) ? (view as TicketQuery["view"]) : defaults.view,
    q: one(sp.q) ?? undefined,
    page: Number(one(sp.page) ?? 1) || 1,
    size: Number(one(sp.size) ?? defaults.size ?? 10) || 10,
    sort: sort && (SORTS as readonly string[]).includes(sort) ? (sort as TicketQuery["sort"]) : undefined,
    dir: one(sp.dir) === "asc" ? "asc" : "desc",
  };
}
