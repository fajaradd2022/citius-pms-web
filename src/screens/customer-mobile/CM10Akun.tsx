import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeftIcon, BellIcon, ChartColumnIcon, ChevronRightIcon, DownloadIcon, LanguagesIcon, LifeBuoyIcon, RocketIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { HelpTrigger } from "@/components/customer-mobile/header";
import { LogoutButton, NotifPrefsRow, PasswordRow, ROW, SessionsRow, WaRow } from "@/components/customer-mobile/account";
import { LanguageToggle } from "@/components/layout/TopbarControls";
import { useFmt } from "@/i18n/format";
import type { NotifyEvent } from "@/server/notify-templates";

/**
 * C-M10 · Akun
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node SmZxE), 390x812 px.
 * Data: `getAccount` (profil, WA, notifikasi, sesi) + saldo kredit (izin Kredit → Lihat). Aksi di `src/app/actions/admin.ts`.
 */
export type CM10Props = {
  profile: { name: string; username: string | null; jobTitle: string | null; roleName: string; orgName: string; language: "id" | "en"; initials: string };
  wa: { number: string | null; verifiedAt: string | null; verifiedLabel: string | null };
  notifications: { event: NotifyEvent; name: string; enabled: boolean }[];
  sessions: { id: string; device: string; ip: string | null; lastActive: string; lastLabel: string; current: boolean }[];
  credit: { total: number; used: number; available: number; period: { start: string; end: string } } | null;
  unread: number;
  canRelease: boolean;
  canReports: boolean;
  apk: { url: string; version: string };
};

export default function CM10Akun(p: CM10Props) {
  const t = useTranslations("CM10");
  const tc = useTranslations("common");
  const f = useFmt();
  const usedPct = p.credit && p.credit.total > 0 ? Math.min(100, Math.round((p.credit.used / p.credit.total) * 100)) : 0;
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton fallback="/c-m02" aria-label={tc("back")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <h1 className="text-[18px] text-ink font-bold whitespace-nowrap">{t("title")}</h1>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Profile */}
        <Card as="div" className="h-fit shrink-0 flex-row gap-[14px] p-[16px] items-center rounded-[14px]">
          <div className="size-[52px] shrink-0 flex justify-center items-center bg-[#0F766E] rounded-full">
            <div className="text-[20px] text-white font-semibold whitespace-nowrap">{p.profile.initials}</div>
          </div>
          <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
            <div className="text-[16px] text-ink font-bold truncate max-w-full">{p.profile.name}</div>
            <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">{[p.profile.jobTitle, p.profile.orgName].filter(Boolean).join(" – ")}</div>
            <div className="flex flex-wrap items-center gap-[6px]">
              <Badge tone="purple" size="sm">
                <div className="size-[6px] shrink-0 bg-[#5B21B6] rounded-[50%]" />
                {p.profile.roleName}
              </Badge>
              {p.profile.username && <div className="text-[11px] text-ink-3">@{p.profile.username}</div>}
            </div>
          </div>
        </Card>
        {/* Credit Card (Approver) */}
        {p.credit && (
          <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[16px] items-start bg-navy rounded-[14px]">
            <div className="text-[12px] text-[#CBD5E1] font-normal whitespace-nowrap">{t("creditTitle")}</div>
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-end">
              <div className="text-[30px] text-white font-bold whitespace-nowrap">{f.mandays(p.credit.available).replace(" md", "")}</div>
              <div className="text-[13px] text-[#CBD5E1] font-normal whitespace-nowrap pb-[6px]">{t("mdAvailable")}</div>
            </div>
            <div className="w-full h-[6px] shrink-0 flex items-start bg-[#334155] rounded-full overflow-hidden" role="progressbar" aria-valuenow={usedPct} aria-valuemin={0} aria-valuemax={100} aria-label={t("creditUsed")}>
              <div className="shrink-0 h-[6px] bg-primary-soft rounded-full" style={{ width: `${usedPct}%` }} />
            </div>
            <div className="text-[11px] text-[#CBD5E1] font-normal">
              {t("creditDetail", { used: f.mandays(p.credit.used), total: f.mandays(p.credit.total), date: f.longDate(p.credit.period.end) })}
            </div>
          </div>
        )}
        {/* Settings List */}
        <Card as="div" padded={false} className="h-fit shrink-0 rounded-[14px]">
          {p.canRelease && (
            <Link href="/c-m16" className={ROW}>
              <RocketIcon className="size-[18px] shrink-0 text-ink-2" />
              <div className="text-[14px] flex-1 text-ink font-medium">{t("releases")}</div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
          )}
          {p.canReports && (
            <Link href="/c-m17" className={ROW}>
              <ChartColumnIcon className="size-[18px] shrink-0 text-ink-2" />
              <div className="text-[14px] flex-1 text-ink font-medium">{t("reports")}</div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
          )}
          <div className={`${ROW} hover:bg-transparent`}>
            <LanguagesIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-medium">{t("language")}</div>
            <LanguageToggle />
          </div>
          <WaRow number={p.wa.number} verifiedAt={p.wa.verifiedAt} verifiedLabel={p.wa.verifiedLabel} />
          <Link href="/c-m11" className={ROW}>
            <BellIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-medium">{t("notifications")}</div>
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{p.unread > 0 ? t("unread", { count: p.unread }) : t("active")}</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </Link>
          <NotifPrefsRow prefs={p.notifications} />
          <PasswordRow />
          <SessionsRow sessions={p.sessions} />
          {p.apk.url && (
            <a href={p.apk.url} className={ROW}>
              <DownloadIcon className="size-[18px] shrink-0 text-ink-2" />
              <div className="text-[14px] flex-1 text-ink font-medium">{t("downloadApp")}</div>
              <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">v{p.apk.version}</div>
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </a>
          )}
          <HelpTrigger className={`${ROW} border-b-0`}>
            <LifeBuoyIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 text-ink font-medium">{t("help")}</div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </HelpTrigger>
        </Card>
        {/* Button Keluar */}
        <LogoutButton />
        <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{t("version", { version: p.apk.version })}</div>
      </div>
    </div>
  );
}
