import { RotateCcwIcon, Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Card } from "@/components/ui/card";
import { TablePagination } from "@/components/data-table/TablePagination";
import { MasterDataTabs } from "@/components/admin/AdminTabs";
import { UserTable, type OrgOption, type RoleOption, type UserRow } from "@/components/admin/UserTable";

/**
 * T-D10 · Master Data – User
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node h7fKBe), 1440x774 px.
 * Data: `listUsers(v, q)` + sesi aktif per user, `organizationsList()`, `rolesForSelect()` (PRD §5.1, §11.6).
 */
export type TD10Props = {
  rows: UserRow[];
  total: number;
  page: number;
  size: number;
  pageCount: number;
  orgs: OrgOption[];
  roles: RoleOption[];
  canCreate: boolean;
  canUpdate: boolean;
  canExport: boolean;
};

export default function TD10MasterDataUserModul(p: TD10Props) {
  const t = useTranslations("TD10");
  const tt = useTranslations("table");
  const from = p.total === 0 ? 0 : (p.page - 1) * p.size + 1;
  const to = Math.min(p.page * p.size, p.total);
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
        <MasterDataTabs active="user" />
        <Card as="div" padded={false} className="h-fit shrink-0">
          <UserTable rows={p.rows} total={p.total} orgs={p.orgs} roles={p.roles} canCreate={p.canCreate} canUpdate={p.canUpdate} canExport={p.canExport} />
          <TablePagination urlState summary={tt("summary", { from, to, total: p.total })} pageCount={p.pageCount} />
        </Card>
        {p.canUpdate && (
          <div className="w-fit h-fit shrink-0 flex gap-[16px] items-center">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <RotateCcwIcon className="size-[14px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("legendReset")}</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
              <Trash2Icon className="size-[14px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("legendRevoke")}</div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
