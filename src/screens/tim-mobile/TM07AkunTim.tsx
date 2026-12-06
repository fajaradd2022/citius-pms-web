import { ArrowLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AccountLogout, AccountNotifList, AccountSettings } from "@/components/team-mobile/AccountPanels";
import { initialsOf } from "@/components/team-mobile/TasksLinks";
import type { getAccount } from "@/server/services/account";

/**
 * T-M07 · Akun Tim
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node FW07A), 390x775 px.
 * Data: `getAccount` (PRD §11.6) - profil, beban kerja kartu, notifikasi WA opsional, nomor WA, sesi, bahasa, password.
 */
type Account = Awaited<ReturnType<typeof getAccount>>;

export default function TM07AkunTim({ account: a }: { account: Account }) {
  const t = useTranslations("TM07");
  const tc = useTranslations("common");
  const p = a.profile;
  const roleLabel = p.level && !p.roleName.includes(p.level) ? `${p.roleName} · ${p.level}` : p.roleName;
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton aria-label={tc("back")} fallback="/t-m01" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[24px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Profile */}
        <Card as="div" className="h-fit shrink-0 flex-row gap-[14px] p-[16px] items-center rounded-[14px]">
          <div className="size-[52px] shrink-0 flex justify-center items-center bg-purple rounded-full">
            <div className="text-[20px] text-white font-semibold whitespace-nowrap">{initialsOf(p.name)}</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="w-full truncate text-[16px] text-ink font-bold">{p.name}</div>
            <div className="w-full truncate text-[12px] text-ink-2 font-normal">
              {p.username ? `@${p.username}` : ""}
              {p.jobTitle ? `${p.username ? " · " : ""}${p.jobTitle}` : ""}
              {!p.username && !p.jobTitle ? p.orgName : ""}
            </div>
            <Badge tone="blue" size="sm" dot className="max-w-full">
              <div className="truncate">{roleLabel}</div>
            </Badge>
          </div>
        </Card>
        {/* Workload */}
        {a.stats && (
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
            <Card as="div" className="w-auto flex-1 h-fit gap-[2px] p-[12px] min-w-0">
              <div className="text-[18px] text-ink font-bold whitespace-nowrap">{a.stats.activeCards}</div>
              <div className="text-[11px] leading-[17px] w-full text-ink-2 font-normal">{t("activeCards")}</div>
            </Card>
            <Card as="div" className="w-auto flex-1 h-fit gap-[2px] p-[12px] min-w-0">
              <div className="text-[18px] text-ink font-bold whitespace-nowrap">{a.stats.doneThisMonth}</div>
              <div className="text-[11px] leading-[17px] w-full text-ink-2 font-normal">{t("doneThisMonth")}</div>
            </Card>
            <Card as="div" className="w-auto flex-1 h-fit gap-[2px] p-[12px] min-w-0">
              <div className="text-[18px] text-ink font-bold whitespace-nowrap">{a.stats.onTimePct == null ? "—" : `${a.stats.onTimePct}%`}</div>
              <div className="text-[11px] leading-[17px] w-full text-ink-2 font-normal">{t("onTime")}</div>
            </Card>
          </div>
        )}
        {a.notifications.length > 0 && <div className="text-[14px] text-ink font-bold whitespace-nowrap">{t("waNotifications")}</div>}
        <AccountNotifList items={a.notifications} />
        <AccountSettings wa={a.wa.number} verifiedAt={a.wa.verifiedAt} sessions={a.sessions} language={p.language} />
        <AccountLogout />
      </div>
    </div>
  );
}
