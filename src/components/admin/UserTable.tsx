"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { EyeIcon, KeyRoundIcon, LogOutIcon, PencilIcon, PlusIcon, PowerIcon, RotateCcwIcon, Trash2Icon, UserCheckIcon } from "lucide-react";
import { createUserAction, resetPasswordAction, revokeUserSessionsAction, updateUserAction } from "@/app/actions/admin";
import { ConfirmDialog, InfoRow } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { useApp } from "@/components/app/app-context";
import { SortHeader } from "@/components/data-table/SortHeader";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { Toggle } from "@/components/admin/settings-ui";
import { useRoleText } from "@/components/admin/role-labels";
import { fmtDateTime } from "@/lib/labels";

/**
 * Tabel Master Data – User (T-D10, PRD §5.1 & §11.6): data dari `listUsers`, pencarian di server (`?q=`),
 * tambah/ubah user, reset password, cabut sesi / nonaktifkan. Tombol tanpa izin disembunyikan.
 */
export type UserRow = {
  id: string;
  name: string;
  username: string | null;
  jobTitle: string;
  orgId: number;
  orgName: string;
  orgType: "customer" | "vendor";
  roleId: number;
  roleName: string;
  /** Kunci role bawaan (nama diterjemahkan di UI); null untuk role custom. */
  roleSystemKey?: string | null;
  level: "L1" | "L2" | "L3" | "L4" | null;
  waNumber: string | null;
  waVerifiedAt: Date | string | null;
  language: "id" | "en";
  isActive: boolean;
  lastActiveAt: Date | string | null;
  sessions: number;
};
export type OrgOption = { id: number; name: string; shortName: string; type: "customer" | "vendor" };
export type RoleOption = { id: number; name: string; orgType: "customer" | "vendor"; systemKey?: string | null };

const HEAD = "text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap";
const CELL = "text-[13px] leading-[18px] flex-1 text-ink font-normal truncate";
const ICON_BTN = "size-[28px] shrink-0 flex justify-center items-center rounded-[6px] text-left hover:brightness-95";
const COLS = ["username", "org", "role", "wa", "language", "sessions", "status"] as const;
/** Kunci kolom export server per kolom tampilan. */
const EXPORT_KEYS: Partial<Record<"name" | (typeof COLS)[number], string>> = { name: "name", username: "username", org: "orgName", role: "roleName", wa: "waNumber", status: "status" };

export const fmtWa = (wa: string | null) => (wa ? wa.replace(/^(\d{5})(\d{4})(\d+)$/, "$1-$2-$3") : "—");
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

function tone(u: { orgType: string; level: string | null; roleName: string; isActive?: boolean }) {
  if (u.isActive === false) return { avatar: "bg-ink-3", badge: "bg-line-2", dot: "bg-ink-soft", text: "text-ink-soft" };
  if (u.orgType === "customer") return { avatar: "bg-[#0F766E]", badge: "bg-[#CCFBF1]", dot: "bg-[#115E59]", text: "text-[#115E59]" };
  if (/super admin/i.test(u.roleName)) return { avatar: "bg-primary", badge: "bg-primary-tint", dot: "bg-primary-hover", text: "text-primary-hover" };
  if (u.level === "L1") return { avatar: "bg-[#2563EB]", badge: "bg-info-tint", dot: "bg-info-dark", text: "text-info-dark" };
  if (u.level === "L2") return { avatar: "bg-primary", badge: "bg-info-tint", dot: "bg-info-dark", text: "text-info-dark" };
  if (u.level === "L3") return { avatar: "bg-purple", badge: "bg-purple-tint", dot: "bg-[#5B21B6]", text: "text-[#5B21B6]" };
  return { avatar: "bg-ink-soft", badge: "bg-line-strong", dot: "bg-ink", text: "text-ink" };
}

export function UserTable({
  rows,
  total,
  orgs,
  roles,
  canCreate,
  canUpdate,
  canExport,
}: {
  rows: UserRow[];
  total: number;
  orgs: OrgOption[];
  roles: RoleOption[];
  canCreate: boolean;
  canUpdate: boolean;
  canExport: boolean;
}) {
  const t = useTranslations("admin.users");
  const tu = useTranslations("admin.ui");
  const rt = useRoleText();
  const roleName = (u: UserRow) => rt.name({ name: u.roleName, systemKey: u.roleSystemKey });
  const colLabel = (c: "name" | (typeof COLS)[number]) => t(`cols.${c}`);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [edit, setEdit] = useState<UserRow | "new" | null>(null);
  const [view, setView] = useState<UserRow | null>(null);
  const [reset, setReset] = useState<UserRow | null>(null);
  const [revoke, setRevoke] = useState<UserRow | null>(null);
  const show = (c: (typeof COLS)[number]) => !hidden.has(c);
  const minW = 1128 - [110, 100, 150, 140, 70, 100, 90].filter((_, i) => hidden.has(COLS[i])).reduce((a, b) => a + b, 0);

  return (
    <>
      <TableToolbar
        exportName={t("exportName")}
        columns={[colLabel("name"), ...COLS.map(colLabel)]}
        onColumnsChange={(h) => setHidden(new Set(COLS.filter((c) => h.has(colLabel(c)))))}
        server={{ table: "users", total, notFound: [], canExport, columnKeys: Object.fromEntries(Object.entries(EXPORT_KEYS).map(([c, k]) => [colLabel(c as keyof typeof EXPORT_KEYS), k!])) }}
        actions={
          canCreate && (
            <Button size="sm" icon={PlusIcon} onClick={() => setEdit("new")}>
              {t("add")}
            </Button>
          )
        }
      />
      <div data-table-scroll role="table" aria-label={t("listLabel")} className="w-full overflow-x-auto">
        <div role="row" style={{ minWidth: minW }} className="w-full h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
          <div role="columnheader" className="flex-1 min-w-[180px] h-full flex gap-[4px] px-[12px] items-center">
            <SortHeader sortKey="name" className={HEAD}>
              {t("head.name")}
            </SortHeader>
          </div>
          {show("username") && <div role="columnheader" className="w-[110px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{t("head.username")}</div></div>}
          {show("org") && <div role="columnheader" className="w-[100px] shrink-0 h-full flex px-[12px] items-center"><SortHeader sortKey="org" className={HEAD}>{t("head.org")}</SortHeader></div>}
          {show("role") && <div role="columnheader" className="w-[150px] shrink-0 h-full flex px-[12px] items-center"><SortHeader sortKey="role" className={HEAD}>{t("head.role")}</SortHeader></div>}
          {show("wa") && <div role="columnheader" className="w-[140px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{t("head.wa")}</div></div>}
          {show("language") && <div role="columnheader" className="w-[70px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{t("head.language")}</div></div>}
          {show("sessions") && <div role="columnheader" className="w-[100px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{t("head.sessions")}</div></div>}
          {show("status") && <div role="columnheader" className="w-[90px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{tu("status")}</div></div>}
          <div role="columnheader" className="w-[150px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{tu("actions")}</div></div>
        </div>
        {rows.map((u, i) => {
          const tn = tone(u);
          return (
            <div key={u.id} role="row" style={{ minWidth: minW }} className={`w-full h-[56.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px] ${i % 2 ? "bg-[#FCFCFD]" : "bg-surface"}`}>
              <div role="cell" className="flex-1 min-w-[180px] h-full flex gap-[6px] px-[12px] items-center min-w-0">
                <div className={`size-[24px] shrink-0 flex justify-center items-center rounded-full ${tn.avatar}`}>
                  <div className="text-[9px] text-white font-semibold whitespace-nowrap">{initials(u.name)}</div>
                </div>
                <div className="flex min-w-0 flex-col">
                  <div className="text-[13px] text-ink font-normal truncate">{u.name}</div>
                  {u.jobTitle && <div className="text-[11px] text-ink-3 truncate">{u.jobTitle}</div>}
                </div>
              </div>
              {show("username") && <div role="cell" className="w-[110px] shrink-0 h-full flex px-[12px] items-center"><div className={CELL}>{u.username ?? "—"}</div></div>}
              {show("org") && <div role="cell" className="w-[100px] shrink-0 h-full flex px-[12px] items-center"><div className={CELL}>{u.orgName}</div></div>}
              {show("role") && (
                <div role="cell" className="w-[150px] shrink-0 h-full flex px-[12px] items-center min-w-0">
                  <div title={roleName(u)} className={`w-fit max-w-full h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${tn.badge}`}>
                    <div className={`size-[6px] shrink-0 rounded-[50%] ${tn.dot}`} />
                    <div className={`text-[11px] font-semibold truncate ${tn.text}`}>{roleName(u)}</div>
                  </div>
                </div>
              )}
              {show("wa") && (
                <div role="cell" className="w-[140px] shrink-0 h-full flex px-[12px] items-center">
                  <div className={CELL} title={u.waNumber ? (u.waVerifiedAt ? t("verified") : t("unverified")) : undefined}>
                    {fmtWa(u.waNumber)}
                  </div>
                </div>
              )}
              {show("language") && <div role="cell" className="w-[70px] shrink-0 h-full flex px-[12px] items-center"><div className={CELL}>{u.language.toUpperCase()}</div></div>}
              {show("sessions") && <div role="cell" className="w-[100px] shrink-0 h-full flex px-[12px] items-center"><div className={CELL}>{u.sessions > 0 ? t("devices", { count: u.sessions }) : "0"}</div></div>}
              {show("status") && (
                <div role="cell" className="w-[90px] shrink-0 h-full flex px-[12px] items-center">
                  <Badge tone={u.isActive ? "green" : "gray"} size="sm" dot>
                    {u.isActive ? tu("active") : tu("inactive")}
                  </Badge>
                </div>
              )}
              <div role="cell" className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <button type="button" aria-label={tu("view")} title={tu("view")} onClick={() => setView(u)} className={`${ICON_BTN} bg-success-tint`}>
                  <EyeIcon className="size-[14px] shrink-0 text-[#15803D]" />
                </button>
                {canUpdate && (
                  <>
                    <button type="button" aria-label={tu("edit")} title={tu("edit")} onClick={() => setEdit(u)} className={`${ICON_BTN} bg-info-tint`}>
                      <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                    </button>
                    <button type="button" aria-label={t("resetPassword")} title={t("resetPassword")} onClick={() => setReset(u)} className={`${ICON_BTN} bg-line-2`}>
                      <RotateCcwIcon className="size-[14px] shrink-0 text-ink-soft" />
                    </button>
                    <button type="button" aria-label={t("revokeOrDeactivate")} title={t("revokeOrDeactivate")} onClick={() => setRevoke(u)} className={`${ICON_BTN} bg-primary-tint`}>
                      <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {rows.length === 0 && <div className="w-full px-[16px] py-[28px] text-center text-[13px] text-ink-3">{t("empty")}</div>}
      </div>
      {edit && <UserDialog key={edit === "new" ? "new" : edit.id} user={edit === "new" ? null : edit} orgs={orgs} roles={roles} onClose={() => setEdit(null)} />}
      <ViewDialog user={view} onClose={() => setView(null)} />
      {reset && <ResetPasswordDialog user={reset} onClose={() => setReset(null)} />}
      {revoke && <RevokeDialog key={revoke.id} user={revoke} onClose={() => setRevoke(null)} />}
    </>
  );
}

// ---------------------------------------------------------------------------

const FIELD = "h-[40px] w-full rounded-[10px] bg-surface px-[12px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary disabled:bg-line-2";
const LABEL = "flex flex-col gap-[6px] text-[13px] font-semibold text-ink";
const PANEL = "flex w-full max-w-[560px] flex-col gap-[14px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]";
const BTN_CANCEL = buttonClass("secondary", "md");

function UserDialog({ user, orgs, roles, onClose }: { user: UserRow | null; orgs: OrgOption[]; roles: RoleOption[]; onClose: () => void }) {
  const t = useTranslations("admin.users");
  const tu = useTranslations("admin.ui");
  const tc = useTranslations("common");
  const rt = useRoleText();
  const app = useApp();
  const isSelf = user?.id === app?.user.id;
  const [name, setName] = useState(user?.name ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [orgId, setOrgId] = useState(user?.orgId ?? orgs.find((o) => o.type === "customer")?.id ?? orgs[0]?.id ?? 0);
  const orgType = orgs.find((o) => o.id === orgId)?.type ?? "customer";
  const roleChoices = roles.filter((r) => r.orgType === orgType);
  const [roleId, setRoleId] = useState(user?.roleId ?? roleChoices[0]?.id ?? 0);
  const [level, setLevel] = useState<UserRow["level"]>(user?.level ?? null);
  const [jobTitle, setJobTitle] = useState(user?.jobTitle ?? "");
  const [wa, setWa] = useState(user?.waNumber ?? "");
  const [language, setLanguage] = useState<"id" | "en">(user?.language ?? "id");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(user?.isActive ?? true);
  const create = useAction(createUserAction, { success: t("addedToast"), description: t("addedToastDesc"), onSuccess: onClose });
  const update = useAction(updateUserAction, { success: t("updatedToast"), description: tu("auditLogged"), onSuccess: onClose });
  const pending = create.pending || update.pending;
  const roleOk = roleChoices.some((r) => r.id === roleId);
  const waOk = wa.trim() === "" || /^(\+?62|0)[\d\s-]{8,16}$/.test(wa.trim());
  const valid = name.trim().length >= 2 && (user || /^[a-z0-9._]{3,32}$/.test(username.trim().toLowerCase())) && roleOk && waOk && (user || password.length >= 8);

  const submit = () => {
    const base = { name: name.trim(), orgId, roleId, level: orgType === "vendor" ? level : null, jobTitle: jobTitle.trim(), waNumber: wa.trim() || null, language };
    if (user) update.call(user.id, { ...base, isActive });
    else create.call({ ...base, username: username.trim().toLowerCase(), password });
  };

  return (
    <Dialog open onClose={onClose} label={user ? t("editTitle", { name: user.name }) : t("addTitle")}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) submit();
        }}
        className={PANEL}
      >
        <h2 className="text-[17px] font-bold text-ink">{user ? t("editTitle", { name: user.name }) : t("addTitle")}</h2>
        <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2">
          <label className={LABEL}>
            {t("fullName")}
            <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} className={FIELD} />
          </label>
          <label className={LABEL}>
            {t("username")}
            <input value={username} disabled={!!user} maxLength={32} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder={t("usernamePlaceholder")} className={FIELD} />
          </label>
          <label className={LABEL}>
            {t("org")}
            <select
              value={orgId}
              onChange={(e) => {
                const id = Number(e.target.value);
                setOrgId(id);
                const t = orgs.find((o) => o.id === id)?.type;
                if (t !== orgType) setRoleId(roles.find((r) => r.orgType === t)?.id ?? 0);
              }}
              className={FIELD}
            >
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <label className={LABEL}>
            {t("roleField")}
            <select value={roleId} onChange={(e) => setRoleId(Number(e.target.value))} className={FIELD}>
              {roleChoices.map((r) => (
                <option key={r.id} value={r.id}>
                  {rt.name(r)}
                </option>
              ))}
            </select>
          </label>
          {orgType === "vendor" && (
            <label className={LABEL}>
              {t("layer")}
              <select value={level ?? ""} onChange={(e) => setLevel((e.target.value || null) as UserRow["level"])} className={FIELD}>
                <option value="">—</option>
                <option value="L1">L1 – Operation</option>
                <option value="L2">L2 – Project Supervisor</option>
                <option value="L3">L3 – Developer</option>
                <option value="L4">L4 – Management</option>
              </select>
            </label>
          )}
          <label className={LABEL}>
            {t("jobTitle")}
            <input value={jobTitle} maxLength={100} onChange={(e) => setJobTitle(e.target.value)} placeholder={t("jobTitlePlaceholder")} className={FIELD} />
          </label>
          <label className={LABEL}>
            {t("wa")}
            <input value={wa} inputMode="tel" onChange={(e) => setWa(e.target.value)} placeholder="62812xxxxxxx" className={FIELD} />
            {!waOk && <span className="text-[12px] font-normal text-primary">{t("waInvalid")}</span>}
            {user && wa.trim() !== (user.waNumber ?? "") && <span className="text-[12px] font-normal text-ink-2">{t("waReverify")}</span>}
          </label>
          <label className={LABEL}>
            {t("language")}
            <select value={language} onChange={(e) => setLanguage(e.target.value as "id" | "en")} className={FIELD}>
              <option value="id">{tu("langId")}</option>
              <option value="en">{tu("langEn")}</option>
            </select>
          </label>
          {!user && (
            <label className={LABEL}>
              {t("initialPassword")}
              <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("passwordPlaceholder")} className={FIELD} />
              {password.length > 0 && password.length < 8 && <span className="text-[12px] font-normal text-primary">{t("passwordMin")}</span>}
            </label>
          )}
        </div>
        {user && (
          <div className="flex items-center gap-[12px] rounded-[10px] bg-canvas p-[12px]">
            <Toggle label={t("accountActiveLabel")} checked={isActive} disabled={isSelf} onChange={setIsActive} />
            <div className="flex flex-col">
              <span className="text-[13px] font-semibold text-ink">{isActive ? t("accountActive") : t("accountInactive")}</span>
              <span className="text-[12px] text-ink-2">{isSelf ? t("cantDeactivateSelf") : t("deactivateHint")}</span>
            </div>
          </div>
        )}
        <div className="flex justify-end gap-[10px]">
          <DialogClose className={BTN_CANCEL}>{tc("cancel")}</DialogClose>
          <Button type="submit" disabled={!valid || pending} className="disabled:opacity-50">
            {user ? tc("save") : t("addTitle")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function ViewDialog({ user, onClose }: { user: UserRow | null; onClose: () => void }) {
  const t = useTranslations("admin.users");
  const tu = useTranslations("admin.ui");
  const tc = useTranslations("common");
  const rt = useRoleText();
  return (
    <Dialog open={!!user} onClose={onClose} label={t("detailTitle")}>
      {user && (
        <div className={PANEL}>
          <h2 className="text-[17px] font-bold text-ink">{user.name}</h2>
          <div className="flex flex-col gap-[8px] rounded-[12px] bg-canvas p-[14px]">
            <InfoRow label={t("username")} value={user.username ?? "—"} />
            <InfoRow label={t("org")} value={user.orgName} />
            <InfoRow label={t("cols.role")} value={rt.name({ name: user.roleName, systemKey: user.roleSystemKey })} />
            <InfoRow label={t("layer")} value={user.level ?? "—"} />
            <InfoRow label={t("jobTitle")} value={user.jobTitle || "—"} />
            <InfoRow label={t("cols.wa")} value={`${fmtWa(user.waNumber)}${user.waNumber ? ` · ${user.waVerifiedAt ? t("verifiedLower") : t("unverifiedLower")}` : ""}`} />
            <InfoRow label={t("language")} value={user.language === "en" ? tu("langEn") : tu("langId")} />
            <InfoRow label={t("cols.sessions")} value={t("devices", { count: user.sessions })} />
            <InfoRow label={t("lastActive")} value={fmtDateTime(user.lastActiveAt)} />
            <InfoRow label={t("cols.status")} value={user.isActive ? tu("active") : tu("inactive")} tone={user.isActive ? "text-success-dark" : "text-ink-soft"} />
          </div>
          <div className="flex justify-end">
            <DialogClose className={BTN_CANCEL}>{tc("close")}</DialogClose>
          </div>
        </div>
      )}
    </Dialog>
  );
}

function ResetPasswordDialog({ user, onClose }: { user: UserRow; onClose: () => void }) {
  const t = useTranslations("admin.users");
  const tc = useTranslations("common");
  const [password, setPassword] = useState("");
  const { call, pending } = useAction(resetPasswordAction, { success: t("resetToast", { name: user.name }), description: t("resetToastDesc"), onSuccess: onClose });
  return (
    <Dialog open onClose={onClose} label={t("resetLabel", { name: user.name })}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (password.length >= 8) call(user.id, password);
        }}
        className={`${PANEL} max-w-[440px]`}
      >
        <div className="flex items-start gap-[14px]">
          <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-[#FFEDD5] text-[#9A3412]">
            <KeyRoundIcon className="size-[22px]" />
          </div>
          <div className="flex flex-col gap-[6px]">
            <h2 className="text-[17px] font-bold text-ink">{t("resetTitle", { name: user.name })}</h2>
            <p className="text-[14px] leading-[21px] text-ink-2">{t("resetDesc")}</p>
          </div>
        </div>
        <label className={LABEL}>
          {t("newPassword")}
          <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("passwordPlaceholder")} className={FIELD} />
          {password.length > 0 && password.length < 8 && <span className="text-[12px] font-normal text-primary">{t("passwordMin")}</span>}
        </label>
        <div className="flex justify-end gap-[10px]">
          <DialogClose className={BTN_CANCEL}>{tc("cancel")}</DialogClose>
          <Button type="submit" disabled={password.length < 8 || pending} className="disabled:opacity-50">
            {t("resetPassword")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function RevokeDialog({ user, onClose }: { user: UserRow | null; onClose: () => void }) {
  const t = useTranslations("admin.users");
  const tu = useTranslations("admin.ui");
  const tc = useTranslations("common");
  const app = useApp();
  const [confirm, setConfirm] = useState<"revoke" | "toggle" | null>(null);
  const revoke = useAction(revokeUserSessionsAction, { success: t("revokedToast"), description: t("revokedToastDesc") });
  const toggle = useAction(updateUserAction, { success: user?.isActive ? t("deactivatedToast") : t("reactivatedToast"), description: tu("auditLogged") });
  const isSelf = user?.id === app?.user.id;
  if (!user) return null;
  return (
    <>
      <Dialog open={!confirm} onClose={onClose} label={t("revokeLabel", { name: user.name })}>
        <div className={`${PANEL} max-w-[440px]`}>
          <h2 className="text-[17px] font-bold text-ink">{user.name}</h2>
          <p className="text-[14px] leading-[21px] text-ink-2">
            {t.rich("sessionsPrompt", { count: user.sessions, b: (c) => <b>{c}</b> })}
          </p>
          <button type="button" disabled={user.sessions === 0} onClick={() => setConfirm("revoke")} className="flex items-center gap-[12px] rounded-[12px] p-[12px] text-left outline outline-offset-[-0.5px] outline-line hover:bg-canvas disabled:opacity-50">
            <LogOutIcon className="size-[18px] shrink-0 text-ink-2" />
            <span className="flex flex-col">
              <span className="text-[14px] font-semibold text-ink">{t("revokeAll")}</span>
              <span className="text-[12px] text-ink-2">{t("revokeAllHint")}</span>
            </span>
          </button>
          <button type="button" disabled={isSelf} onClick={() => setConfirm("toggle")} className="flex items-center gap-[12px] rounded-[12px] p-[12px] text-left outline outline-offset-[-0.5px] outline-line hover:bg-canvas disabled:opacity-50">
            {user.isActive ? <PowerIcon className="size-[18px] shrink-0 text-primary-hover" /> : <UserCheckIcon className="size-[18px] shrink-0 text-success-dark" />}
            <span className="flex flex-col">
              <span className="text-[14px] font-semibold text-ink">{user.isActive ? t("deactivateAccount") : t("reactivate")}</span>
              <span className="text-[12px] text-ink-2">{isSelf ? t("notForSelf") : user.isActive ? t("deactivateAccountHint") : t("reactivateHint")}</span>
            </span>
          </button>
          <div className="flex justify-end">
            <DialogClose className={BTN_CANCEL}>{tc("cancel")}</DialogClose>
          </div>
        </div>
      </Dialog>
      <ConfirmDialog
        open={confirm === "revoke"}
        onClose={() => {
          setConfirm(null);
          onClose();
        }}
        spec={{ icon: LogOutIcon, tone: "warning", title: t("revokeTitle", { name: user.name }), description: t("revokeDesc", { count: user.sessions }), confirm: t("revokeConfirm"), confirmIcon: LogOutIcon }}
        onConfirm={() => revoke.call(user.id)}
      />
      <ConfirmDialog
        open={confirm === "toggle"}
        onClose={() => {
          setConfirm(null);
          onClose();
        }}
        spec={
          user.isActive
            ? { icon: PowerIcon, tone: "danger", title: t("deactivateTitle", { name: user.name }), description: t("deactivateDesc"), confirm: t("deactivate"), confirmIcon: PowerIcon }
            : { icon: UserCheckIcon, tone: "success", title: t("reactivateTitle", { name: user.name }), description: t("reactivateDesc"), confirm: t("activate"), confirmIcon: UserCheckIcon }
        }
        onConfirm={() => toggle.call(user.id, { isActive: !user.isActive })}
      />
    </>
  );
}
