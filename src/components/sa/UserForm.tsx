"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ChevronRightIcon, CopyIcon, KeyRoundIcon, LogOutIcon, PhoneIcon, RefreshCwIcon, SmartphoneIcon, UserXIcon } from "lucide-react";
import { createUserAction, resetPasswordAction, revokeUserSessionsAction, updateUserAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useFmt } from "@/i18n/format";
import { useRoleText } from "./role-style";
import { BTN_PRIMARY, FieldLabel, INPUT, INPUT_BOX, SelectBox, SheetPanel, StickySave, TextBox, Toggle } from "./ui";

export type EditableUser = {
  id: string;
  name: string;
  username: string | null;
  orgId: number;
  roleId: number;
  level: "L1" | "L2" | "L3" | "L4" | null;
  waNumber: string | null;
  waVerifiedAt: string | null;
  isActive: boolean;
  sessions: { id: string; userAgent: string | null; lastActive: string }[];
};

type Org = { id: number; name: string; type: "customer" | "vendor" };
type Role = { id: number; name: string; orgType: "customer" | "vendor" };

const LEVELS = ["", "L1", "L2", "L3", "L4"] as const;

/** Password acak 12 karakter (tanpa karakter mirip: 0/O, 1/l). */
function randomPassword() {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const buf = new Uint32Array(12);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => chars[n % chars.length]).join("");
}

/** Nama perangkat dari user agent ("Chrome · Windows"); nama browser/OS tidak diterjemahkan. */
function useDevice() {
  const t = useTranslations("SAM03");
  return (ua: string | null) => {
    if (!ua) return t("deviceUnknown");
    if (ua.includes("CitiusPMS-App")) return t("deviceApp");
    const os = /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iPhone" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
    const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : t("browser");
    return [br, os].filter(Boolean).join(" · ");
  };
}

/**
 * SA-M03 · form Buat / Edit User (PRD §11.6): nama, username login, organisasi, peran, level tim, no. WA;
 * bagian Keamanan (reset password, cabut sesi, nonaktifkan) hanya saat edit.
 */
export function UserForm({
  user,
  orgs,
  roles,
  canUpdate,
  isSelf,
}: {
  user: EditableUser | null;
  orgs: Org[];
  roles: Role[];
  canUpdate: boolean;
  isSelf: boolean;
}) {
  const t = useTranslations("SAM03");
  const tc = useTranslations("common");
  const f = useFmt();
  const device = useDevice();
  const roleText = useRoleText();
  const router = useRouter();
  const creating = !user;
  const [name, setName] = useState(user?.name ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [orgId, setOrgId] = useState(String(user?.orgId ?? orgs[0]?.id ?? ""));
  const org = orgs.find((o) => String(o.id) === orgId);
  const orgRoles = useMemo(() => roles.filter((r) => r.orgType === org?.type), [roles, org?.type]);
  const [roleId, setRoleId] = useState(String(user?.roleId ?? orgRoles[0]?.id ?? ""));
  const [level, setLevel] = useState<(typeof LEVELS)[number]>(user?.level ?? "");
  const [wa, setWa] = useState(user?.waNumber ?? "");
  const [active, setActive] = useState(user?.isActive ?? true);
  const [password, setPassword] = useState("");
  // Dibuat di client setelah hydrate (nilai acak server ≠ client → hydration mismatch).
  useEffect(() => {
    if (creating) setPassword(randomPassword());
  }, [creating]);

  const create = useAction(createUserAction, { success: t("toast.created"), description: t("toast.createdDesc"), onSuccess: () => router.push("/sa-m02") });
  const update = useAction(updateUserAction, { success: t("toast.updated") });
  const revoke = useAction(revokeUserSessionsAction, { success: t("toast.revoked"), description: t("toast.revokedDesc") });

  const changeOrg = (id: string) => {
    setOrgId(id);
    const type = orgs.find((o) => String(o.id) === id)?.type;
    const first = roles.find((r) => r.orgType === type);
    if (!roles.some((r) => String(r.id) === roleId && r.orgType === type)) setRoleId(first ? String(first.id) : "");
    if (type === "customer") setLevel("");
  };

  const valid = name.trim().length >= 2 && /^[a-z0-9._]{3,32}$/.test(username.trim().toLowerCase()) && !!orgId && !!roleId && (!creating || password.length >= 8);

  const save = () => {
    const base = {
      name: name.trim(),
      username: username.trim().toLowerCase(),
      orgId: Number(orgId),
      roleId: Number(roleId),
      level: org?.type === "vendor" && level ? level : null,
      waNumber: wa.trim() ? wa.trim() : null,
    };
    if (creating) create.call({ ...base, password });
    else update.call(user.id, { ...base, isActive: active });
  };

  return (
    <>
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <FieldLabel required>{t("name")}</FieldLabel>
          <TextBox label={t("name")} value={name} onChange={setName} className="w-full" maxLength={100} />
        </div>
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <FieldLabel required>{t("username")}</FieldLabel>
          <TextBox label={t("username")} value={username} onChange={(v) => setUsername(v.toLowerCase())} className="w-full" maxLength={32} />
          <div className="text-[12px] text-ink-2 font-normal">{t("usernameHint")}</div>
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
          <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
            <FieldLabel>{t("org")}</FieldLabel>
            <SelectBox label={t("org")} value={orgId} onChange={changeOrg} options={orgs.map((o) => ({ value: String(o.id), label: o.name }))} className="w-full" />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[6px] items-start min-w-0">
            <FieldLabel>{t("role")}</FieldLabel>
            <SelectBox label={t("role")} value={roleId} onChange={setRoleId} options={orgRoles.map((r) => ({ value: String(r.id), label: roleText.name(null, r.name) }))} className="w-full" />
          </div>
        </div>
        {org?.type === "vendor" && (
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <FieldLabel>{t("level")}</FieldLabel>
            <SelectBox label={t("level")} value={level} onChange={setLevel} options={LEVELS.map((l) => ({ value: l, label: l || t("noLevel") }))} className="w-full" />
          </div>
        )}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
          <FieldLabel>{t("wa")}</FieldLabel>
          <TextBox label={t("wa")} type="tel" placeholder="62812xxxxxxx" value={wa} onChange={setWa} className="w-full" icon={<PhoneIcon className="size-[16px] shrink-0 text-ink-3" />} />
          {user?.waNumber && <div className="text-[12px] text-ink-2">{user.waVerifiedAt ? t("waVerified") : t("waUnverified")}</div>}
        </div>
        {creating && (
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <FieldLabel required>{t("initialPassword")}</FieldLabel>
            <div className="w-full flex gap-[8px]">
              <label className={`${INPUT_BOX} flex-1`}>
                <KeyRoundIcon className="size-[16px] shrink-0 text-ink-3" />
                <input aria-label={t("initialPassword")} value={password} onChange={(e) => setPassword(e.target.value)} className={`${INPUT} font-mono`} />
              </label>
              <button type="button" aria-label={t("randomPassword")} onClick={() => setPassword(randomPassword())} className="size-[44px] shrink-0 flex items-center justify-center rounded-[10px] bg-surface outline outline-line outline-offset-[-0.5px]">
                <RefreshCwIcon className="size-[16px] text-ink" />
              </button>
            </div>
            <div className="text-[12px] text-ink-2">{t("initialPasswordHint")}</div>
          </div>
        )}
        {user && canUpdate && (
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
            <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("security")}</div>
            <Card as="div" padded={false} className="h-fit shrink-0">
              <ResetPasswordRow userId={user.id} name={user.name} />
              <div className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2">
                <div className="size-[34px] shrink-0 flex justify-center items-center bg-info-tint rounded-[9px]">
                  <SmartphoneIcon className="size-[17px] shrink-0 text-[#1D4ED8]" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{t("sessions", { count: user.sessions.length })}</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">
                    {user.sessions.length ? user.sessions.slice(0, 3).map((s) => device(s.userAgent)).join(" · ") : t("noSessions")}
                  </div>
                  {user.sessions[0] && <div className="text-[11px] text-ink-3">{t("lastActive", { time: f.dateTime(user.sessions[0].lastActive) })}</div>}
                </div>
                {user.sessions.length > 0 && (
                  <ConfirmButton
                    className="text-[13px] text-primary font-semibold whitespace-nowrap px-[4px] py-[4px]"
                    spec={{
                      icon: LogOutIcon,
                      tone: "danger",
                      title: t("revoke.title", { name: user.name }),
                      description: t("revoke.description", { count: user.sessions.length }),
                      confirm: t("revoke.confirm"),
                    }}
                    onConfirm={() => revoke.call(user.id)}
                  >
                    {t("revoke.button")}
                  </ConfirmButton>
                )}
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center">
                <div className="size-[34px] shrink-0 flex justify-center items-center bg-line-2 rounded-[9px]">
                  <UserXIcon className="size-[17px] shrink-0 text-ink" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{t("deactivate")}</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">
                    {isSelf ? t("deactivateSelf") : t("deactivateHint")}
                  </div>
                </div>
                <Toggle label={t("deactivate")} checked={!active} onChange={(v) => setActive(!v)} disabled={isSelf} />
              </div>
            </Card>
          </div>
        )}
      </div>
      <div className="w-full flex-1 flex items-start" />
      {(creating || canUpdate) && <StickySave onClick={save} pending={create.pending || update.pending} disabled={!valid} label={creating ? t("create") : tc("save")} icon={false} />}
    </>
  );
}

/** Reset password: Super Admin mengatur password sementara; semua sesi user dicabut (service). */
function ResetPasswordRow({ userId, name }: { userId: string; name: string }) {
  const t = useTranslations("SAM03");
  const ts = useTranslations("sa");
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const reset = useAction(resetPasswordAction, { success: t("reset.done"), description: t("reset.doneDesc") });
  const openSheet = () => {
    setPw(randomPassword());
    setDone(null);
    setOpen(true);
  };
  return (
    <>
      <button type="button" onClick={openSheet} className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center border-b border-line-2 text-left hover:bg-canvas">
        <div className="size-[34px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[9px]">
          <KeyRoundIcon className="size-[17px] shrink-0 text-[#A16207]" />
        </div>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{t("reset.title")}</div>
          <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{t("reset.hint")}</div>
        </div>
        <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} variant="sheet" label={t("reset.title")}>
        <SheetPanel
          title={t("reset.title")}
          subtitle={name}
          footer={
            done ? (
              <button type="button" className={BTN_PRIMARY} onClick={() => setOpen(false)}>
                {t("reset.finish")}
              </button>
            ) : (
              <button type="button" className={BTN_PRIMARY} disabled={pw.length < 8 || reset.pending} onClick={async () => {
                  const value = pw;
                  const res = await reset.call(userId, value);
                  if (res.ok) setDone(value);
                }}>
                {t("reset.title")}
              </button>
            )
          }
        >
          {done ? (
            <div className="flex flex-col gap-[8px] rounded-[12px] bg-success-tint p-[14px]">
              <div className="text-[13px] font-semibold text-success-dark">{t("reset.newPassword")}</div>
              <div className="flex items-center gap-[8px]">
                <code className="flex-1 break-all text-[16px] font-bold text-ink">{done}</code>
                <button
                  type="button"
                  aria-label={t("reset.copy")}
                  onClick={() => navigator.clipboard?.writeText(done).then(() => toast(ts("copied"), { tone: "success" }))}
                  className="rounded-[8px] bg-surface p-[8px] outline outline-line outline-offset-[-0.5px]"
                >
                  <CopyIcon className="size-[15px] text-ink" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-[6px]">
              <FieldLabel required>{t("reset.temp")}</FieldLabel>
              <div className="w-full flex gap-[8px]">
                <label className={`${INPUT_BOX} flex-1`}>
                  <input aria-label={t("reset.temp")} value={pw} onChange={(e) => setPw(e.target.value)} className={`${INPUT} font-mono`} />
                </label>
                <button type="button" aria-label={t("randomPassword")} onClick={() => setPw(randomPassword())} className="size-[44px] shrink-0 flex items-center justify-center rounded-[10px] bg-surface outline outline-line outline-offset-[-0.5px]">
                  <RefreshCwIcon className="size-[16px] text-ink" />
                </button>
              </div>
              <div className="text-[12px] text-ink-2">{t("reset.tempHint")}</div>
            </div>
          )}
        </SheetPanel>
      </Dialog>
    </>
  );
}
