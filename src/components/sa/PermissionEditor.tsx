"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ChartColumnIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ClipboardListIcon,
  CopyIcon,
  DatabaseIcon,
  EllipsisVerticalIcon,
  FilePenLineIcon,
  FileUpIcon,
  HistoryIcon,
  InboxIcon,
  KanbanIcon,
  LayersIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  LoaderCircleIcon,
  LockIcon,
  PencilIcon,
  PlusIcon,
  RocketIcon,
  RotateCcwIcon,
  SettingsIcon,
  ShieldCheckIcon,
  Trash2Icon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import { deleteRoleAction, duplicateRoleAction, resetRoleAction, updateRoleInfoAction, updateRolePermissionsAction } from "@/app/actions/admin";
import { BackButton } from "@/components/BackButton";
import { ConfirmButton, ConfirmDialog } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Popover } from "@/components/ui/controls";
import { toast } from "@/components/ui/toast";
import { useLabels } from "@/i18n/labels";
import { FEATURE_KEYS, FEATURES, PERMISSIONS, sanitizeRow, type FeatureKey, type Permission, type PermissionRow } from "@/lib/rbac";
import { roleStyle, useRoleText } from "./role-style";
import { Banner, CONTENT_CLASS, SAHeader } from "./SAHeader";
import { BTN_PRIMARY, FieldLabel, SelectBox, SheetPanel, TextBox, Toggle } from "./ui";

export type Matrix = Record<FeatureKey, PermissionRow>;
export type EditableRole = {
  id: number;
  name: string;
  description: string;
  systemKey: string | null;
  orgType: "customer" | "vendor";
  isSystem: boolean;
  isLocked: boolean;
  users: number;
  matrix: Matrix;
};

const ICON: Record<FeatureKey, LucideIcon> = {
  dashboard: LayoutDashboardIcon,
  tickets: InboxIcon,
  ticket_import: FileUpIcon,
  classification: ClipboardListIcon,
  board: KanbanIcon,
  my_tasks: ListChecksIcon,
  scope: FilePenLineIcon,
  credit: WalletIcon,
  release: RocketIcon,
  reports: ChartColumnIcon,
  md_users: DatabaseIcon,
  md_modules: LayersIcon,
  roles: ShieldCheckIcon,
  settings: SettingsIcon,
  audit_log: HistoryIcon,
};

const GROUPS = ["Operasional", "Dokumen & Kredit", "Administrasi"] as const;
const FULL: PermissionRow = { view: true, create: true, update: true, delete: true, approve: true, export: true, scope: "all" };

/** Izin yang bisa dipakai role ini per fitur (aturan "—" + batas aman customer + khusus Super Admin). */
function usableMask(orgType: "customer" | "vendor", locked: boolean) {
  const out = {} as Record<FeatureKey, Permission[]>;
  for (const f of FEATURE_KEYS) {
    if (locked) {
      out[f] = [...FEATURES[f].applicable];
      continue;
    }
    const m = sanitizeRow(f, FULL, orgType);
    out[f] = PERMISSIONS.filter((p) => m[p]);
  }
  return out;
}

const sanitizeAll = (m: Partial<Matrix>, orgType: "customer" | "vendor") =>
  Object.fromEntries(
    FEATURE_KEYS.map((f) => [f, sanitizeRow(f, m[f] ?? { view: false, create: false, update: false, delete: false, approve: false, export: false, scope: "all" }, orgType)]),
  ) as Matrix;

/**
 * SA-M18 · Edit Hak Akses (PRD §5.1): matriks izin per menu (Lihat · Buat · Ubah · Hapus · Setujui · Export,
 * "—" bila tidak relevan), cakupan data, Salin dari…, Reset default (role bawaan), Duplikat, Hapus (custom tanpa user).
 * Super Admin terkunci. Simpan → `updateRolePermissionsAction` (tercatat di Audit Log per menu).
 */
export function PermissionEditor({ role, others, canUpdate, canCreate, canDelete }: { role: EditableRole; others: { id: number; name: string; matrix: Matrix }[]; canUpdate: boolean; canCreate: boolean; canDelete: boolean }) {
  const t = useTranslations("SAM18");
  const ts = useTranslations("sa");
  const tc = useTranslations("common");
  const L = useLabels();
  const roleText = useRoleText();
  const roleName = roleText.name(role.systemKey, role.name);
  const roleDesc = roleText.description(role.systemKey, role.name, role.description);
  const router = useRouter();
  const locked = role.isLocked;
  const editable = canUpdate && !locked;
  const mask = useMemo(() => usableMask(role.orgType, locked), [role.orgType, locked]);
  const [matrix, setMatrix] = useState<Matrix>(role.matrix);
  const [open, setOpen] = useState<Record<string, boolean>>({ Operasional: true });
  const [copyOpen, setCopyOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [name, setName] = useState(role.name);
  const [desc, setDesc] = useState(role.description);

  const dirty = JSON.stringify(matrix) !== JSON.stringify(role.matrix);
  const count = (fs: readonly FeatureKey[]) => {
    let granted = 0;
    let total = 0;
    for (const f of fs) for (const p of mask[f]) {
      total++;
      if (matrix[f][p]) granted++;
    }
    return { granted, total };
  };
  const all = count(FEATURE_KEYS);

  const save = useAction(updateRolePermissionsAction, { success: (d) => t("toast.saved", { count: d.changed }), description: t("toast.savedDesc") });
  const reset = useAction(resetRoleAction, { success: t("toast.reset") });
  const dup = useAction(duplicateRoleAction, { success: t("toast.duplicated"), onSuccess: (d) => router.push(`/sa-m18?id=${d.id}`) });
  const del = useAction(deleteRoleAction, { success: t("toast.deleted"), onSuccess: () => router.push("/sa-m17") });
  const info = useAction(updateRoleInfoAction, { success: t("toast.infoSaved"), onSuccess: () => setInfoOpen(false) });

  const setRow = (f: FeatureKey, patch: Partial<PermissionRow>) => setMatrix((m) => ({ ...m, [f]: sanitizeRow(f, { ...m[f], ...patch }, role.orgType) }));
  const togglePerm = (f: FeatureKey, p: Permission) => {
    const row = matrix[f];
    const on = !row[p];
    if (p === "view" && !on) setRow(f, { view: false, create: false, update: false, delete: false, approve: false, export: false });
    else setRow(f, { [p]: on, ...(on ? { view: true } : {}) });
  };
  const toggleFeature = (f: FeatureKey, on: boolean) =>
    on ? setRow(f, { view: true, scope: role.orgType === "customer" ? "org" : matrix[f].scope }) : setRow(f, { view: false, create: false, update: false, delete: false, approve: false, export: false });

  const s = roleStyle(role.systemKey, role.orgType);
  const canDeleteRole = canDelete && !role.isSystem && role.users === 0;

  return (
    <>
      <SAHeader
        title={t("title")}
        subtitle={roleName}
        back="/sa-m17"
        actions={
          (canCreate || canDeleteRole || editable || (canDelete && !role.isSystem)) && (
            <Popover
            align="right"
            triggerLabel={t("more")}
            triggerClassName="size-[40px] shrink-0 flex justify-center items-center rounded-full hover:bg-surface"
            trigger={<EllipsisVerticalIcon className="size-[20px] shrink-0 text-ink" />}
            panelClassName="w-[200px]"
          >
            {(close) => (
              <div className="flex flex-col">
                {editable && (
                  <MenuItem
                    icon={PencilIcon}
                    onClick={() => {
                      close();
                      setInfoOpen(true);
                    }}
                  >
                    {t("menu.editInfo")}
                  </MenuItem>
                )}
                {canCreate && (
                  <MenuItem
                    icon={CopyIcon}
                    onClick={() => {
                      close();
                      dup.call(role.id);
                    }}
                  >
                    {t("menu.duplicate")}
                  </MenuItem>
                )}
                {canDelete && !role.isSystem && (
                  <MenuItem
                    icon={Trash2Icon}
                    danger
                    disabled={role.users > 0}
                    onClick={() => {
                      close();
                      setDelOpen(true);
                    }}
                  >
                    {role.users > 0 ? t("menu.deleteBlocked", { count: role.users }) : t("menu.delete")}
                  </MenuItem>
                )}
              </div>
            )}
          </Popover>
          )
        }
      />
      <div className={`${CONTENT_CLASS} !gap-[12px] flex-1`}>
        {/* Role Card */}
        <Card as="div" className="h-fit shrink-0 gap-[10px] p-[14px] rounded-[14px]">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className={`size-[40px] shrink-0 flex justify-center items-center rounded-[10px] ${s.tint}`}>
              <s.icon className={`size-[19px] shrink-0 ${s.color}`} />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[15px] text-ink font-bold truncate max-w-full">{roleName}</div>
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">
                {t("stats", { party: role.orgType === "vendor" ? ts("orgType.vendor") : t("customer"), users: role.users, granted: all.granted, total: all.total })}
              </div>
            </div>
            {editable ? (
              <button type="button" aria-label={t("editName")} onClick={() => setInfoOpen(true)} className="rounded-[8px] p-[4px] hover:bg-canvas">
                <PencilIcon className="size-[16px] shrink-0 text-ink-2" />
              </button>
            ) : (
              locked && <LockIcon aria-label={t("locked")} className="size-[16px] shrink-0 text-ink-3" />
            )}
          </div>
          {roleDesc && <div className="text-[12px] leading-[17px] text-ink-2">{roleDesc}</div>}
          {editable && (
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCopyOpen(true)}
                disabled={others.length === 0}
                className="flex-1 py-[7px] rounded-[9px] text-left min-w-0 disabled:opacity-50"
              >
                <CopyIcon className="size-[15px] shrink-0 text-ink" />
                {t("copyFrom")}
              </Button>
              {role.isSystem && (
                <ConfirmButton
                  className={buttonClass("secondary", "sm", "flex-1 py-[7px] rounded-[9px] text-left min-w-0")}
                  spec={{ icon: RotateCcwIcon, tone: "warning", title: t("reset.title", { name: roleName }), description: t("reset.description"), confirm: t("reset.confirm") }}
                  onConfirm={() => reset.call(role.id)}
                >
                  <RotateCcwIcon className="size-[15px] shrink-0 text-ink" />
                  {t("reset.confirm")}
                </ConfirmButton>
              )}
            </div>
          )}
        </Card>

        {locked && <Banner>{t("lockedBanner")}</Banner>}
        {!locked && role.orgType === "customer" && <Banner>{t("customerBanner")}</Banner>}

        {GROUPS.map((g) => {
          const fs = FEATURE_KEYS.filter((f) => FEATURES[f].group === g);
          const c = count(fs);
          const isOpen = !!open[g];
          return (
            <Card as="div" key={g} padded={false} className="h-fit shrink-0 rounded-[14px]">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen({ ...open, [g]: !isOpen })}
                className={`w-full h-fit shrink-0 flex gap-[8px] py-[12px] px-[14px] items-center text-left ${isOpen ? "bg-[#FCFCFD] border-b border-line-2" : ""}`}
              >
                <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{L.featureGroup(g).toUpperCase()}</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">
                  {t("groupStats", { menus: fs.length, granted: c.granted, total: c.total })}
                </div>
                {isOpen ? <ChevronUpIcon className="size-[16px] shrink-0 text-ink-3" /> : <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3" />}
              </button>
              {isOpen &&
                fs.map((f, i) => {
                  const row = matrix[f];
                  const usable = mask[f];
                  const Icon = ICON[f];
                  const unavailable = usable.length === 0;
                  const hints = Object.keys(FEATURES[f].hint ?? {}).filter((p) => usable.includes(p as Permission));
                  return (
                    <div key={f} className={`w-full h-fit shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start ${i < fs.length - 1 ? "border-b border-line-2" : ""}`}>
                      <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                        <Icon className="size-[17px] shrink-0 text-ink-2" />
                        <div className={`text-[14px] font-semibold min-w-0 truncate ${unavailable ? "text-ink-3" : "text-ink"}`}>{L.feature(f)}</div>
                        <div className="flex-1 h-[1px] flex items-start" />
                        {unavailable ? (
                          <span className="shrink-0 rounded-full bg-line-2 px-[8px] py-[2px] text-[11px] font-semibold text-ink-soft">{f === "roles" ? t("superAdminOnly") : t("notForCustomer")}</span>
                        ) : (
                          <Toggle label={L.feature(f)} checked={locked || row.view} onChange={(v) => toggleFeature(f, v)} disabled={!editable} />
                        )}
                      </div>
                      {!unavailable && (
                        <>
                          <div className="w-full grid grid-cols-3 gap-[6px]">
                            {PERMISSIONS.map((p) => {
                              const applicable = usable.includes(p);
                              const on = applicable && (locked || row[p]);
                              if (!applicable)
                                return (
                                  <div key={p} title={t("notApplicable")} className="h-fit flex gap-[4px] py-[6px] px-[6px] justify-center items-center bg-canvas rounded-full min-w-0 opacity-70">
                                    <span className="text-[12px] text-ink-3 font-semibold">—</span>
                                    <span className="text-[12px] text-ink-3 font-normal truncate">{L.permission(p)}</span>
                                  </div>
                                );
                              return (
                                <button
                                  key={p}
                                  type="button"
                                  aria-pressed={on}
                                  disabled={!editable}
                                  onClick={() => togglePerm(f, p)}
                                  className={`h-fit flex gap-[4px] py-[6px] px-[6px] justify-center items-center outline outline-offset-[-0.5px] rounded-full min-w-0 disabled:cursor-default ${on ? "bg-primary-tint outline-primary" : "bg-surface outline-line"}`}
                                >
                                  {on ? <CheckIcon className="size-[12px] shrink-0 text-primary" /> : <PlusIcon className="size-[12px] shrink-0 text-ink-3" />}
                                  <span className={`text-[12px] font-semibold truncate ${on ? "text-primary-hover" : "text-ink-2"}`}>{L.permission(p)}</span>
                                </button>
                              );
                            })}
                          </div>
                          {hints.length > 0 && (
                            <div className="text-[11px] leading-[15px] text-ink-3">
                              {hints.map((p) => `${L.permission(p)} = ${ts(`featureHint.${f}.${p}`)}`).join(" · ")}
                            </div>
                          )}
                          {(row.view || locked) && (
                            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("scope")}</div>
                              <div className="flex-1 h-[1px] flex items-start" />
                              <SelectBox
                                small
                                label={t("scopeLabel", { feature: L.feature(f) })}
                                value={locked ? "all" : row.scope}
                                onChange={(scope) => setRow(f, { scope })}
                                disabled={!editable}
                                className="w-[160px] shrink-0"
                                options={(["all", "org", "own"] as const).map((sc) => ({ value: sc, label: L.dataScope(sc), disabled: role.orgType === "customer" && sc === "all" }))}
                              />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
            </Card>
          );
        })}
        <div className="w-full flex-1 flex items-start" />
      </div>

      {/* Save Bar */}
      {editable && (
        <div className="sticky bottom-0 z-20 w-full h-fit shrink-0 flex gap-[8px] pt-[10px] px-[16px] pb-[24px] items-start bg-canvas/95 backdrop-blur-md border-t border-line">
          <BackButton fallback="/sa-m17" className={buttonClass("secondary", "md", "rounded-[9px] text-left")}>
            {tc("cancel")}
          </BackButton>
          <Button disabled={!dirty || save.pending} onClick={() => save.call(role.id, matrix)} className="flex-1 rounded-[9px] min-w-0 disabled:opacity-50">
            {save.pending ? <LoaderCircleIcon className="size-[15px] shrink-0 animate-spin text-white" /> : <CheckIcon className="size-[15px] shrink-0 text-white" />}
            {dirty ? t("save") : t("noChanges")}
          </Button>
        </div>
      )}

      {/* Salin dari… */}
      <Dialog open={copyOpen} onClose={() => setCopyOpen(false)} variant="sheet" label={t("copy.label")}>
        <SheetPanel title={t("copyFrom")} subtitle={t("copy.subtitle")}>
          <div className="flex flex-col overflow-hidden rounded-[12px] outline outline-line outline-offset-[-0.5px]">
            {others.map((o, i) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  setMatrix(sanitizeAll(o.matrix, role.orgType));
                  setCopyOpen(false);
                  toast(t("copy.done", { name: roleText.name(null, o.name) }), { description: t("copy.doneDesc") });
                }}
                className={`flex items-center gap-[10px] px-[14px] py-[12px] text-left hover:bg-canvas ${i < others.length - 1 ? "border-b border-line-2" : ""}`}
              >
                <CopyIcon className="size-[15px] shrink-0 text-ink-2" />
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-ink">{roleText.name(null, o.name)}</span>
              </button>
            ))}
          </div>
        </SheetPanel>
      </Dialog>

      {/* Ubah nama & deskripsi */}
      <Dialog open={infoOpen} onClose={() => setInfoOpen(false)} variant="sheet" label={t("info.title")}>
        <SheetPanel
          title={t("info.title")}
          footer={
            <button type="button" className={BTN_PRIMARY} disabled={name.trim().length < 3 || info.pending} onClick={() => info.call(role.id, { name: name.trim(), description: desc.trim() })}>
              {tc("save")}
            </button>
          }
        >
          <div className="flex flex-col gap-[6px]">
            <FieldLabel required>{t("info.name")}</FieldLabel>
            <TextBox label={t("info.name")} value={name} onChange={setName} className="w-full" maxLength={60} />
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel>{t("info.description")}</FieldLabel>
            <TextBox label={t("info.descriptionLabel")} value={desc} onChange={setDesc} className="w-full" maxLength={160} />
          </div>
        </SheetPanel>
      </Dialog>

      <ConfirmDialog
        open={delOpen}
        onClose={() => setDelOpen(false)}
        spec={{ icon: Trash2Icon, tone: "danger", title: t("del.title", { name: roleName }), description: t("del.description"), confirm: t("menu.delete"), confirmIcon: Trash2Icon }}
        onConfirm={() => del.call(role.id)}
      />
    </>
  );
}

function MenuItem({ icon: Icon, children, onClick, danger, disabled }: { icon: LucideIcon; children: React.ReactNode; onClick: () => void; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center gap-[10px] rounded-[8px] px-[10px] py-[9px] text-left text-[13px] font-medium hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50 ${danger ? "text-primary" : "text-ink"}`}
    >
      <Icon className="size-[15px] shrink-0" />
      {children}
    </button>
  );
}
