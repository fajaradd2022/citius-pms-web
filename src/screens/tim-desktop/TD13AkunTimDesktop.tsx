import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Card } from "@/components/ui/card";
import { AccountSettings, NotificationPrefs } from "@/components/docs/AccountPanels";
import { Avatar } from "@/components/docs/ui";
import type { getAccount } from "@/server/services/account";

/**
 * T-D13 · Akun Tim (Desktop)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node yo8yd), 1440x759 px.
 * Data: `getAccount` (profil, statistik kartu, WA, notifikasi opsional, sesi) - PRD §11.6.
 */
type Account = Awaited<ReturnType<typeof getAccount>>;

export default function TD13AkunTimDesktop({ account }: { account: Account }) {
  const t = useTranslations("TD13");
  const { profile, stats } = account;
  const role = [profile.level, profile.roleName.replace(/^L\d\s*[–-]\s*/, "")].filter(Boolean).join(" · ");
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-md:p-[16px]">
        <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
          <div className="w-full max-w-[380px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-xl:w-full">
            <Card className="h-fit shrink-0 gap-[16px] p-[22px]">
              <div className="w-full h-fit shrink-0 flex gap-[14px] items-center">
                <Avatar name={profile.name} size={60} />
                <div className="flex-1 min-w-0 h-fit flex flex-col gap-[4px] items-start">
                  <div className="max-w-full truncate text-[17px] text-ink font-bold">{profile.name}</div>
                  <div className="max-w-full truncate text-[12px] text-ink-2 font-normal">
                    {t("username", { username: profile.username ?? "—" })}
                    {profile.jobTitle ? ` · ${profile.jobTitle}` : ""}
                  </div>
                  <div className="w-fit h-fit shrink-0 flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
                    <div className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">{role}</div>
                  </div>
                </div>
              </div>
              {stats && (
                <div className="w-full h-fit shrink-0 flex gap-[10px] items-start flex-wrap">
                  {[
                    [String(stats.activeCards), t("stats.activeCards")],
                    [String(stats.doneThisMonth), t("stats.doneMonth")],
                    [stats.onTimePct == null ? "—" : `${stats.onTimePct}%`, t("stats.onTime")],
                  ].map(([v, l]) => (
                    <div key={l} className="flex-1 h-fit flex flex-col gap-[2px] py-[10px] px-[12px] items-start bg-canvas rounded-[10px]">
                      <div className="text-[18px] text-ink font-bold whitespace-nowrap">{v}</div>
                      <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">{l}</div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
            <NotificationPrefs items={account.notifications} />
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[16px] items-start max-xl:w-full min-w-0">
            <AccountSettings account={account} />
          </div>
        </div>
      </div>
    </>
  );
}
