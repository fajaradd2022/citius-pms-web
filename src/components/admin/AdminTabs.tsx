"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCan } from "@/components/app/app-context";
import type { FeatureKey } from "@/lib/rbac";

/**
 * Baris tab Master Data (T-D10/b/c/d + Hari Libur) dan Pengaturan (T-D11–T-D11i).
 * Tab tanpa izin Lihat disembunyikan (PRD §5.1).
 */
type Tab = { key: string; href: string; feature: FeatureKey };

const MASTER_TABS: Tab[] = [
  { key: "user", href: "/t-d10", feature: "md_users" },
  { key: "role", href: "/t-d10d", feature: "roles" },
  { key: "modul", href: "/t-d10b", feature: "md_modules" },
  { key: "libur", href: "/t-d11b#hari-libur", feature: "settings" },
  { key: "template", href: "/t-d10c", feature: "md_modules" },
  { key: "waha", href: "/t-d10c#status-waha", feature: "settings" },
];

/** Label tab: katalog `admin.tabs.master.*` / `admin.tabs.settings.*`. */
export const SETTINGS_TABS = [
  { key: "sla", href: "/t-d11" },
  { key: "workHours", href: "/t-d11b" },
  { key: "mou", href: "/t-d11c" },
  { key: "credit", href: "/t-d11d" },
  { key: "ticket", href: "/t-d11e" },
  { key: "whatsapp", href: "/t-d11f" },
  { key: "general", href: "/t-d11g" },
  { key: "ai", href: "/t-d11h" },
  { key: "api", href: "/t-d11i" },
] as const;

export type SettingsTabKey = (typeof SETTINGS_TABS)[number]["key"];

function TabBar({ tabs, active, label }: { tabs: { key: string; label: string; href: string }[]; active: string; label: string }) {
  return (
    <nav aria-label={label} className="h-[37.5px] shrink-0 flex gap-[4px] items-start border-b border-line -mb-[0.5px] overflow-x-auto no-scrollbar max-w-full min-w-0 w-full">
      {tabs.map((t) =>
        t.key === active ? (
          <Link key={t.key} href={t.href} aria-current="page" className="w-fit shrink-0 h-[38px] flex py-[10px] px-[14px] items-start border-b-[2px] border-primary -mb-[1px]">
            <span className="text-[14px] text-primary font-bold whitespace-nowrap">{t.label}</span>
          </Link>
        ) : (
          <Link key={t.key} href={t.href} className="w-fit shrink-0 h-fit flex py-[10px] px-[14px] items-start hover:text-ink">
            <span className="text-[14px] text-ink-2 font-medium whitespace-nowrap">{t.label}</span>
          </Link>
        ),
      )}
    </nav>
  );
}

export function MasterDataTabs({ active }: { active: "user" | "role" | "modul" | "template" }) {
  const can = useCan();
  const t = useTranslations("admin.tabs");
  return <TabBar label={t("masterLabel")} active={active} tabs={MASTER_TABS.filter((x) => x.key === active || can(x.feature, "view")).map((x) => ({ ...x, label: t(`master.${x.key}`) }))} />;
}

export function SettingsTabs({ active }: { active: SettingsTabKey }) {
  const t = useTranslations("admin.tabs");
  return <TabBar label={t("settingsLabel")} active={active} tabs={SETTINGS_TABS.map((x) => ({ ...x, label: t(`settings.${x.key}`) }))} />;
}
