"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { useTranslations } from "next-intl";
import { BellIcon, ChartColumnIcon, DatabaseIcon, FilePenLineIcon, LoaderCircleIcon, LogOutIcon, RocketIcon, UserRoundIcon, WalletIcon, type LucideIcon } from "lucide-react";
import { logoutAction } from "@/app/actions/admin";
import { useApp, type NavCounts } from "@/components/app/app-context";
import { Badge } from "@/components/ui/badge";
import type { FeatureKey } from "@/lib/rbac";

type Item = { key: string; href: string; icon: LucideIcon; feature?: FeatureKey; badge?: keyof NavCounts; superAdmin?: boolean };

const ITEMS: Item[] = [
  { key: "account", href: "/t-m07", icon: UserRoundIcon },
  { key: "mou", href: "/t-m09", icon: FilePenLineIcon, feature: "mou", badge: "mou" },
  { key: "credit", href: "/t-m10", icon: WalletIcon, feature: "credit" },
  { key: "release", href: "/t-m11", icon: RocketIcon, feature: "release" },
  { key: "reports", href: "/t-m13", icon: ChartColumnIcon, feature: "reports" },
  { key: "notifications", href: "/t-m16", icon: BellIcon, badge: "unread" },
  { key: "admin", href: "/sa-m00", icon: DatabaseIcon, superAdmin: true },
];

/** Menu ⋮ tim (PRD §12.3) - item tanpa izin Lihat disembunyikan; Master Data hanya Super Admin. */
export function MenuSheet() {
  const t = useTranslations("teamMobile.menu");
  const app = useApp();
  const router = useRouter();
  const [leaving, startLeaving] = useTransition();
  const close = () => (window.history.length > 1 ? router.back() : router.push("/t-m01"));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") (window.history.length > 1 ? router.back() : router.push("/t-m01"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);
  const visible = ITEMS.filter((i) => (i.superAdmin ? !!app?.user.isSuperAdmin : !i.feature || !app || app.features.includes(i.feature)));
  return (
    <>
      <button type="button" aria-label={t("close")} onClick={close} className="w-full absolute inset-0 flex items-start bg-ink/30 z-30 animate-fade-in" />
      {/* Kebab Menu */}
      <nav
        aria-label={t("more")}
        className="w-[260px] max-w-[calc(100%-24px)] h-fit [filter:drop-shadow(0px_12px_16px_#11182740)] absolute right-[12px] top-[100px] flex flex-col py-[6px] items-start bg-surface rounded-[14px] z-40 origin-top-right animate-pop-in"
      >
        {visible.map((i) => {
          const n = i.badge && app ? app.counts[i.badge] : 0;
          return (
            <Link key={i.href} href={i.href} replace className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center hover:bg-canvas">
              <i.icon className="size-[18px] shrink-0 text-ink-2" />
              <div className="min-w-0 truncate text-[14px] text-ink font-medium whitespace-nowrap">{t(`items.${i.key}`)}</div>
              <div className="flex-1 h-[1px] flex items-start" />
              {n > 0 && (
                <Badge tone="red" size="sm" className="text-danger-dark">
                  {n > 99 ? "99+" : n}
                </Badge>
              )}
            </Link>
          );
        })}
        <div className="w-full h-[1px] shrink-0 bg-line-2" />
        {/* Item Keluar */}
        <button
          type="button"
          disabled={leaving}
          onClick={() => startLeaving(() => logoutAction())}
          className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center text-left hover:bg-canvas disabled:opacity-60"
        >
          {leaving ? <LoaderCircleIcon className="size-[18px] shrink-0 animate-spin text-primary" /> : <LogOutIcon className="size-[18px] shrink-0 text-primary" />}
          <div className="text-[14px] text-primary font-medium whitespace-nowrap">{t("logout")}</div>
        </button>
      </nav>
    </>
  );
}
