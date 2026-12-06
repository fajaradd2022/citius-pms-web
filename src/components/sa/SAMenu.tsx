"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import {
  BellIcon,
  ChartColumnIcon,
  ChevronRightIcon,
  DatabaseIcon,
  EllipsisVerticalIcon,
  FilePenLineIcon,
  HistoryIcon,
  LogOutIcon,
  RocketIcon,
  SettingsIcon,
  UserRoundIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/app/actions/admin";
import { useApp, useCan } from "@/components/app/app-context";
import { TimTabBar } from "@/components/layout/MobileTabBar";
import type { FeatureKey } from "@/lib/rbac";
import { useRoleText } from "./role-style";

type Item = { label: string; href: string; icon: LucideIcon; feature?: FeatureKey | FeatureKey[]; badge?: number; sub?: boolean; active?: boolean };

/**
 * SA-M00 · Beranda Super Admin mobile dengan menu ⋮ terbuka (PRD §12.3): menu Tim + bagian SUPER ADMIN
 * (Master Data ›, Pengaturan ›, Audit Log). Menu tanpa izin Lihat disembunyikan (§5.1).
 */
export function SAMenu({ today }: { today: string }) {
  const t = useTranslations("SAM00");
  const tc = useTranslations("common");
  const tb = useTranslations("topbar");
  const roleText = useRoleText();
  const app = useApp();
  const can = useCan();
  const [open, setOpen] = useState(true);
  const user = app?.user;
  const counts = app?.counts;
  const firstName = user?.name.split(/\s+/)[0] ?? "";

  const allowed = (f?: FeatureKey | FeatureKey[]) => !f || (Array.isArray(f) ? f.some((x) => can(x)) : can(f));
  const teamItems: Item[] = [
    { label: t("menu.account"), href: "/t-m07", icon: UserRoundIcon },
    { label: t("menu.mou"), href: "/t-m09", icon: FilePenLineIcon, feature: "mou", badge: counts?.mou },
    { label: t("menu.credit"), href: "/t-m10", icon: WalletIcon, feature: "credit" },
    { label: t("menu.release"), href: "/t-m11", icon: RocketIcon, feature: "release" },
    { label: t("menu.reports"), href: "/t-m13", icon: ChartColumnIcon, feature: "reports" },
  ];
  const team = teamItems.filter((i) => allowed(i.feature));
  const adminItems: Item[] = [
    { label: t("menu.masterData"), href: "/sa-m01", icon: DatabaseIcon, feature: ["md_users", "md_modules", "roles"] as FeatureKey[], sub: true },
    { label: t("menu.settings"), href: "/sa-m06", icon: SettingsIcon, feature: "settings" as FeatureKey, sub: true },
    { label: t("menu.auditLog"), href: "/sa-m16", icon: HistoryIcon, feature: "audit_log" as FeatureKey },
  ];
  const admin = adminItems.filter((i) => allowed(i.feature));

  const tiles = [
    { n: counts?.tasks ?? 0, label: t("tiles.tasks"), href: "/t-m01", cls: "bg-info-tint text-info-dark" },
    { n: counts?.inbox ?? 0, label: t("tiles.inbox"), href: "/t-m02", cls: "bg-primary-tint text-danger-dark" },
    { n: counts?.mou ?? 0, label: t("tiles.mou"), href: "/t-m09", cls: "bg-purple-tint text-[#5B21B6]" },
  ];

  return (
    <>
      {/* Greeting Header */}
      <div className="w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[20px] pb-[4px] items-center relative z-1">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{today}</div>
          <div className="text-[24px] text-ink font-bold truncate max-w-full">{t("hello", { name: firstName })}</div>
        </div>
        <Link href="/t-m16" aria-label={tb("notifications")} className="relative size-[40px] shrink-0 flex justify-center items-center rounded-full">
          <BellIcon className="size-[18px] shrink-0 text-ink-2" />
          {(counts?.unread ?? 0) > 0 && <span className="absolute right-[8px] top-[8px] size-[8px] rounded-full bg-primary" />}
        </Link>
        <Link href="/t-m07" aria-label={tc("account")} className="size-[40px] shrink-0 flex justify-center items-center bg-purple rounded-full">
          <div className="text-[15px] text-white font-semibold whitespace-nowrap">{user?.initials}</div>
        </Link>
        <button
          type="button"
          aria-label={t("more")}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="size-[40px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-full text-left relative z-6 bg-surface"
        >
          <EllipsisVerticalIcon className="size-[18px] shrink-0 text-ink" />
        </button>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start relative z-2">
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
          {tiles.map((t) => (
            <Link key={t.label} href={t.href} className={`flex-1 h-fit flex flex-col gap-[2px] p-[12px] items-start rounded-[12px] min-w-0 ${t.cls}`}>
              <div className="text-[22px] font-bold whitespace-nowrap">{t.n}</div>
              <div className="text-[12px] font-semibold truncate max-w-full">{t.label}</div>
            </Link>
          ))}
        </div>
        <Card as="div" className="h-fit shrink-0 gap-[4px] p-[14px]">
          <div className="text-[14px] text-ink font-semibold">{user?.roleName ? roleText.name(null, user.roleName) : t("roleFallback")}</div>
          <div className="text-[12px] leading-[17px] text-ink-2">{t("hint")}</div>
        </Card>
      </div>
      <TimTabBar />
      {open && (
        <>
          <div aria-hidden onClick={() => setOpen(false)} className="absolute inset-0 bg-ink/30 z-4 animate-fade-in" />
          {/* Kebab Menu */}
          <nav
            aria-label={t("navLabel")}
            className="w-[260px] max-w-[calc(100%-24px)] h-fit [filter:drop-shadow(0px_12px_16px_#11182740)] absolute right-[12px] top-[100px] flex flex-col py-[6px] items-start bg-surface rounded-[14px] z-5 origin-top-right animate-pop-in"
          >
            {team.map((i) => (
              <MenuLink key={i.href} item={i} />
            ))}
            {admin.length > 0 && (
              <>
                <div className="w-full h-[1px] shrink-0 bg-line-2" />
                <div className="w-full h-fit shrink-0 flex pt-[10px] px-[16px] pb-[4px] items-start">
                  <div className="text-[11px] text-ink-3 font-bold tracking-[0.4px] whitespace-nowrap">{t("adminSection")}</div>
                </div>
                {admin.map((i) => (
                  <MenuLink key={i.href} item={i} />
                ))}
              </>
            )}
            <div className="w-full h-[1px] shrink-0 bg-line-2" />
            <form action={logoutAction} className="w-full">
              <button type="submit" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center text-left hover:bg-canvas">
                <LogOutIcon className="size-[18px] shrink-0 text-primary" />
                <div className="text-[14px] text-primary font-medium whitespace-nowrap">{tc("logout")}</div>
              </button>
            </form>
          </nav>
        </>
      )}
    </>
  );
}

function MenuLink({ item: i }: { item: Item }) {
  const Icon = i.icon;
  return (
    <Link href={i.href} className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center hover:bg-canvas">
      <Icon className="size-[18px] shrink-0 text-ink-2" />
      <div className="text-[14px] text-ink font-medium whitespace-nowrap">{i.label}</div>
      <div className="flex-1 h-[1px] flex items-start" />
      {!!i.badge && (
        <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
          <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">{i.badge}</div>
        </div>
      )}
      {i.sub && <ChevronRightIcon className="size-[15px] shrink-0 text-ink-3" />}
    </Link>
  );
}
