"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ViewTransition } from "react";
import { SidebarToggle } from "./sidebar-controls";
import { COLLAPSED_DOT, HIDE_COLLAPSED, ITEM_COLLAPSED, SIDEBAR_FRAME } from "./sidebar-classes";
import {
  ChartColumnIcon,
  ClipboardCheckIcon,
  EllipsisVerticalIcon,
  FilePenLineIcon,
  HouseIcon,
  PackageCheckIcon,
  PlusIcon,
  TicketIcon,
  UserRoundIcon,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useApp, type NavCounts } from "@/components/app/app-context";
import type { FeatureKey } from "@/lib/rbac";

export type CustomerNavKey = "Beranda" | "Tiket" | "MoU" | "UAT" | "Rilis" | "Laporan" | "Akun";

type NavItem = {
  key: CustomerNavKey;
  icon: LucideIcon;
  href: string;
  /** Menu tampil hanya bila role punya izin Lihat (PRD §5.1). */
  feature?: FeatureKey;
  /** Badge jumlah dari data. "neutral" = abu-abu (putih saat aktif), "alert" = merah. */
  count?: { of: keyof NavCounts; tone: "neutral" | "alert" };
};

const NAV: NavItem[] = [
  { key: "Beranda", icon: HouseIcon, href: "/c-d01", feature: "dashboard" },
  { key: "Tiket", icon: TicketIcon, href: "/c-d03", feature: "tickets", count: { of: "tickets", tone: "neutral" } },
  { key: "MoU", icon: FilePenLineIcon, href: "/c-d08", feature: "mou", count: { of: "mou", tone: "alert" } },
  { key: "UAT", icon: ClipboardCheckIcon, href: "/c-d12", feature: "tickets", count: { of: "uat", tone: "neutral" } },
  { key: "Rilis", icon: PackageCheckIcon, href: "/c-d07", feature: "release" },
  { key: "Laporan", icon: ChartColumnIcon, href: "/c-d09", feature: "reports" },
  { key: "Akun", icon: UserRoundIcon, href: "/c-d11" },
];

/** Menu aktif menurut rute - sidebar dipasang sekali di `app/(customer)/layout.tsx`. */
const ACTIVE_BY_PATH: Record<string, CustomerNavKey> = {
  "/c-d01": "Beranda",
  "/c-d02": "Beranda",
  "/c-d03": "Tiket",
  "/c-d04": "Tiket",
  "/c-d06": "Tiket",
  "/c-d10": "Tiket",
  "/c-d05": "MoU",
  "/c-d08": "MoU",
  "/c-d12": "UAT",
  "/c-d07": "Rilis",
  "/c-d09": "Laporan",
  "/c-d11": "Akun",
};

export const CUSTOMER_SIDEBAR_CLASS = `${SIDEBAR_FRAME} w-[240.5px] px-[16px] bg-surface border-r border-line -mr-[0.5px]`;

export function CustomerSidebar({ active: activeProp, className }: { active?: CustomerNavKey; className?: string }) {
  const pathname = usePathname();
  const active = activeProp ?? ACTIVE_BY_PATH[pathname];
  const app = useApp();
  const t = useTranslations("nav");
  const can = (f?: FeatureKey) => !f || !app || app.features.includes(f);
  const canCreate = !app || !!app.perms.tickets?.create;
  return (
    <ViewTransition name="customer-sidebar">
      <aside aria-label={t("mainMenu")} className={`${CUSTOMER_SIDEBAR_CLASS} ${className ?? ""}`}>
        {/* Logo + tombol sembunyikan */}
        <div className="flex w-full shrink-0 items-center gap-[10px] lg:sb-collapsed:flex-col">
          <div className="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] bg-primary">
            <TicketIcon className="size-[18px] shrink-0 text-white" />
          </div>
          <div className={`flex flex-1 flex-col items-start gap-[1px] whitespace-nowrap ${HIDE_COLLAPSED}`}>
            <div className="text-[15px] font-bold text-ink">Citius PMS</div>
            <div className="text-[11px] text-ink-2">{t("appSubtitleCustomer")}</div>
          </div>
          <SidebarToggle />
        </div>

        {canCreate && (
          <Link
            href="/c-d02"
            title={t("createTicket")}
            className="flex h-[44px] w-full shrink-0 items-center justify-center gap-[8px] rounded-[10px] bg-primary px-[16px] py-[10px] hover:bg-primary-hover lg:sb-collapsed:px-0"
          >
            <PlusIcon className="size-[16px] shrink-0 text-white" />
            <span className={`whitespace-nowrap text-[14px] font-semibold text-white ${HIDE_COLLAPSED}`}>{t("createTicket")}</span>
          </Link>
        )}

        <nav className="flex w-full shrink-0 flex-col items-start gap-[2px]">
          {NAV.filter((n) => can(n.feature)).map(({ key, icon: Icon, href, count }) => {
            const on = key === active;
            const value = count && app ? app.counts[count.of] : 0;
            return (
              <Link
                key={key}
                href={href}
                title={t(`customer.${key}`)}
                aria-current={on ? "page" : undefined}
                className={`flex w-full shrink-0 items-center gap-[12px] rounded-[8px] px-[12px] py-[9px] ${ITEM_COLLAPSED} ${on ? "bg-primary-tint" : "hover:bg-canvas"}`}
              >
                <span className="relative shrink-0">
                  <Icon className={`size-[18px] ${on ? "text-primary" : "text-ink-2"}`} />
                  {count?.tone === "alert" && value > 0 && <span className={COLLAPSED_DOT} />}
                </span>
                <span className={`whitespace-nowrap text-[14px] ${HIDE_COLLAPSED} ${on ? "font-semibold text-primary-hover" : "font-medium text-ink"}`}>{t(`customer.${key}`)}</span>
                {count && value > 0 && (
                  <span
                    className={`ml-auto flex w-fit shrink-0 rounded-full px-[8px] py-[2px] text-[11px] font-bold whitespace-nowrap ${HIDE_COLLAPSED} ${
                      count.tone === "alert" ? "bg-primary text-white" : on ? "bg-surface text-primary" : "bg-line-2 text-ink-2"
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
          href="/c-d11"
          title={t("accountOf", { name: app?.user.name ?? "" })}
          className="flex w-full shrink-0 items-center gap-[10px] rounded-[10px] bg-canvas p-[12px] lg:sb-collapsed:justify-center lg:sb-collapsed:p-[6px]"
        >
          <div className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#0F766E]">
            <span className="whitespace-nowrap text-[13px] font-semibold text-white">{app?.user.initials ?? "?"}</span>
          </div>
          <div className={`flex min-w-0 flex-1 flex-col items-start gap-[2px] whitespace-nowrap ${HIDE_COLLAPSED}`}>
            <div className="max-w-full truncate text-[13px] font-semibold text-ink">{app?.user.name ?? "—"}</div>
            <div className="text-[11px] text-ink-2">{app ? `${app.user.roleName.replace(" DSSP", "")} · DSSP` : ""}</div>
          </div>
          <EllipsisVerticalIcon className={`size-[16px] shrink-0 text-ink-3 ${HIDE_COLLAPSED}`} />
        </Link>
      </aside>
    </ViewTransition>
  );
}
