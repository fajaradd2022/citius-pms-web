"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ViewTransition } from "react";
import { SidebarToggle } from "./sidebar-controls";
import { COLLAPSED_DOT, HIDE_COLLAPSED, ITEM_COLLAPSED, SIDEBAR_FRAME } from "./sidebar-classes";
import {
  ChartColumnIcon,
  DatabaseIcon,
  EllipsisVerticalIcon,
  FilePenLineIcon,
  HistoryIcon,
  InboxIcon,
  KanbanIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  RocketIcon,
  SettingsIcon,
  TicketIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useApp, type NavCounts } from "@/components/app/app-context";
import type { FeatureKey } from "@/lib/rbac";

export type TimNavKey =
  | "Dashboard"
  | "Tugas Saya"
  | "Inbox Tiket"
  | "Board"
  | "MoU"
  | "Kredit"
  | "Release"
  | "Laporan"
  | "Master Data"
  | "Pengaturan"
  | "Audit Log";

type NavItem = {
  key: TimNavKey;
  icon: LucideIcon;
  href: string;
  /** Salah satu fitur ini harus punya izin Lihat (PRD §5.1); href mengikuti fitur pertama yang diizinkan. */
  features: { feature: FeatureKey; href: string }[];
  /** "muted" = badge abu gelap, "alert" = badge merah. */
  count?: { of: keyof NavCounts; tone: "muted" | "alert" };
};

const NAV: NavItem[] = [
  { key: "Dashboard", icon: LayoutDashboardIcon, href: "/t-d01", features: [{ feature: "dashboard", href: "/t-d01" }] },
  { key: "Tugas Saya", icon: ListChecksIcon, href: "/t-d06", features: [{ feature: "my_tasks", href: "/t-d06" }], count: { of: "tasks", tone: "muted" } },
  { key: "Inbox Tiket", icon: InboxIcon, href: "/t-d02", features: [{ feature: "tickets", href: "/t-d02" }], count: { of: "inbox", tone: "alert" } },
  { key: "Board", icon: KanbanIcon, href: "/t-d04", features: [{ feature: "board", href: "/t-d04" }] },
  { key: "MoU", icon: FilePenLineIcon, href: "/t-d07a", features: [{ feature: "mou", href: "/t-d07a" }], count: { of: "mou", tone: "muted" } },
  { key: "Kredit", icon: WalletIcon, href: "/t-d08", features: [{ feature: "credit", href: "/t-d08" }] },
  { key: "Release", icon: RocketIcon, href: "/t-d09a", features: [{ feature: "release", href: "/t-d09a" }] },
  { key: "Laporan", icon: ChartColumnIcon, href: "/t-d12", features: [{ feature: "reports", href: "/t-d12" }] },
  {
    key: "Master Data",
    icon: DatabaseIcon,
    href: "/t-d10",
    features: [
      { feature: "md_users", href: "/t-d10" },
      { feature: "md_modules", href: "/t-d10b" },
      { feature: "roles", href: "/t-d10d" },
    ],
  },
  { key: "Pengaturan", icon: SettingsIcon, href: "/t-d11", features: [{ feature: "settings", href: "/t-d11" }] },
  { key: "Audit Log", icon: HistoryIcon, href: "/t-d14", features: [{ feature: "audit_log", href: "/t-d14" }] },
];

/** Menu aktif menurut rute - sidebar dipasang sekali di `app/(team)/layout.tsx`. */
function activeOf(pathname: string): TimNavKey | undefined {
  if (pathname.startsWith("/t-d10")) return "Master Data";
  if (pathname.startsWith("/t-d11")) return "Pengaturan";
  return (
    {
      "/t-d01": "Dashboard",
      "/t-d02": "Inbox Tiket",
      "/t-d03": "Inbox Tiket",
      "/t-d04": "Board",
      "/t-d05": "Board",
      "/t-d06": "Tugas Saya",
      "/t-d07": "MoU",
      "/t-d07a": "MoU",
      "/t-d08": "Kredit",
      "/t-d09": "Release",
      "/t-d09a": "Release",
      "/t-d12": "Laporan",
      "/t-d14": "Audit Log",
    } as Record<string, TimNavKey>
  )[pathname];
}

export type SidebarUser = { initials: string; name: string; role: string; avatarClass: string };

export const TIM_SIDEBAR_CLASS = `${SIDEBAR_FRAME} w-[248px] px-[14px] bg-ink`;

export function TimSidebar({
  active: activeProp,
  highlightUser: highlightProp,
  className,
}: {
  active?: TimNavKey;
  /** Diabaikan - data user diambil dari sesi login. Dipertahankan agar pemanggil lama tetap valid. */
  user?: SidebarUser;
  /** Sorot kotak user (dipakai di halaman Akun). */
  highlightUser?: boolean;
  className?: string;
}) {
  const pathname = usePathname();
  const active = activeProp ?? activeOf(pathname);
  const highlightUser = highlightProp ?? pathname === "/t-d13";
  const app = useApp();
  const t = useTranslations("nav");
  const items = NAV.flatMap((n) => {
    if (!app) return [n];
    const ok = n.features.find((f) => app.features.includes(f.feature));
    return ok ? [{ ...n, href: ok.href }] : [];
  });
  const role = app ? [app.user.level, app.user.roleName.replace(/^L\d – /, "")].filter(Boolean).join(" · ") : "";
  return (
    <ViewTransition name="tim-sidebar">
      <aside aria-label={t("mainMenu")} className={`${TIM_SIDEBAR_CLASS} ${className ?? ""}`}>
        {/* Logo + tombol sembunyikan */}
        <div className="flex w-full shrink-0 items-center gap-[10px] lg:sb-collapsed:flex-col">
          <div className="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] bg-primary">
            <TicketIcon className="size-[18px] shrink-0 text-white" />
          </div>
          <div className={`flex flex-1 flex-col items-start gap-[1px] whitespace-nowrap ${HIDE_COLLAPSED}`}>
            <div className="text-[15px] font-bold text-white">Citius PMS</div>
            <div className="text-[11px] text-ink-3">{t("appSubtitleTeam")}</div>
          </div>
          <SidebarToggle tone="dark" />
        </div>

        <nav className="flex w-full shrink-0 flex-col items-start gap-[2px]">
          {items.map(({ key, icon: Icon, href, count }) => {
            const on = key === active;
            const value = count && app ? app.counts[count.of] : 0;
            return (
              <Link
                key={key}
                href={href}
                title={t(`team.${key}`)}
                aria-current={on ? "page" : undefined}
                className={`flex w-full shrink-0 items-center gap-[12px] rounded-[8px] px-[12px] py-[9px] ${ITEM_COLLAPSED} ${on ? "bg-panel" : "hover:bg-panel/60"}`}
              >
                <span className="relative shrink-0">
                  <Icon className={`size-[18px] ${on ? "text-primary-soft" : "text-ink-3"}`} />
                  {count?.tone === "alert" && value > 0 && <span className={COLLAPSED_DOT} />}
                </span>
                <span className={`whitespace-nowrap text-[14px] ${HIDE_COLLAPSED} ${on ? "font-semibold text-white" : "font-medium text-line-strong"}`}>{t(`team.${key}`)}</span>
                {count && value > 0 && (
                  <span
                    className={`ml-auto flex w-fit shrink-0 rounded-full px-[8px] py-[2px] text-[11px] font-bold whitespace-nowrap text-white ${HIDE_COLLAPSED} ${
                      count.tone === "alert" ? "bg-primary" : "bg-ink-soft"
                    }`}
                  >
                    {value}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="w-full flex-1" />

        {/* User Box */}
        <Link
          href="/t-d13"
          title={t("accountOf", { name: app?.user.name ?? "" })}
          className={`flex w-full shrink-0 items-center gap-[10px] rounded-[10px] p-[12px] lg:sb-collapsed:justify-center lg:sb-collapsed:p-[6px] ${
            highlightUser ? "bg-ink-soft outline outline-offset-[-0.5px] outline-primary-soft" : "bg-panel"
          }`}
        >
          <div className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-primary">
            <span className="whitespace-nowrap text-[13px] font-semibold text-white">{app?.user.initials ?? "?"}</span>
          </div>
          <div className={`flex min-w-0 flex-1 flex-col items-start gap-[2px] whitespace-nowrap ${HIDE_COLLAPSED}`}>
            <div className="max-w-full truncate text-[13px] font-semibold text-white">{app?.user.name ?? "—"}</div>
            <div className="max-w-full truncate text-[11px] text-ink-3">{role}</div>
          </div>
          <EllipsisVerticalIcon className={`size-[16px] shrink-0 text-ink-3 ${HIDE_COLLAPSED}`} />
        </Link>
      </aside>
    </ViewTransition>
  );
}
