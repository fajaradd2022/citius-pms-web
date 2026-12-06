import Link from "next/link";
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
  /** "muted" = badge abu gelap, "alert" = badge merah. */
  count?: { value: number; tone: "muted" | "alert" };
};

// TODO: tampilkan menu sesuai hak akses role (lihat PRD §5.1) & count dari API.
const NAV: NavItem[] = [
  { key: "Dashboard", icon: LayoutDashboardIcon, href: "/t-d01" },
  { key: "Tugas Saya", icon: ListChecksIcon, href: "/t-d06", count: { value: 5, tone: "muted" } },
  { key: "Inbox Tiket", icon: InboxIcon, href: "/t-d02", count: { value: 8, tone: "alert" } },
  { key: "Board", icon: KanbanIcon, href: "/t-d04" },
  { key: "MoU", icon: FilePenLineIcon, href: "/t-d07a", count: { value: 3, tone: "muted" } },
  { key: "Kredit", icon: WalletIcon, href: "/t-d08" },
  { key: "Release", icon: RocketIcon, href: "/t-d09a" },
  { key: "Laporan", icon: ChartColumnIcon, href: "/t-d12" },
  { key: "Master Data", icon: DatabaseIcon, href: "/t-d10" },
  { key: "Pengaturan", icon: SettingsIcon, href: "/t-d11" },
  { key: "Audit Log", icon: HistoryIcon, href: "/t-d14" },
];

export type SidebarUser = { initials: string; name: string; role: string; avatarClass: string };

const DEFAULT_USER: SidebarUser = {
  initials: "SR",
  name: "Sari Rahma",
  role: "L2 · Project Supervisor",
  avatarClass: "bg-primary",
};

export const TIM_SIDEBAR_CLASS = `${SIDEBAR_FRAME} w-[248px] px-[14px] bg-ink`;

export function TimSidebar({
  active,
  user = DEFAULT_USER,
  highlightUser = false,
  className,
}: {
  active?: TimNavKey;
  user?: SidebarUser;
  /** Sorot kotak user (dipakai di halaman Akun). */
  highlightUser?: boolean;
  className?: string;
}) {
  return (
    <ViewTransition name="tim-sidebar">
      <aside aria-label="Menu utama" className={`${TIM_SIDEBAR_CLASS} ${className ?? ""}`}>
        {/* Logo + tombol sembunyikan */}
        <div className="flex w-full shrink-0 items-center gap-[10px] lg:sb-collapsed:flex-col">
          <div className="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] bg-primary">
            <TicketIcon className="size-[18px] shrink-0 text-white" />
          </div>
          <div className={`flex flex-1 flex-col items-start gap-[1px] whitespace-nowrap ${HIDE_COLLAPSED}`}>
            <div className="text-[15px] font-bold text-white">Citius PMS</div>
            <div className="text-[11px] text-ink-3">Tim Citius · Console</div>
          </div>
          <SidebarToggle tone="dark" />
        </div>

        <nav className="flex w-full shrink-0 flex-col items-start gap-[2px]">
          {NAV.map(({ key, icon: Icon, href, count }) => {
            const on = key === active;
            return (
              <Link
                key={key}
                href={href}
                title={key}
                aria-current={on ? "page" : undefined}
                className={`flex w-full shrink-0 items-center gap-[12px] rounded-[8px] px-[12px] py-[9px] ${ITEM_COLLAPSED} ${on ? "bg-panel" : "hover:bg-panel/60"}`}
              >
                <span className="relative shrink-0">
                  <Icon className={`size-[18px] ${on ? "text-primary-soft" : "text-ink-3"}`} />
                  {count?.tone === "alert" && <span className={COLLAPSED_DOT} />}
                </span>
                <span className={`whitespace-nowrap text-[14px] ${HIDE_COLLAPSED} ${on ? "font-semibold text-white" : "font-medium text-line-strong"}`}>{key}</span>
                {count && (
                  <span
                    className={`ml-auto flex w-fit shrink-0 rounded-full px-[8px] py-[2px] text-[11px] font-bold whitespace-nowrap text-white ${HIDE_COLLAPSED} ${
                      count.tone === "alert" ? "bg-primary" : "bg-ink-soft"
                    }`}
                  >
                    {count.value}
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
          title={`${user.name} · Akun`}
          className={`flex w-full shrink-0 items-center gap-[10px] rounded-[10px] p-[12px] lg:sb-collapsed:justify-center lg:sb-collapsed:p-[6px] ${
            highlightUser ? "bg-ink-soft outline outline-offset-[-0.5px] outline-primary-soft" : "bg-panel"
          }`}
        >
          <div className={`flex size-[34px] shrink-0 items-center justify-center rounded-full ${user.avatarClass}`}>
            <span className="whitespace-nowrap text-[13px] font-semibold text-white">{user.initials}</span>
          </div>
          <div className={`flex flex-1 flex-col items-start gap-[2px] whitespace-nowrap ${HIDE_COLLAPSED}`}>
            <div className="text-[13px] font-semibold text-white">{user.name}</div>
            <div className="text-[11px] text-ink-3">{user.role}</div>
          </div>
          <EllipsisVerticalIcon className={`size-[16px] shrink-0 text-ink-3 ${HIDE_COLLAPSED}`} />
        </Link>
      </aside>
    </ViewTransition>
  );
}
