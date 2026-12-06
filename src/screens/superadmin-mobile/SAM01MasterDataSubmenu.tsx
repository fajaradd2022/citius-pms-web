import Link from "next/link";
import { useTranslations } from "next-intl";
import { CalendarOffIcon, ChevronRightIcon, LayersIcon, MessageSquareTextIcon, ShieldCheckIcon, UsersIcon, type LucideIcon } from "lucide-react";
import { StatusBar } from "@/components/layout/StatusBar";
import { Card } from "@/components/ui/card";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";

/**
 * SA-M01 · Master Data (submenu) - PRD §12.3: User & Peran, Role & Hak Akses, Modul & Kata Kunci,
 * Template WA & Status WAHA, Hari Libur (→ Pengaturan › Jam Kerja). Jumlah dari database.
 */
export type MasterDataSummary = {
  users?: { total: number; active: number; roles: number };
  roles?: number;
  modules?: { total: number; active: number };
  /** `waha` = status sesi WAHA (null bila tanpa izin Pengaturan). */
  templates?: { total: number; waha: "connected" | "scan_qr" | "disconnected" | "error" | "dry-run" | null };
  holidays?: number;
};

type Entry = { href: string; title: string; desc: string; icon: LucideIcon; tint: string; color: string };

export default function SAM01MasterDataSubmenu({ summary: s }: { summary: MasterDataSummary }) {
  const t = useTranslations("SAM01");
  const entries: Entry[] = [];
  if (s.users)
    entries.push({ href: "/sa-m02", title: t("users.title"), desc: t("users.desc", { total: s.users.total, active: s.users.active, roles: s.users.roles }), icon: UsersIcon, tint: "bg-info-tint", color: "text-[#1D4ED8]" });
  if (s.roles != null) entries.push({ href: "/sa-m17", title: t("roles.title"), desc: t("roles.desc", { count: s.roles }), icon: ShieldCheckIcon, tint: "bg-info-tint", color: "text-[#1D4ED8]" });
  if (s.modules) entries.push({ href: "/sa-m04", title: t("modules.title"), desc: s.modules.total > s.modules.active ? t("modules.descInactive", { active: s.modules.active, inactive: s.modules.total - s.modules.active }) : t("modules.desc", { active: s.modules.active }), icon: LayersIcon, tint: "bg-purple-tint", color: "text-[#6D28D9]" });
  if (s.templates) entries.push({ href: "/sa-m05", title: t("templates.title"), desc: t("templates.desc", { count: s.templates.total, waha: t(`waha.${s.templates.waha === "dry-run" ? "dryRun" : (s.templates.waha ?? "unknown")}`) }), icon: MessageSquareTextIcon, tint: "bg-success-tint", color: "text-[#15803D]" });
  if (s.holidays != null) entries.push({ href: "/sa-m08", title: t("holidays.title"), desc: t("holidays.desc", { count: s.holidays }), icon: CalendarOffIcon, tint: "bg-warning-tint", color: "text-[#A16207]" });

  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader title={t("title")} subtitle={t("subtitle")} back="/sa-m00" />
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        <Card as="div" padded={false} className="h-fit shrink-0">
          {entries.map((e, i) => {
            const Icon = e.icon;
            return (
              <Link key={e.href} href={e.href} className={`w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center hover:bg-canvas ${i < entries.length - 1 ? "border-b border-line-2" : ""}`}>
                <div className={`size-[34px] shrink-0 flex justify-center items-center rounded-[9px] ${e.tint}`}>
                  <Icon className={`size-[17px] shrink-0 ${e.color}`} />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{e.title}</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{e.desc}</div>
                </div>
                <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
              </Link>
            );
          })}
        </Card>
      </div>
    </div>
  );
}
