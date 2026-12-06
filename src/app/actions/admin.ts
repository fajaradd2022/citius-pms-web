"use server";

import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, isLocale, type Locale } from "@/i18n/config";
import { redirect } from "next/navigation";
import { run } from "@/server/action";
import { auth } from "@/server/auth";
import { requireViewer } from "@/server/dal";
import { homeFor, isMobileRequest } from "@/server/screen";
import { actorOf, loadViewer, requirePermission } from "@/server/access";
import { updateSetting } from "@/server/settings";
import type { SettingsKey } from "@/lib/settings-schema";
import type { FeatureKey, PermissionRow } from "@/lib/rbac";
import type { NotifyEvent } from "@/server/notify-templates";
import * as A from "@/server/services/admin";
import * as Acc from "@/server/services/account";
import * as I from "@/server/services/integrations";
import { cancelBatch } from "@/server/services/import";

// --- Login / logout (PRD §11.6) ---------------------------------------------

/** `error` = kunci pesan di namespace `auth.errors` (diterjemahkan di client). */
export type LoginState = { error?: "empty" | "invalid" | "tooMany" | "invalidOrInactive"; username?: string };

/** Login username + password; cookie sesi diset plugin nextCookies Better Auth. */
export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = String(form.get("next") ?? "");
  if (!username || !password) return { error: "empty", username };
  let userId: string;
  try {
    const res = await auth.api.signInUsername({ body: { username, password, rememberMe: true }, headers: await headers() });
    if (!res?.user) return { error: "invalid", username };
    userId = res.user.id;
  } catch (e) {
    const msg = String((e as { message?: string })?.message ?? "");
    if (/too many/i.test(msg)) return { error: "tooMany", username };
    return { error: "invalidOrInactive", username };
  }
  const v = await loadViewer(userId);
  // Bahasa tampilan mengikuti preferensi akun (PRD §11.6).
  if (v) await setLocaleCookie(v.language);
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : v ? homeFor(v, await isMobileRequest()) : "/");
}

async function setLocaleCookie(locale: Locale) {
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 365 * 86400, sameSite: "lax" });
}

/** Pilihan bahasa sebelum login (halaman login / tawaran install). */
export async function setGuestLocaleAction(locale: Locale) {
  if (!isLocale(locale)) return;
  await setLocaleCookie(locale);
}

export async function logoutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}

// --- Akun (PRD §11.6) --------------------------------------------------------

export async function updateWaAction(wa: string) {
  return run(async () => Acc.updateWaNumber(await requireViewer(), wa));
}

export async function sendWaTestAction() {
  return run(async () => Acc.sendWaTest(await requireViewer()));
}

export async function setNotifPrefAction(event: NotifyEvent, enabled: boolean) {
  return run(async () => Acc.setNotificationPref(await requireViewer(), event, enabled));
}

/** Bahasa akun (UI & template WA) - juga disimpan di cookie agar halaman langsung berganti bahasa. */
export async function setLanguageAction(language: "id" | "en") {
  return run(async () => {
    await Acc.setLanguage(await requireViewer(), language);
    await setLocaleCookie(language);
  });
}

export async function changePasswordAction(current: string, next: string) {
  return run(async () => Acc.changePassword(await requireViewer(), current, next));
}

export async function revokeSessionAction(sessionId: string) {
  return run(async () => {
    const v = await requireViewer();
    await A.revokeUserSessions(v, v.id, sessionId);
  });
}

export async function notificationsAction() {
  return run(async () => Acc.listNotifications(await requireViewer()), { revalidate: false });
}

export async function markReadAction(ids?: number[]) {
  return run(async () => Acc.markNotificationsRead(await requireViewer(), ids));
}

// --- Master data: user, role, modul, template, hari libur --------------------

export async function createUserAction(input: Parameters<typeof A.createUser>[1]) {
  return run(async () => {
    await A.createUser(await requireViewer(), input);
  });
}

export async function updateUserAction(userId: string, patch: Parameters<typeof A.updateUser>[2]) {
  return run(async () => A.updateUser(await requireViewer(), userId, patch));
}

export async function resetPasswordAction(userId: string, password: string) {
  return run(async () => A.resetPassword(await requireViewer(), userId, password));
}

export async function revokeUserSessionsAction(userId: string) {
  return run(async () => A.revokeUserSessions(await requireViewer(), userId));
}

export async function createRoleAction(input: Parameters<typeof A.createRole>[1]) {
  return run(async () => {
    const r = await A.createRole(await requireViewer(), input);
    return { id: r.id };
  });
}

export async function updateRolePermissionsAction(roleId: number, matrix: Partial<Record<FeatureKey, PermissionRow>>) {
  return run(async () => A.updateRolePermissions(await requireViewer(), roleId, matrix));
}

export async function updateRoleInfoAction(roleId: number, patch: { name?: string; description?: string }) {
  return run(async () => A.updateRoleInfo(await requireViewer(), roleId, patch));
}

export async function duplicateRoleAction(roleId: number) {
  return run(async () => {
    const r = await A.duplicateRole(await requireViewer(), roleId);
    return { id: r.id };
  });
}

export async function resetRoleAction(roleId: number) {
  return run(async () => A.resetRoleToDefault(await requireViewer(), roleId));
}

export async function deleteRoleAction(roleId: number) {
  return run(async () => A.deleteRole(await requireViewer(), roleId));
}

export async function saveModuleAction(input: Parameters<typeof A.saveModule>[1]) {
  return run(async () => A.saveModule(await requireViewer(), input));
}

export async function deleteModuleAction(id: number) {
  return run(async () => A.deleteModule(await requireViewer(), id));
}

export async function saveTemplateAction(input: Parameters<typeof A.saveTemplate>[1]) {
  return run(async () => A.saveTemplate(await requireViewer(), input));
}

export async function saveHolidayAction(input: { date: string; name: string }) {
  return run(async () => A.saveHoliday(await requireViewer(), input));
}

export async function deleteHolidayAction(date: string) {
  return run(async () => A.deleteHoliday(await requireViewer(), date));
}

export async function auditLogsAction(query: A.AuditQuery) {
  return run(async () => A.listAuditLogs(await requireViewer(), query), { revalidate: false });
}

// --- Pengaturan (PRD §11.7) --------------------------------------------------

export async function updateSettingAction(key: SettingsKey, value: unknown) {
  return run(async () => {
    const v = await requireViewer();
    requirePermission(v, "settings", "update");
    await updateSetting(key, value, actorOf(v));
  });
}

export async function createApiKeyAction(input: Parameters<typeof I.createApiKey>[1]) {
  return run(async () => I.createApiKey(await requireViewer(), input));
}

export async function rotateApiKeyAction(id: number) {
  return run(async () => I.rotateApiKey(await requireViewer(), id));
}

export async function revokeApiKeyAction(id: number) {
  return run(async () => I.revokeApiKey(await requireViewer(), id));
}

export async function saveWebhookAction(input: { url: string; events: string[]; isActive: boolean }) {
  return run(async () => I.saveWebhook(await requireViewer(), input));
}

export async function regenerateWebhookSecretAction() {
  return run(async () => I.regenerateWebhookSecret(await requireViewer()));
}

// --- Import ------------------------------------------------------------------

export async function cancelImportBatchAction(batchId: number) {
  return run(async () => cancelBatch(await requireViewer(), batchId));
}
