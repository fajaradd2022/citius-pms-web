"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Building2Icon,
  ChartColumnIcon,
  CheckIcon,
  CopyIcon,
  DatabaseIcon,
  FilePenLineIcon,
  HistoryIcon,
  InboxIcon,
  InfoIcon,
  KanbanIcon,
  LayoutDashboardIcon,
  LightbulbIcon,
  ListChecksIcon,
  LockIcon,
  PlusIcon,
  RocketIcon,
  RotateCcwIcon,
  SettingsIcon,
  ShieldCheckIcon,
  ShieldIcon,
  Trash2Icon,
  UploadIcon,
  UserCogIcon,
  UsersIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import { createRoleAction, deleteRoleAction, duplicateRoleAction, resetRoleAction, updateRoleInfoAction, updateRolePermissionsAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Popover } from "@/components/ui/controls";
import { toast } from "@/components/ui/toast";
import { Check } from "@/components/admin/settings-ui";
import { useRoleText } from "@/components/admin/role-labels";
import { useLabels } from "@/i18n/labels";
import { fmtDateTime } from "@/lib/labels";
import { CUSTOMER_FORBIDDEN, FEATURE_KEYS, FEATURES, PERMISSIONS, SUPER_ADMIN_ONLY, sanitizeRow, type DataScope, type FeatureKey, type Permission, type PermissionRow } from "@/lib/rbac";

/**
 * Role & Hak Akses (T-D10d, PRD §5.1): daftar role + matriks izin per menu/fitur.
 * Izin yang tidak relevan tampil "—"; fitur terlarang untuk role customer tampil abu-abu; Super Admin terkunci.
 * Simpan → `updateRolePermissionsAction` (server menerapkan batas aman & mencatat Audit Log per menu).
 */
export type RoleItem = {
  id: number;
  name: string;
  description: string;
  orgType: "customer" | "vendor";
  systemKey: string | null;
  isSystem: boolean;
  isLocked: boolean;
  users: number;
  matrix: Record<FeatureKey, PermissionRow>;
  granted: number;
  total: number;
  updatedAt: Date | string;
  updatedByName: string | null;
};

type Matrix = Record<FeatureKey, PermissionRow>;
type Draft = { matrix: Matrix; name: string; description: string };

const ICON: Record<FeatureKey, LucideIcon> = {
  dashboard: LayoutDashboardIcon,
  tickets: InboxIcon,
  ticket_import: UploadIcon,
  classification: LightbulbIcon,
  board: KanbanIcon,
  my_tasks: ListChecksIcon,
  scope: FilePenLineIcon,
  credit: WalletIcon,
  release: RocketIcon,
  reports: ChartColumnIcon,
  md_users: UsersIcon,
  md_modules: DatabaseIcon,
  roles: ShieldCheckIcon,
  settings: SettingsIcon,
  audit_log: HistoryIcon,
};
const GROUPS = ["Operasional", "Dokumen & Kredit", "Administrasi"] as const;
/** Lebar kolom izin; label dari `enums.permission` (huruf besar di header). */
const PERM_HEAD: Record<Permission, { w: string }> = {
  view: { w: "w-[80px]" },
  create: { w: "w-[80px]" },
  update: { w: "w-[80px]" },
  delete: { w: "w-[80px]" },
  approve: { w: "w-[90px]" },
  export: { w: "w-[80px]" },
};

const FULL: PermissionRow = { view: true, create: true, update: true, delete: true, approve: true, export: true, scope: "all" };

function tileOf(r: RoleItem): { icon: LucideIcon; bg: string; fg: string } {
  if (r.isLocked) return { icon: ShieldIcon, bg: "bg-primary-tint", fg: "text-primary-hover" };
  if (r.orgType === "customer") return r.systemKey === "approver" ? { icon: Building2Icon, bg: "bg-purple-tint", fg: "text-[#5B21B6]" } : r.isSystem ? { icon: Building2Icon, bg: "bg-[#CCFBF1]", fg: "text-[#115E59]" } : { icon: Building2Icon, bg: "bg-line-2", fg: "text-ink-soft" };
  const m: Record<string, { bg: string; fg: string }> = {
    l1: { bg: "bg-info-tint", fg: "text-[#1D4ED8]" },
    l2: { bg: "bg-[#FFEDD5]", fg: "text-[#9A3412]" },
    l3: { bg: "bg-[#E0E7FF]", fg: "text-navy" },
    l4: { bg: "bg-line", fg: "text-ink" },
  };
  return { icon: UserCogIcon, ...(m[r.systemKey ?? ""] ?? { bg: "bg-line-2", fg: "text-ink-soft" }) };
}

const forbidden = (f: FeatureKey, orgType: "customer" | "vendor") => (orgType === "customer" && CUSTOMER_FORBIDDEN.includes(f)) || SUPER_ADMIN_ONLY.includes(f);

function counts(matrix: Matrix, orgType: "customer" | "vendor") {
  let granted = 0;
  let total = 0;
  for (const f of FEATURE_KEYS) {
    const cap = sanitizeRow(f, FULL, orgType);
    const row = sanitizeRow(f, matrix[f], orgType);
    for (const p of PERMISSIONS) if (cap[p]) {
      total++;
      if (row[p]) granted++;
    }
  }
  return { granted, total };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** Terapkan aturan "—" & batas aman customer seperti server, agar status "belum disimpan" akurat. */
function normalize(m: Matrix, orgType: "customer" | "vendor"): Matrix {
  const out = {} as Matrix;
  for (const f of FEATURE_KEYS) out[f] = sanitizeRow(f, m[f], orgType);
  return out;
}

export function RoleEditor({ roles, initialRoleId, canCreate, canUpdate, canDelete }: { roles: RoleItem[]; initialRoleId?: number; canCreate: boolean; canUpdate: boolean; canDelete: boolean }) {
  const router = useRouter();
  const t = useTranslations("admin.roles");
  const tu = useTranslations("admin.ui");
  const L = useLabels();
  const rt = useRoleText();
  const [selectedId, setSelectedId] = useState(initialRoleId && roles.some((r) => r.id === initialRoleId) ? initialRoleId : (roles.find((r) => r.systemKey === "l2")?.id ?? roles[0]?.id));
  const [edits, setEdits] = useState<Record<number, Draft>>({});
  const role = roles.find((r) => r.id === selectedId) ?? roles[0];
  const original: Draft | null = role ? { matrix: role.matrix, name: role.name, description: role.description } : null;
  const draft = (role && edits[role.id]) ?? original;
  const matrixDirty = !!role && !!draft && !same(normalize(draft.matrix, role.orgType), role.matrix);
  const infoDirty = !!role && !!draft && (draft.name.trim() !== role.name || draft.description.trim() !== role.description);
  const dirty = matrixDirty || infoDirty;
  const editable = canUpdate && !!role && !role.isLocked;
  const [saving, setSaving] = useState(false);

  const savePerms = useAction(updateRolePermissionsAction, { success: t("permsSavedToast"), description: t("permsSavedToastDesc") });
  const saveInfo = useAction(updateRoleInfoAction, { success: t("infoSavedToast") });
  // Catatan: opsi useAction ditangkap sekali, jadi tindak lanjut yang bergantung pada role terpilih ditulis di onConfirm.
  const reset = useAction(resetRoleAction, { success: t("resetToast"), description: tu("auditLogged") });
  const dup = useAction(duplicateRoleAction, { success: t("duplicatedToast"), description: t("duplicatedToastDesc") });
  const del = useAction(deleteRoleAction, { success: t("deletedToast") });

  function select(id: number, force = false) {
    if (!force && dirty && !window.confirm(t("discardConfirm"))) return;
    if (!force && dirty && role) discard();
    setSelectedId(id);
    window.history.replaceState(null, "", `?role=${id}`);
  }
  function discard(id = role?.id) {
    if (id === undefined) return;
    setEdits((e) => {
      const n = { ...e };
      delete n[id];
      return n;
    });
  }
  const update = (fn: (d: Draft) => Draft) => role && draft && setEdits((e) => ({ ...e, [role.id]: fn(e[role.id] ?? draft) }));
  const setPerm = (f: FeatureKey, p: Permission, on: boolean) =>
    update((d) => {
      const row = { ...d.matrix[f], [p]: on };
      if (p === "view" && !on) for (const q of PERMISSIONS) row[q] = false; // tanpa Lihat, izin lain tidak berarti
      if (p !== "view" && on) row.view = true;
      return { ...d, matrix: { ...d.matrix, [f]: row } };
    });
  const setScope = (f: FeatureKey, scope: DataScope) => update((d) => ({ ...d, matrix: { ...d.matrix, [f]: { ...d.matrix[f], scope } } }));
  const copyFrom = (src: RoleItem) => {
    if (!role) return;
    const m = {} as Matrix;
    for (const f of FEATURE_KEYS) m[f] = sanitizeRow(f, src.matrix[f], role.orgType);
    update((d) => ({ ...d, matrix: m }));
    toast(t("copiedToast", { name: rt.name(src) }), { description: t("copiedToastDesc"), tone: "info" });
  };

  const onSave = async () => {
    if (!role || !draft) return;
    setSaving(true);
    try {
      if (infoDirty) {
        const res = await saveInfo.call(role.id, { name: draft.name.trim(), description: draft.description.trim() });
        if (!res.ok) return;
      }
      if (matrixDirty) await savePerms.call(role.id, normalize(draft.matrix, role.orgType));
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  if (!role || !draft) return <div className="text-[13px] text-ink-3">{t("empty")}</div>;
  const c = counts(draft.matrix, role.orgType);
  const scopeOptions: DataScope[] = role.orgType === "customer" ? ["org", "own"] : ["all", "org", "own"];

  return (
    <div className="w-full h-fit shrink-0 flex gap-[20px] items-start max-xl:flex-col">
      {/* Daftar role */}
      <Card as="div" className="max-w-[300px] shrink-0 h-fit gap-[4px] p-[12px] max-xl:w-full">
        <div className="w-full h-fit shrink-0 flex pt-[4px] px-[6px] pb-[10px] items-center">
          <div className="text-[15px] text-ink font-bold whitespace-nowrap">{t("listTitle")}</div>
          <div className="flex-1 h-[1px] flex items-start" />
          {canCreate && <NewRoleDialog roles={roles} onCreated={(id) => select(id, true)} />}
        </div>
        {roles.map((r) => {
          const on = r.id === role.id;
          const tile = tileOf(r);
          const Icon = tile.icon;
          return (
            <button key={r.id} type="button" aria-current={on ? "true" : undefined} onClick={() => !on && select(r.id)} className={`w-full h-fit shrink-0 flex gap-[10px] p-[10px] items-center rounded-[9px] text-left ${on ? "bg-primary-tint outline outline-primary outline-offset-[-0.5px]" : "hover:bg-canvas"}`}>
              <div className={`size-[30px] shrink-0 flex justify-center items-center rounded-[8px] ${tile.bg}`}>
                <Icon className={`size-[15px] shrink-0 ${tile.fg}`} />
              </div>
              <div className="flex-1 min-w-0 h-fit flex flex-col gap-[1px] items-start">
                <div className={`text-[13px] truncate max-w-full ${on ? "text-primary-hover font-bold" : "text-ink font-semibold"}`}>{(on && edits[r.id]?.name.trim()) || rt.name(r)}</div>
                <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">{t("listMeta", { side: t(`side.${r.orgType}`), users: r.users, granted: r.granted, total: r.total })}</div>
              </div>
              {r.isLocked && <LockIcon aria-label={t("locked")} className="size-[13px] shrink-0 text-ink-3" />}
              {!r.isSystem && (
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">{t("custom")}</div>
                </div>
              )}
              {edits[r.id] && !on && <span title={t("unsaved")} className="size-[8px] shrink-0 rounded-full bg-warning" />}
            </button>
          );
        })}
        <div className="w-full h-fit shrink-0 flex gap-[6px] pt-[10px] px-[6px] pb-[4px] items-start">
          <InfoIcon className="size-[13px] shrink-0 text-ink-3" />
          <div className="text-[11px] leading-[16px] flex-1 text-ink-3 font-normal">{t("listHint")}</div>
        </div>
      </Card>

      {/* Editor */}
      <div className="flex-1 h-fit flex flex-col gap-[16px] items-start max-xl:w-full min-w-0">
        <Card as="div" className="h-fit shrink-0 flex-row flex-wrap gap-[20px] px-[22px] py-[18px] items-center">
          <div className="flex-1 min-w-[320px] h-fit flex flex-wrap gap-[14px] items-end">
            <div className="w-full max-w-[260px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("name")}</div>
              <label className={`w-full h-[40px] shrink-0 flex gap-[8px] px-[12px] items-center outline outline-line outline-offset-[-0.5px] rounded-[9px] focus-within:outline-primary focus-within:outline-[1.5px] ${editable ? "bg-surface cursor-text" : "bg-line-2"}`}>
                <input type="text" aria-label={t("name")} value={editable ? draft.name : rt.name(role)} disabled={!editable} maxLength={60} onChange={(e) => update((d) => ({ ...d, name: e.target.value }))} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
              </label>
            </div>
            <div className="flex-1 min-w-[200px] h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("description")}</div>
              <label className={`w-full h-[40px] shrink-0 flex gap-[8px] px-[12px] items-center outline outline-line outline-offset-[-0.5px] rounded-[9px] max-w-full focus-within:outline-primary focus-within:outline-[1.5px] ${editable ? "bg-surface cursor-text" : "bg-line-2"}`}>
                <input type="text" aria-label={t("descriptionLabel")} value={editable ? draft.description : rt.description(role)} disabled={!editable} maxLength={200} onChange={(e) => update((d) => ({ ...d, description: e.target.value }))} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
              </label>
            </div>
            <div className="w-[150px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("party")}</div>
              <div title={t("partyFixed")} className="w-full h-[40px] shrink-0 flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[9px]">
                <div className="text-[14px] text-ink font-normal whitespace-nowrap">{t(`partyName.${role.orgType}`)}</div>
              </div>
            </div>
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[8px] items-start">
            {canCreate && !role.isLocked && (
              <ConfirmButton
                className={buttonClass("secondary", "sm", "rounded-[9px] py-[7px]")}
                spec={{ icon: CopyIcon, tone: "info", title: t("duplicateTitle", { name: rt.name(role) }), description: t("duplicateDesc"), confirm: t("duplicate"), confirmIcon: CopyIcon }}
                onConfirm={async () => {
                  const res = await dup.call(role.id);
                  if (res.ok) select(res.data.id, true);
                  return res;
                }}
              >
                <CopyIcon aria-label={t("duplicateRole")} className="size-[15px] shrink-0 text-ink" />
              </ConfirmButton>
            )}
            {canDelete && !role.isSystem && (
              <ConfirmButton
                disabled={role.users > 0}
                className={buttonClass("soft", "sm", "rounded-[9px] py-[7px] disabled:opacity-40")}
                spec={{ icon: Trash2Icon, tone: "danger", title: t("deleteTitle", { name: role.name }), description: t("deleteDesc"), confirm: t("deleteRole"), confirmIcon: Trash2Icon }}
                onConfirm={async () => {
                  const id = role.id;
                  const res = await del.call(id);
                  if (res.ok) {
                    discard(id);
                    select(roles.find((r) => r.id !== id)?.id ?? 0, true);
                  }
                  return res;
                }}
              >
                <Trash2Icon aria-label={role.users > 0 ? t("stillUsed", { count: role.users }) : t("deleteRole")} className="size-[15px] shrink-0 text-danger-dark" />
              </ConfirmButton>
            )}
          </div>
        </Card>
        <div className="w-full h-fit shrink-0 flex gap-[10px] py-[11px] px-[16px] items-center bg-info-tint rounded-[10px]">
          <InfoIcon className="size-[16px] shrink-0 text-info-dark" />
          <div className="text-[13px] leading-[19px] flex-1 text-info-dark font-normal">
            {role.isLocked
              ? t("lockedInfo")
              : t("editInfo")}
          </div>
        </div>
        <Card as="div" padded={false} className="h-fit shrink-0">
          <div className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[16px] items-center flex-wrap">
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">{t("matrixTitle")}</div>
            <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-line-2 rounded-full">
              <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap" data-count>
                {t("activeCount", { granted: c.granted, total: c.total })}
              </div>
            </div>
            <div className="flex-1 h-[1px] flex items-start" />
            {editable && role.isSystem && (
              <ConfirmButton
                className={buttonClass("secondary", "sm", "rounded-[9px] py-[7px]")}
                spec={{ icon: RotateCcwIcon, tone: "warning", title: t("resetTitle", { name: rt.name(role) }), description: t("resetDesc"), confirm: t("reset"), confirmIcon: RotateCcwIcon }}
                onConfirm={async () => {
                  const id = role.id;
                  const res = await reset.call(id);
                  if (res.ok) discard(id);
                  return res;
                }}
              >
                <RotateCcwIcon className="size-[15px] shrink-0" />
                {t("reset")}
              </ConfirmButton>
            )}
            {editable && (
              <Popover
                align="right"
                panelClassName="w-[260px] max-h-[320px] overflow-y-auto"
                triggerClassName={buttonClass("secondary", "sm", "flex w-fit rounded-[9px] py-[7px]")}
                trigger={
                  <>
                    <CopyIcon className="size-[15px] shrink-0" />
                    {t("copyFrom")}
                  </>
                }
              >
                {(close) => (
                  <>
                    <div className="px-[8px] py-[6px] text-[12px] font-semibold text-ink-2">{t("copyFromTitle")}</div>
                    {roles
                      .filter((r) => r.id !== role.id)
                      .map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            copyFrom(r);
                            close();
                          }}
                          className="flex w-full items-center gap-[8px] rounded-[8px] px-[8px] py-[7px] text-left text-[13px] text-ink hover:bg-canvas"
                        >
                          <span className="min-w-0 flex-1 truncate">{rt.name(r)}</span>
                          <span className="text-[11px] text-ink-3">{t(`side.${r.orgType}`)}</span>
                        </button>
                      ))}
                  </>
                )}
              </Popover>
            )}
          </div>
          <div data-table-scroll className="w-full overflow-x-auto">
            <div role="table" aria-label={t("matrixLabel", { name: rt.name(role) })} className="w-full min-w-[1048px]">
              <div role="row" className="w-full h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
                <div role="columnheader" className="flex-1 h-full flex px-[16px] items-center">
                  <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("colFeature")}</div>
                </div>
                {PERMISSIONS.map((p) => (
                  <div key={p} role="columnheader" className={`${PERM_HEAD[p].w} shrink-0 h-full flex justify-center items-center`}>
                    <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{L.permission(p).toUpperCase()}</div>
                  </div>
                ))}
                <div role="columnheader" className="w-[170px] shrink-0 h-full flex items-center">
                  <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("colScope")}</div>
                </div>
              </div>
              {GROUPS.map((g) => (
                <Fragment key={g}>
                  <div className="w-full h-[34.5px] shrink-0 flex px-[16px] items-center bg-[#FCFCFD] border-b border-line-2 -mb-[0.5px]">
                    <div className="text-[11px] text-ink-3 font-bold tracking-[0.5px] whitespace-nowrap">{L.featureGroup(g).toUpperCase()}</div>
                  </div>
                  {FEATURE_KEYS.filter((f) => FEATURES[f].group === g).map((f) => {
                    const info = FEATURES[f];
                    const Icon = ICON[f];
                    const blocked = !role.isLocked && forbidden(f, role.orgType);
                    const row = draft.matrix[f];
                    const label = L.feature(f);
                    const hints = Object.keys(info.hint ?? {}).map((p) => `${L.permission(p)} = ${t(`featureHints.${f}.${p}`)}`);
                    const note = blocked ? (SUPER_ADMIN_ONLY.includes(f) ? t("superAdminOnly") : t("notForCustomer")) : hints.join(" · ");
                    return (
                      <div key={f} role="row" className="w-full h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px]">
                        <div role="rowheader" className="flex-1 h-full flex gap-[10px] px-[16px] items-center min-w-0">
                          <Icon className="size-[16px] shrink-0 text-ink-2" />
                          <div className="min-w-0 flex flex-col gap-[1px] items-start">
                            <div className={`text-[13px] font-semibold whitespace-nowrap ${blocked ? "text-ink-3" : "text-ink"}`}>{label}</div>
                            {note && <div className="text-[11px] text-ink-3 font-normal truncate max-w-full">{note}</div>}
                          </div>
                        </div>
                        {PERMISSIONS.map((p) => (
                          <div key={p} role="cell" className={`${PERM_HEAD[p].w} shrink-0 h-full flex justify-center items-center`}>
                            {!info.applicable.includes(p) ? (
                              <div aria-label={t("notApplicable")} className="text-[13px] text-line font-normal whitespace-nowrap">—</div>
                            ) : blocked ? (
                              <div aria-label={t("notAvailable")} className="size-[20px] shrink-0 bg-line-2 outline-[1.5px] outline-line-strong outline-offset-[-0.75px] rounded-[5px]" />
                            ) : (
                              <Check size={20} label={`${label} – ${L.permission(p)}`} checked={role.isLocked ? true : row[p]} disabled={!editable} onChange={(on) => setPerm(f, p, on)} />
                            )}
                          </div>
                        ))}
                        <div role="cell" className="w-[170px] shrink-0 h-full flex items-center">
                          {blocked || (!role.isLocked && !row.view) ? (
                            <div className="text-[13px] text-ink-3 font-normal whitespace-nowrap">—</div>
                          ) : role.isLocked || !editable ? (
                            <div className="w-[150px] shrink-0 h-[34px] flex px-[10px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[8px]">
                              <div className="text-[12px] text-ink font-normal whitespace-nowrap">{L.dataScope(role.isLocked ? "all" : row.scope)}</div>
                            </div>
                          ) : (
                            <select
                              aria-label={t("scopeOf", { feature: label })}
                              value={role.orgType === "customer" && row.scope === "all" ? "org" : row.scope}
                              onChange={(e) => setScope(f, e.target.value as DataScope)}
                              className="w-[150px] shrink-0 h-[34px] px-[10px] bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] text-[12px] text-ink focus:outline-primary"
                            >
                              {scopeOptions.map((s) => (
                                <option key={s} value={s}>
                                  {L.dataScope(s)}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </Fragment>
              ))}
            </div>
          </div>
        </Card>
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-center max-w-full flex-wrap">
          <HistoryIcon className="size-[14px] shrink-0 text-ink-3" />
          <div className="text-[12px] text-ink-3 font-normal">
            {t("lastChanged", { name: role.updatedByName ?? t("system"), date: fmtDateTime(role.updatedAt) })}
          </div>
          <div className="flex-1 h-[1px] flex items-start" />
          {editable && (
            <>
              {dirty && <span className="text-[12px] text-warning-dark font-medium">{t("unsaved")}</span>}
              <Button variant="ghost" disabled={!dirty || saving} onClick={() => discard()} className="rounded-[9px] hover:bg-surface hover:text-ink-2 disabled:opacity-50">
                {t("discard")}
              </Button>
              <Button icon={CheckIcon} iconClassName="size-[15px]" disabled={!dirty || saving || draft.name.trim().length < 3} onClick={onSave} className="rounded-[9px] disabled:opacity-50">
                {saving ? tu("saving") : t("save")}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const FIELD = "h-[40px] w-full rounded-[10px] bg-surface px-[12px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary";

function NewRoleDialog({ roles, onCreated }: { roles: RoleItem[]; onCreated: (id: number) => void }) {
  const t = useTranslations("admin.roles");
  const tc = useTranslations("common");
  const rt = useRoleText();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [orgType, setOrgType] = useState<"customer" | "vendor">("customer");
  const [copyFrom, setCopyFrom] = useState<number | "">("");
  const { call, pending } = useAction(createRoleAction, {
    success: t("createdToast"),
    description: t("createdToastDesc"),
    onSuccess: (d) => {
      setOpen(false);
      onCreated(d.id);
    },
  });
  const valid = name.trim().length >= 3;
  return (
    <>
      <Button
        size="sm"
        icon={PlusIcon}
        iconClassName="size-[15px]"
        onClick={() => {
          setName("");
          setDescription("");
          setCopyFrom("");
          setOpen(true);
        }}
        className="rounded-[9px] py-[7px]"
      >
        {t("newRole")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} label={t("newRole")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) call({ name: name.trim(), description: description.trim(), orgType, copyFromRoleId: copyFrom === "" ? undefined : copyFrom });
          }}
          className="flex w-full max-w-[480px] flex-col gap-[14px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]"
        >
          <h2 className="text-[17px] font-bold text-ink">{t("newRole")}</h2>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("name")}
            <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder={t("namePlaceholder")} className={FIELD} />
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("description")}
            <input value={description} maxLength={200} onChange={(e) => setDescription(e.target.value)} placeholder={t("descriptionPlaceholder")} className={FIELD} />
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("party")}
            <select value={orgType} onChange={(e) => setOrgType(e.target.value as "customer" | "vendor")} className={FIELD}>
              <option value="customer">{t("partyName.customer")}</option>
              <option value="vendor">{t("partyName.vendor")}</option>
            </select>
            <span className="text-[12px] font-normal text-ink-2">{t("partyHint")}</span>
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("copyFrom")}
            <select value={copyFrom} onChange={(e) => setCopyFrom(e.target.value === "" ? "" : Number(e.target.value))} className={FIELD}>
              <option value="">{t("startEmpty")}</option>
              {roles
                .filter((r) => r.orgType === orgType)
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    {rt.name(r)}
                  </option>
                ))}
            </select>
          </label>
          <div className="flex justify-end gap-[10px]">
            <DialogClose className={buttonClass("secondary", "md")}>{tc("cancel")}</DialogClose>
            <Button type="submit" disabled={!valid || pending} className="disabled:opacity-50">
              {t("create")}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
