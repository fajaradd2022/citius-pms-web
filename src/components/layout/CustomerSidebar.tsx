import Link from "next/link";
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

export type CustomerNavKey = "Beranda" | "Tiket" | "MoU" | "UAT" | "Rilis" | "Laporan" | "Akun";

type NavItem = {
  key: CustomerNavKey;
  icon: LucideIcon;
  href: string;
  /** Badge jumlah. "neutral" = abu-abu (putih saat aktif), "alert" = merah. */
  count?: { value: number; tone: "neutral" | "alert" };
};

// TODO: ganti count statis dengan data dari API.
const NAV: NavItem[] = [
  { key: "Beranda", icon: HouseIcon, href: "/c-d01" },
  { key: "Tiket", icon: TicketIcon, href: "/c-d03", count: { value: 12, tone: "neutral" } },
  { key: "MoU", icon: FilePenLineIcon, href: "/c-d08", count: { value: 1, tone: "alert" } },
  { key: "UAT", icon: ClipboardCheckIcon, href: "/c-d12", count: { value: 2, tone: "neutral" } },
  { key: "Rilis", icon: PackageCheckIcon, href: "/c-d07" },
  { key: "Laporan", icon: ChartColumnIcon, href: "/c-d09" },
  { key: "Akun", icon: UserRoundIcon, href: "/c-d11" },
];

export const CUSTOMER_SIDEBAR_CLASS = `${SIDEBAR_FRAME} w-[240.5px] px-[16px] bg-surface border-r border-line -mr-[0.5px]`;

export function CustomerSidebar({ active, className }: { active?: CustomerNavKey; className?: string }) {
  return (
    <ViewTransition name="customer-sidebar">
      <aside aria-label="Menu utama" className={`${CUSTOMER_SIDEBAR_CLASS} ${className ?? ""}`}>
        {/* Logo + tombol sembunyikan */}
        <div className="flex w-full shrink-0 items-center gap-[10px] lg:sb-collapsed:flex-col">
          <div className="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] bg-primary">
            <TicketIcon className="size-[18px] shrink-0 text-white" />
          </div>
          <div className={`flex flex-1 flex-col items-start gap-[1px] whitespace-nowrap ${HIDE_COLLAPSED}`}>
            <div className="text-[15px] font-bold text-ink">Citius PMS</div>
            <div className="text-[11px] text-ink-2">Intraweb DSSP</div>
          </div>
          <SidebarToggle />
        </div>

        <Link
          href="/c-d02"
          title="Buat Tiket"
          className="flex h-[44px] w-full shrink-0 items-center justify-center gap-[8px] rounded-[10px] bg-primary px-[16px] py-[10px] hover:bg-primary-hover lg:sb-collapsed:px-0"
        >
          <PlusIcon className="size-[16px] shrink-0 text-white" />
          <span className={`whitespace-nowrap text-[14px] font-semibold text-white ${HIDE_COLLAPSED}`}>Buat Tiket</span>
        </Link>

        <nav className="flex w-full shrink-0 flex-col items-start gap-[2px]">
          {NAV.map(({ key, icon: Icon, href, count }) => {
            const on = key === active;
            return (
              <Link
                key={key}
                href={href}
                title={key}
                aria-current={on ? "page" : undefined}
                className={`flex w-full shrink-0 items-center gap-[12px] rounded-[8px] px-[12px] py-[9px] ${ITEM_COLLAPSED} ${on ? "bg-primary-tint" : "hover:bg-canvas"}`}
              >
                <span className="relative shrink-0">
                  <Icon className={`size-[18px] ${on ? "text-primary" : "text-ink-2"}`} />
                  {count?.tone === "alert" && <span className={COLLAPSED_DOT} />}
                </span>
                <span className={`whitespace-nowrap text-[14px] ${HIDE_COLLAPSED} ${on ? "font-semibold text-primary-hover" : "font-medium text-ink"}`}>{key}</span>
                {count && (
                  <span
                    className={`ml-auto flex w-fit shrink-0 rounded-full px-[8px] py-[2px] text-[11px] font-bold whitespace-nowrap ${HIDE_COLLAPSED} ${
                      count.tone === "alert" ? "bg-primary text-white" : on ? "bg-surface text-primary" : "bg-line-2 text-ink-2"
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
        <Link href="/c-d11" title="Andi Wijaya · Akun" className="flex w-full shrink-0 items-center gap-[10px] rounded-[10px] bg-canvas p-[12px] lg:sb-collapsed:justify-center lg:sb-collapsed:p-[6px]">
          <div className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#0F766E]">
            <span className="whitespace-nowrap text-[13px] font-semibold text-white">AW</span>
          </div>
          <div className={`flex flex-1 flex-col items-start gap-[2px] whitespace-nowrap ${HIDE_COLLAPSED}`}>
            <div className="text-[13px] font-semibold text-ink">Andi Wijaya</div>
            <div className="text-[11px] text-ink-2">Approver · DSSP</div>
          </div>
          <EllipsisVerticalIcon className={`size-[16px] shrink-0 text-ink-3 ${HIDE_COLLAPSED}`} />
        </Link>
      </aside>
    </ViewTransition>
  );
}
