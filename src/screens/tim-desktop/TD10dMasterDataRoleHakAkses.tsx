import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { MasterDataTabs } from "@/components/admin/AdminTabs";
import { RoleEditor, type RoleItem } from "@/components/admin/RoleEditor";

/**
 * T-D10d · Master Data – Role & Hak Akses
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node bqDRH), 1680x1355 px.
 * Data: `listRoles(v)` (role, jumlah user, matriks izin, izin aktif/total) - PRD §5.1.
 */
export type TD10dProps = { roles: RoleItem[]; initialRoleId?: number; canCreate: boolean; canUpdate: boolean; canDelete: boolean };

export default function TD10dMasterDataRoleHakAkses(p: TD10dProps) {
  const t = useTranslations("TD10d");
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
        <MasterDataTabs active="role" />
        <RoleEditor roles={p.roles} initialRoleId={p.initialRoleId} canCreate={p.canCreate} canUpdate={p.canUpdate} canDelete={p.canDelete} />
      </div>
    </>
  );
}
