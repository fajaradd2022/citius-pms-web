import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronRightIcon, Clock3Icon, CodeXmlIcon, FilePenLineIcon, GlobeIcon, MessageCircleIcon, SparklesIcon, TicketIcon, TimerIcon, TriangleAlertIcon, WalletIcon, type LucideIcon } from "lucide-react";
import { StatusBar } from "@/components/layout/StatusBar";
import { Card } from "@/components/ui/card";
import { Banner, SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { useFmt } from "@/i18n/format";

/**
 * SA-M06 · Pengaturan (daftar 9 tab, PRD §11.7). Ringkasan tiap tab dibaca dari nilai tersimpan (dirangkai di sini
 * dalam bahasa aktif); tab SLA diberi tanda peringatan selama target perbaikan Bug belum dikonfirmasi (wajib sebelum go-live).
 */
export type SettingsSummary = {
  sla: { responseMinutes: number; classifyDays: number; uatDays: number; bugFixConfigured: boolean };
  workHours: { days: number[]; start: string; end: string; upcomingHolidays: number };
  mou: { picMaxMandays: number };
  credit: { initialMandays: number; period: "monthly" | "yearly"; remainder: "carry" | "expire"; carryMax: number };
  ticket: { keywords: number; synonyms: number };
  whatsapp: { groupSet: boolean; reminderStart: string; reminderEnd: string };
  general: { defaultLanguage: "id" | "en"; apkVersion: string };
  ai: { enabled: boolean; model: string };
  api: { activeKeys: number; webhookActive: boolean; rateLimit: number };
};

type Tab = { href: string; title: string; desc: string; icon: LucideIcon; warn?: string };

export default function SAM06PengaturanDaftarTab({ summary: s }: { summary: SettingsSummary }) {
  const t = useTranslations("SAM06");
  const ts = useTranslations("sa");
  const f = useFmt();
  const hm = (x: string) => x.replace(":", ".");

  /** "Sen–Jum" untuk hari berurutan, selain itu daftar dipisah koma. */
  const daysLabel = (days: number[]) => {
    const d = [...days].sort((a, b) => a - b);
    if (!d.length) return t("noWorkdays");
    const day = (n: number) => t(`day.d${n}`);
    const consecutive = d.every((x, i) => i === 0 || x === d[i - 1] + 1);
    return consecutive && d.length > 2 ? `${day(d[0])}–${day(d[d.length - 1])}` : d.map(day).join(", ");
  };

  const tabs: Tab[] = [
    {
      href: "/sa-m07",
      icon: TimerIcon,
      title: t("sla.title"),
      desc: t("sla.desc", { response: f.minutes(s.sla.responseMinutes), classify: s.sla.classifyDays, uat: s.sla.uatDays }),
      warn: s.sla.bugFixConfigured ? undefined : t("sla.warn"),
    },
    {
      href: "/sa-m08",
      icon: Clock3Icon,
      title: t("workHours.title"),
      desc: t("workHours.desc", { days: daysLabel(s.workHours.days), start: hm(s.workHours.start), end: hm(s.workHours.end), count: s.workHours.upcomingHolidays }),
    },
    { href: "/sa-m09", icon: FilePenLineIcon, title: t("mou.title"), desc: t("mou.desc", { max: s.mou.picMaxMandays }) },
    {
      href: "/sa-m10",
      icon: WalletIcon,
      title: t("credit.title"),
      desc: t(s.credit.remainder === "carry" ? "credit.descCarry" : "credit.descExpire", {
        initial: s.credit.initialMandays,
        period: t(`credit.period.${s.credit.period}`),
        max: s.credit.carryMax,
      }),
    },
    { href: "/sa-m11", icon: TicketIcon, title: t("ticket.title"), desc: t("ticket.desc", { keywords: s.ticket.keywords, synonyms: s.ticket.synonyms }) },
    {
      href: "/sa-m12",
      icon: MessageCircleIcon,
      title: t("whatsapp.title"),
      desc: t(s.whatsapp.groupSet ? "whatsapp.descSet" : "whatsapp.descUnset", { start: s.whatsapp.reminderStart, end: s.whatsapp.reminderEnd }),
    },
    { href: "/sa-m13", icon: GlobeIcon, title: t("general.title"), desc: t("general.desc", { lang: t(`general.lang.${s.general.defaultLanguage}`), apk: s.general.apkVersion }) },
    { href: "/sa-m14", icon: SparklesIcon, title: t("ai.title"), desc: s.ai.enabled ? t("ai.on", { model: s.ai.model }) : t("ai.off") },
    {
      href: "/sa-m15",
      icon: CodeXmlIcon,
      title: t("api.title"),
      desc: t(s.api.webhookActive ? "api.descOn" : "api.descOff", { keys: s.api.activeKeys, rate: s.api.rateLimit }),
    },
  ];
  const warnings = tabs.filter((x) => x.warn);
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader title={ts("settings")} subtitle={t("subtitle")} back="/sa-m00" />
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {warnings.length > 0 && <Banner tone="warning">{warnings.map((w) => w.warn).join(" ")}</Banner>}
        <Card as="div" padded={false} className="h-fit shrink-0">
          {tabs.map((x, i) => {
            const Icon = x.icon;
            return (
              <Link key={x.href} href={x.href} className={`w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center hover:bg-canvas ${i < tabs.length - 1 ? "border-b border-line-2" : ""}`}>
                <div className={`size-[34px] shrink-0 flex justify-center items-center rounded-[9px] ${x.warn ? "bg-warning-tint" : "bg-line-2"}`}>
                  <Icon className={`size-[17px] shrink-0 ${x.warn ? "text-warning-dark" : "text-ink"}`} />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{x.title}</div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal">{x.desc}</div>
                </div>
                {x.warn && (
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full" title={x.warn}>
                    <TriangleAlertIcon className="size-[11px] text-warning-dark" />
                    <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">{t("needsInput")}</div>
                  </div>
                )}
                <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
              </Link>
            );
          })}
        </Card>
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
