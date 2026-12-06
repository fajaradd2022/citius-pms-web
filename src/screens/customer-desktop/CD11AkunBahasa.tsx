import { useTranslations } from "next-intl";
import { BellIcon, BriefcaseIcon, DownloadIcon, ShieldCheckIcon, SmartphoneIcon, UserIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { ChangePasswordForm, LanguagePicker, LogoutButton, NotificationSwitches, SessionList, WaNumberField } from "@/components/customer/AccountForms";
import type { getAccount } from "@/server/services/account";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * C-D11 · Akun & Bahasa
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node LFu1O), 1440x649 px.
 * Data: `getAccount` (profil, WA, notifikasi, bahasa, sesi aktif) - aksi di `src/app/actions/admin.ts` (PRD §11.6).
 */
export type CD11Props = { account: Awaited<ReturnType<typeof getAccount>>; apk: { url: string; version: string } };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export default function CD11AkunBahasa({ account: a, apk }: CD11Props) {
  const t = useTranslations("CD11");
  const p = a.profile;
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
        <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
          <div className="flex-1 h-fit flex flex-col gap-[20px] items-start max-xl:w-full min-w-0">
            <Card as="div" className="h-fit shrink-0 gap-[20px] p-[24px] max-w-full">
              <div className="w-fit h-fit shrink-0 flex gap-[16px] items-center">
                <div className="size-[64px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
                  <div className="text-[24px] text-white font-semibold whitespace-nowrap">{initials(p.name)}</div>
                </div>
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[4px] items-start">
                  <div className="text-[20px] text-ink font-bold whitespace-nowrap">{p.name}</div>
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{[p.roleName, p.jobTitle].filter(Boolean).join(" · ")}</div>
                  <Badge tone="gray" size="sm">
                    {p.orgName}
                  </Badge>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
                <div className="flex-1 min-w-[220px] h-fit flex flex-col gap-[6px] items-start">
                  <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{t("username")}</div>
                  </div>
                  <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <UserIcon className="size-[16px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-normal whitespace-nowrap">{p.username ?? "—"}</div>
                  </div>
                </div>
                <div className="flex-1 min-w-[220px] h-fit flex flex-col gap-[6px] items-start">
                  <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{t("wa")}</div>
                  </div>
                  <WaNumberField number={a.wa.number} verifiedAt={a.wa.verifiedAt} />
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
                <div className="flex-1 min-w-[220px] h-fit flex flex-col gap-[6px] items-start">
                  <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{t("fullName")}</div>
                  </div>
                  <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <div className="text-[14px] text-ink font-normal truncate">{p.name}</div>
                  </div>
                </div>
                <div className="flex-1 min-w-[220px] h-fit flex flex-col gap-[6px] items-start">
                  <div className="w-fit h-fit shrink-0 flex gap-[4px] items-start">
                    <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{t("jobTitle")}</div>
                  </div>
                  <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[10px]">
                    <BriefcaseIcon className="size-[16px] shrink-0 text-ink-3" />
                    <div className="text-[14px] text-ink font-normal truncate">{p.jobTitle || "—"}</div>
                  </div>
                </div>
              </div>
              <div className="text-[12px] text-ink-2 font-normal">{t("managedBy")}</div>
            </Card>
            <Card as="div" className="h-fit shrink-0 p-[24px] max-w-full">
              <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("language")}</div>
              <div className="text-[13px] text-ink-2 font-normal">{t("languageHint")}</div>
              <LanguagePicker value={p.language} />
            </Card>
            <Card as="div" className="h-fit shrink-0 gap-[10px] p-[24px] max-w-full">
              <div className="flex items-center gap-[10px]">
                <BellIcon className="size-[18px] shrink-0 text-primary" />
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("notif")}</div>
              </div>
              <div className="text-[13px] text-ink-2 font-normal">{t("notifHint")}</div>
              <NotificationSwitches items={a.notifications} />
            </Card>
            <Card as="div" className="h-fit shrink-0 p-[24px] max-w-full">
              <div className="flex items-center gap-[10px]">
                <ShieldCheckIcon className="size-[18px] shrink-0 text-primary" />
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("security")}</div>
              </div>
              <ChangePasswordForm />
            </Card>
          </div>
          <div className="w-full max-w-[380px] shrink-0 h-fit flex flex-col gap-[20px] items-start max-xl:w-full">
            <Card as="div" className="h-fit shrink-0 p-[24px]">
              <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("sessions")}</div>
              <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal">{t("sessionsHint")}</div>
              <SessionList sessions={a.sessions} />
            </Card>
            <Card as="div" className="h-fit shrink-0 gap-[12px] p-[24px]">
              <div className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
                <SmartphoneIcon className="size-[18px] shrink-0 text-primary" />
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("android")}</div>
              </div>
              <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal">{t("androidHint", { version: apk.version })}</div>
              <a href={apk.url} download className={buttonClass("secondary", "md", "w-full")}>
                <DownloadIcon className="size-[16px] shrink-0" />
                {t("downloadApk")}
              </a>
            </Card>
            <LogoutButton className="w-full h-[44px] text-danger-dark disabled:opacity-60" />
          </div>
        </div>
      </div>
    </>
  );
}
