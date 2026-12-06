"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import {
  ClipboardCheckIcon,
  FilePenLineIcon,
  HouseIcon,
  KanbanIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  PlusIcon,
  TicketIcon,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useApp, type NavCounts } from "@/components/app/app-context";
import type { FeatureKey } from "@/lib/rbac";

type Tab = { key: string; icon: LucideIcon; href: string; feature?: FeatureKey; badge?: keyof NavCounts };

export const CUSTOMER_TABS: Tab[] = [
  { key: "Beranda", icon: HouseIcon, href: "/c-m02", feature: "dashboard" },
  { key: "Tiket", icon: TicketIcon, href: "/c-m06", feature: "tickets", badge: "ticketsAction" },
  { key: "MoU", icon: FilePenLineIcon, href: "/c-m14", feature: "mou", badge: "mou" },
  { key: "UAT", icon: ClipboardCheckIcon, href: "/c-m15", feature: "tickets", badge: "uat" },
];

export const TIM_TABS: Tab[] = [
  { key: "Dashboard", icon: LayoutDashboardIcon, href: "/t-m14", feature: "dashboard" },
  { key: "Tugas", icon: ListChecksIcon, href: "/t-m01", feature: "my_tasks", badge: "tasks" },
  { key: "Tiket", icon: TicketIcon, href: "/t-m02", feature: "tickets", badge: "inbox" },
  { key: "Board", icon: KanbanIcon, href: "/t-m03", feature: "board" },
];

/** Menempel di bawah layar ponsel; `mt-auto` mendorongnya ke bawah bila konten pendek. */
export const TAB_BAR_AREA_CLASS = "sticky bottom-0 z-20 mt-auto w-full h-fit shrink-0 flex pt-[8px] px-[16px] pb-[20px] items-start";

/** Tab bar mengambang (pill) di bawah layar mobile - maks. 4 tab, tab tanpa izin Lihat disembunyikan (PRD §12.3, §5.1). */
export function MobileTabBar({
  tabs,
  active,
  fab,
  className,
}: {
  tabs: Tab[];
  active?: string;
  /** Tombol + mengambang sedikit di atas tab bar (gaya tombol chat baru WhatsApp). */
  fab?: { href: string; label: string; feature?: FeatureKey };
  className?: string;
}) {
  const app = useApp();
  const t = useTranslations("nav");
  const visible = tabs.filter((t) => !t.feature || !app || app.features.includes(t.feature));
  const showFab = fab && (!app || !fab.feature || !!app.perms[fab.feature]?.create);
  return (
    <ViewTransition name="mobile-tabbar">
      <div className={`${TAB_BAR_AREA_CLASS} ${className ?? ""}`}>
        {showFab && (
          <Link
            href={fab.href}
            aria-label={t("createTicket")}
            className="absolute -top-[60px] right-[16px] flex size-[56px] items-center justify-center rounded-[16px] bg-primary shadow-[0px_6px_16px_#DC262666] hover:bg-primary-hover"
          >
            <PlusIcon className="size-[24px] text-white" />
          </Link>
        )}
        <nav className="flex-1 h-[60px] [filter:drop-shadow(0px_6px_10px_#1118271A)] flex p-[5px] items-start bg-surface/90 backdrop-blur-md outline outline-line outline-offset-[-0.5px] rounded-full">
          {visible.map(({ key, icon: Icon, href, badge }) => {
            const on = key === active;
            const n = badge && app ? app.counts[badge] : 0;
            return (
              <Link
                key={key}
                href={href}
                aria-current={on ? "page" : undefined}
                className={`relative flex-1 h-full flex flex-col gap-[2px] justify-center items-center rounded-full transition-colors duration-200 ${on ? "bg-primary-tint" : "hover:bg-canvas"}`}
              >
                <span className="relative">
                  <Icon className={`size-[20px] shrink-0 transition-transform duration-200 ${on ? "text-primary scale-110" : "text-ink-2"}`} />
                  {n > 0 && (
                    <span className="absolute -right-[10px] -top-[6px] min-w-[16px] rounded-full bg-primary px-[4px] text-center text-[10px] font-bold leading-[16px] text-white">{n > 99 ? "99+" : n}</span>
                  )}
                </span>
                <span className={`text-[11px] whitespace-nowrap ${on ? "text-primary font-bold" : "text-ink-2 font-medium"}`}>{t.has(`tabs.${key}`) ? t(`tabs.${key}`) : key}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </ViewTransition>
  );
}

export function CustomerTabBar(props: { active?: string; className?: string }) {
  return <MobileTabBar tabs={CUSTOMER_TABS} fab={{ href: "/c-m03", label: "Buat Tiket", feature: "tickets" }} {...props} />;
}

export function TimTabBar(props: { active?: string; className?: string }) {
  return <MobileTabBar tabs={TIM_TABS} {...props} />;
}
