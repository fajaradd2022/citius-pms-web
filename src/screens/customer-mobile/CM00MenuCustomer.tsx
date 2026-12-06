import Link from "next/link";
import { useTranslations } from "next-intl";
import { BadgeCheckIcon, FilePenLineIcon, MessageCircleIcon } from "lucide-react";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { BellButton, MenuPageButton } from "@/components/customer-mobile/header";
import { TicketCard } from "@/components/customer-mobile/cards";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import type { TicketListItem } from "@/server/services/ticket-query";
import type { ActionItem } from "@/server/services/customer-mobile-extra";

/**
 * C-M00 · Menu ⋮ (Customer)
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node ZlVzm), 390x913 px.
 * Menu ⋮ (PRD §12.3) terbuka di atas ringkasan Beranda: Akun, Notifikasi, Riwayat Rilis, Laporan (sesuai izin), Bantuan, Keluar.
 * Di layar lain menu yang sama dibuka langsung dari tombol ⋮ (`MoreMenuButton`).
 */
const KIND = {
  mou: { icon: FilePenLineIcon },
  info: { icon: MessageCircleIcon },
  uat: { icon: BadgeCheckIcon },
} as const;

export default function CM00MenuCustomer({ today, firstName, actions, active }: { today: string; firstName: string; actions: ActionItem[]; active: TicketListItem[] }) {
  const t = useTranslations("CM00");
  const tc = useTranslations("common");
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{today}</div>
          <h1 className="text-[24px] text-ink font-bold truncate max-w-full">{t("hello", { name: firstName })}</h1>
        </div>
        <BellButton />
        <MenuPageButton />
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[22px] pt-[4px] px-[16px] pb-[24px] items-start relative z-2">
        {/* Need Action */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("needAction")}</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <Badge tone="yellow">{actions.length}</Badge>
          </div>
          {actions.slice(0, 5).map((a) => {
            const k = KIND[a.kind];
            const Icon = k.icon;
            return (
              <Link key={a.key} href={a.href} className="w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-center bg-surface outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[14px]">
                <div className="size-[40px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[12px]">
                  <Icon className="size-[18px] shrink-0 text-warning-dark" />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[11px] text-warning-dark font-bold whitespace-nowrap">{t(`kind.${a.kind}`)}</div>
                  <div className="text-[14px] text-ink font-semibold truncate max-w-full">{a.mou ? t("mouTitle", { count: a.mou.itemCount, mandays: a.mou.mandays }) : a.title}</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">{a.number}</div>
                </div>
                <div className={buttonClass("primary", "sm")}>{a.kind === "mou" && !a.canSign ? t("view") : t(`cta.${a.kind}`)}</div>
              </Link>
            );
          })}
          {actions.length === 0 && <div className="w-full py-[14px] text-center text-[13px] text-ink-2 bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">{t("noAction")}</div>}
        </div>
        {/* Active Tickets */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("activeTickets")}</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <Link href="/c-m06" className="text-[13px] text-primary font-semibold whitespace-nowrap">
              {tc("showAll")}
            </Link>
          </div>
          {active.map((t) => (
            <TicketCard key={t.id} t={t} href={`/c-m07?no=${encodeURIComponent(t.number)}`} date={t.reportedAt} />
          ))}
        </div>
      </div>
      <CustomerTabBar active="Beranda" />
    </div>
  );
}
