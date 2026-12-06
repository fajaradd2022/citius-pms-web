import { StatusBar } from "@/components/layout/StatusBar";
import { PermissionEditor, type EditableRole, type Matrix } from "@/components/sa/PermissionEditor";
import { SCREEN_CLASS } from "@/components/sa/SAHeader";

/**
 * SA-M18 · Edit Hak Akses (`?id=<roleId>`, PRD §5.1). Matriks dari `listRoles`; simpan lewat
 * `updateRolePermissionsAction`, reset/duplikat/hapus lewat action role.
 */
export default function SAM18EditHakAkses(props: {
  role: EditableRole;
  others: { id: number; name: string; matrix: Matrix }[];
  canUpdate: boolean;
  canCreate: boolean;
  canDelete: boolean;
}) {
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      {/* key: setelah simpan/reset, state lokal mengikuti data server terbaru. */}
      <PermissionEditor key={`${props.role.id}:${props.role.name}:${JSON.stringify(props.role.matrix)}`} {...props} />
    </div>
  );
}
