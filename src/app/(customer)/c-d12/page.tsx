import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { uatHistory, uatInfo } from "@/server/services/customer-extra";
import { listTickets, parseSearch } from "@/server/services/ticket-query";
import Screen, { type UatTab } from "@/screens/customer-desktop/CD12DaftarUAT";
import type { UatRow } from "@/components/customer/UatListTable";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D12");

/** `/c-d12` (Perlu dicek) · `?tab=done|all` · pencarian/urut/halaman di URL. */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D12");
  const sp = await searchParams;
  const [pendingList, history] = await Promise.all([listTickets(v, { status: ["UAT"], size: 100, sort: "updatedAt", dir: "asc" }), uatHistory(v)]);
  const info = await uatInfo(
    v,
    pendingList.rows.map((t) => t.id),
  );

  // Keterangan baris (catatan UAT, "Dicek …", "Otomatis OK …") disusun di UatListTable sesuai bahasa.
  const pending: UatRow[] = pendingList.rows.map((t) => {
    const u = info[t.id];
    return {
      key: `p-${t.id}`,
      number: t.number,
      title: t.title,
      module: t.module,
      classification: t.classification,
      readySince: u?.readySince ?? t.updatedAt,
      remainingDays: u?.remainingDays ?? null,
      result: "pending",
      uatNote: u?.note ? u.note.split("\n")[0] : null,
      decidedBy: null,
      decidedAt: null,
      rejectNote: null,
    };
  });
  const done: UatRow[] = history.rows.map((h, i) => ({
    key: `h-${h.ticketId}-${i}`,
    number: h.number,
    title: h.title,
    module: h.module,
    classification: h.classification,
    readySince: h.readySince,
    remainingDays: null,
    result: h.result,
    uatNote: null,
    decidedBy: h.decidedBy,
    decidedAt: h.decidedAt,
    rejectNote: h.result === "rejected" ? h.note : null,
  }));

  const tabRaw = one(sp.tab);
  const tab: UatTab = tabRaw === "done" || tabRaw === "all" ? tabRaw : "pending";
  let rows = tab === "pending" ? pending : tab === "done" ? done : [...pending, ...done];

  const { tokens } = parseSearch(one(sp.q));
  if (tokens.length) {
    const norm = (s: string) => s.toUpperCase().replace(/^(C-\d{4})-/, "$1/");
    rows = rows.filter((r) => tokens.some((tk) => r.number.includes(norm(tk)) || r.title.toLowerCase().includes(tk.toLowerCase()) || r.module.toLowerCase().includes(tk.toLowerCase())));
  }
  const sort = one(sp.sort);
  const dir = one(sp.dir) === "asc" ? 1 : -1;
  if (sort === "number") rows = [...rows].sort((a, b) => a.number.localeCompare(b.number) * dir);
  if (sort === "ready") rows = [...rows].sort((a, b) => (a.readySince ?? "").localeCompare(b.readySince ?? "") * dir);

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
      tab={tab}
      counts={{ pending: pending.length, done: done.length, all: pending.length + done.length }}
      stats={{ pending: pending.length, nearDue: pending.filter((r) => r.remainingDays != null && r.remainingDays <= 1).length, okMonth: history.month.ok, rejectedMonth: history.month.rejected, uatDays: history.uatDays }}
    />
  );
}
