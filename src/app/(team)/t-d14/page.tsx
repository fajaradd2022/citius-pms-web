import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { describeAgent } from "@/server/services/account";
import { listAuditLogs } from "@/server/services/admin";
import { auditActors } from "@/server/services/docs-extra";
import Screen from "@/screens/tim-desktop/TD14AuditLogSuperAdmin";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D14");

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const ACTIONS = ["create", "update", "delete", "approve", "login"];

/** `/t-d14?q=&module=&action=&actor=<userId|system>&from=&to=&page=&size=` */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D14");
  const sp = await searchParams;
  const action = one(sp.action) ?? "";
  const from = one(sp.from) ?? "";
  const to = one(sp.to) ?? "";
  const filters = {
    module: one(sp.module) ?? "",
    action: ACTIONS.includes(action) ? action : "",
    actor: one(sp.actor) ?? "",
    from: ISO.test(from) ? from : "",
    to: ISO.test(to) ? to : "",
  };
  const [data, actors] = await Promise.all([
    listAuditLogs(v, {
      q: one(sp.q),
      module: filters.module || undefined,
      action: filters.action || undefined,
      actorId: filters.actor || undefined,
      from: filters.from || undefined,
      to: filters.to || undefined,
      page: Number(one(sp.page) ?? 1) || 1,
      size: Number(one(sp.size) ?? 10) || 10,
    }),
    auditActors(v),
  ]);
  return (
    <Screen
      rows={data.rows.map((r) => ({ ...r, device: describeAgent(r.userAgent) }))}
      total={data.total}
      page={data.page}
      size={data.size}
      pageCount={data.pageCount}
      modules={data.modules}
      actors={actors}
      filters={filters}
      canExport={can(v, "audit_log", "export")}
    />
  );
}
