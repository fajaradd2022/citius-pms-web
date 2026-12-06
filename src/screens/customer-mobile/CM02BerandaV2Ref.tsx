import Link from "next/link";
import Form from "next/form";
import { useTranslations } from "next-intl";
import {
  BellRingIcon,
  ChartNoAxesColumnIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  ClipboardCheckIcon,
  CoinsIcon,
  FilePenLineIcon,
  HeadsetIcon,
  HourglassIcon,
  LifeBuoyIcon,
  MessageCircleIcon,
  MessageSquarePlusIcon,
  PartyPopperIcon,
  PlusIcon,
  RocketIcon,
  SearchIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  TicketIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";
import { CustomerTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { buttonClass } from "@/components/ui/button";
import { BellButton, HelpTrigger, MoreMenuButton } from "@/components/customer-mobile/header";
import { TicketCard } from "@/components/customer-mobile/cards";
import { useFmt } from "@/i18n/format";
import type { TicketListItem } from "@/server/services/ticket-query";
import type { ActionItem } from "@/server/services/customer-mobile-extra";

/**
 * C-M02 · Beranda v2 (ref)
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node HbCfk), 390x1404 px.
 * Data: `customerHome` (ringkasan, kredit Approver) + kartu "Perlu tindakan Anda" (MoU / Butuh Info / UAT) + tiket aktif.
 */
export type CM02Props = {
  user: { name: string; initials: string; jobTitle: string; orgName: string };
  counts: { active: number; action: number; uat: number; doneThisMonth: number };
  badges: { ticketsAction: number; mou: number; uat: number };
  actions: ActionItem[];
  active: TicketListItem[];
  credit: { available: number } | null;
  can: { create: boolean; mou: boolean; credit: boolean; release: boolean; reports: boolean };
};

type Tile = { key: string; icon: LucideIcon; label: string; href?: string; badge?: number; help?: boolean };

const TILE_BOX = "w-full h-[64px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px] relative";

function TileBody({ t }: { t: Tile }) {
  const Icon = t.icon;
  return (
    <>
      <div className={TILE_BOX}>
        <Icon className="size-[24px] shrink-0 relative z-0 text-primary" />
        {!!t.badge && (
          <div className="w-fit h-[18px] absolute left-[calc(50%+8px)] top-[6px] flex px-[6px] justify-center items-center bg-primary outline-[2px] outline-white outline-offset-[-1px] rounded-full z-1">
            <div className="text-[10px] text-white font-bold whitespace-nowrap">{t.badge > 99 ? "99+" : t.badge}</div>
          </div>
        )}
      </div>
      <div className="text-[11px] leading-[14px] w-full text-ink font-medium text-center">{t.label}</div>
    </>
  );
}

const KIND = {
  mou: { tint: "bg-warning-tint", tag: "bg-warning", fg: "text-warning", dark: "text-warning-dark", icon: FilePenLineIcon },
  info: { tint: "bg-info-tint", tag: "bg-info", fg: "text-info", dark: "text-info-dark", icon: MessageCircleIcon },
  uat: { tint: "bg-success-tint", tag: "bg-success", fg: "text-success", dark: "text-success-dark", icon: ClipboardCheckIcon },
} as const;

function ActionCard({ a }: { a: ActionItem }) {
  const t = useTranslations("CM02.card");
  const f = useFmt();
  const k = KIND[a.kind];
  const Icon = k.icon;
  const meta =
    a.kind === "mou"
      ? { wait: a.canSign ? t("waitingYou") : t("waitingApproval"), who: a.signerRole === "pic" ? "PIC" : "Approver", hint: t("digitalSign"), cta: a.canSign ? t("sign") : t("viewMou") }
      : a.kind === "info"
        ? { wait: t("teamQuestion"), who: t("team"), hint: t("replyHint"), cta: t("answer") }
        : { wait: a.daysLeft != null ? (a.daysLeft > 0 ? t("daysLeft", { count: a.daysLeft }) : t("dueToday")) : t("readyToCheck"), who: t("you"), hint: t("uatHint"), cta: t("startUat") };
  return (
    <Link href={a.href} className="w-[232px] shrink-0 h-fit flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px] overflow-hidden snap-start">
      <div className={`w-full h-[86px] shrink-0 relative overflow-hidden ${k.tint}`}>
        <div className="size-[120px] absolute left-[140px] top-[-20px] bg-surface/40 rounded-[50%] z-0" />
        <div className="size-[48px] absolute left-[170px] top-[18px] flex justify-center items-center bg-surface rounded-full z-1">
          <Icon className={`size-[22px] shrink-0 ${k.fg}`} />
        </div>
        <div className={`w-fit h-[22px] absolute left-[12px] top-[12px] flex px-[8px] items-center rounded-[6px] z-2 ${k.tag}`}>
          <div className="text-[11px] text-white font-bold whitespace-nowrap">{t(`tag.${a.kind}`)}</div>
        </div>
        <div className={`text-[12px] absolute left-[12px] top-[52px] font-semibold whitespace-nowrap z-3 ${k.dark}`}>{a.number}</div>
      </div>
      <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[12px] items-start">
        <div className="text-[14px] w-full text-ink font-bold line-clamp-1">{a.mou ? t("mouTitle", { count: a.mou.itemCount, mandays: a.mou.mandays }) : a.title}</div>
        <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
          <div className="w-fit min-w-0 h-fit flex gap-[4px] items-center">
            <HourglassIcon className="size-[13px] shrink-0 text-ink-2" />
            <div className="text-[12px] text-ink-2 font-normal truncate">{meta.wait}</div>
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
            <UserIcon className="size-[13px] shrink-0 text-ink-2" />
            <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{meta.who}</div>
          </div>
        </div>
        <div className="w-fit h-fit shrink-0 flex gap-[5px] items-center">
          <ShieldCheckIcon className="size-[13px] shrink-0 text-success" />
          <div className="text-[11px] text-success-dark font-medium whitespace-nowrap">{a.kind === "mou" && a.dueAt ? t("due", { date: f.date(a.dueAt) }) : meta.hint}</div>
        </div>
        <div className={buttonClass("primary", "sm", "w-full h-[34px] rounded-[8px] font-bold")}>{meta.cta}</div>
      </div>
    </Link>
  );
}

function SectionHead({ title, count, href, more }: { title: string; count?: number; href?: string; more?: string }) {
  const tc = useTranslations("common");
  return (
    <div className="w-full h-fit shrink-0 flex gap-[8px] px-[16px] items-center">
      <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{title}</h2>
      {count != null && count > 0 && (
        <div className="w-fit shrink-0 h-[20px] flex px-[7px] items-center bg-primary-tint rounded-full">
          <div className="text-[11px] text-primary font-bold whitespace-nowrap">{count}</div>
        </div>
      )}
      <div className="flex-1 h-[1px] flex items-start" />
      {href && (
        <Link href={href} className="w-fit shrink-0 h-fit flex gap-[2px] items-center">
          <div className="text-[13px] text-primary font-semibold whitespace-nowrap">{more ?? tc("showAll")}</div>
          <ChevronRightIcon className="size-[14px] shrink-0 text-primary" />
        </Link>
      )}
    </div>
  );
}

export default function CM02BerandaV2Ref(p: CM02Props) {
  const t = useTranslations("CM02");
  const f = useFmt();
  const first = p.user.name.split(/\s+/)[0];
  const tiles: Tile[] = [
    ...(p.can.create ? [{ key: "buat", icon: MessageSquarePlusIcon, label: t("tiles.create"), href: "/c-m03" }] : []),
    { key: "tiket", icon: TicketIcon, label: t("tiles.myTickets"), href: "/c-m06", badge: p.badges.ticketsAction },
    ...(p.can.mou ? [{ key: "mou", icon: FilePenLineIcon, label: "MoU", href: "/c-m14", badge: p.badges.mou }] : []),
    { key: "uat", icon: ClipboardCheckIcon, label: "UAT", href: "/c-m15", badge: p.badges.uat },
    ...(p.can.credit ? [{ key: "kredit", icon: CoinsIcon, label: t("tiles.credit"), href: "/c-m10" }] : []),
    ...(p.can.release ? [{ key: "rilis", icon: RocketIcon, label: t("tiles.releases"), href: "/c-m16" }] : []),
    ...(p.can.reports ? [{ key: "laporan", icon: ChartNoAxesColumnIcon, label: t("tiles.reports"), href: "/c-m17" }] : []),
    { key: "bantuan", icon: LifeBuoyIcon, label: t("tiles.help"), help: true },
  ];
  const strip = [
    { key: "aktif", icon: TicketIcon, value: String(p.counts.active), label: t("strip.active"), tone: "text-ink", href: "/c-m06" },
    { key: "aksi", icon: BellRingIcon, value: String(p.counts.action), label: t("strip.action"), tone: "text-primary", href: "/c-m06?view=action" },
    { key: "uat", icon: ClipboardCheckIcon, value: String(p.counts.uat), label: t("strip.uat"), tone: "text-success-dark", href: "/c-m15" },
    p.credit
      ? { key: "kredit", icon: CoinsIcon, value: f.mandays(p.credit.available), label: t("strip.credit"), tone: "text-info-dark", href: "/c-m10" }
      : { key: "selesai", icon: CircleCheckIcon, value: String(p.counts.doneThisMonth), label: t("strip.doneThisMonth"), tone: "text-info-dark", href: "/c-m06?view=closed" },
  ];
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[6px] px-[16px] pb-[12px] items-center">
        <Link href="/c-m10" aria-label={t("account")} className="size-[42px] shrink-0 flex justify-center items-center bg-primary rounded-full">
          <div className="text-[14px] text-white font-bold whitespace-nowrap">{p.user.initials}</div>
        </Link>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <h1 className="text-[18px] text-ink font-bold truncate max-w-full">{t("hello", { name: first })}</h1>
          <div className="text-[12px] text-ink-2 font-medium truncate max-w-full">{[p.user.jobTitle, p.user.orgName].filter(Boolean).join(" · ")}</div>
        </div>
        <BellButton />
        <MoreMenuButton />
      </div>
      {/* Search Wrap */}
      <div className="w-full h-fit shrink-0 flex px-[16px] pb-[16px] items-start">
        <Form action="/c-m06" className="flex-1 h-[46px] flex gap-[10px] pr-[8px] pl-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] min-w-0 focus-within:outline-primary focus-within:outline-[1.5px]">
          <SearchIcon className="size-[18px] shrink-0 text-ink-3" />
          <input type="hidden" name="view" value="all" />
          <input name="q" type="search" enterKeyHint="search" minLength={3} placeholder={t("searchPlaceholder")} aria-label={t("searchLabel")} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden" />
          <Link href="/c-m06?view=all" aria-label={t("allTickets")} className="size-[32px] shrink-0 flex justify-center items-center bg-line-2 rounded-[8px]">
            <SlidersHorizontalIcon className="size-[16px] shrink-0 text-ink" />
          </Link>
        </Form>
      </div>
      {/* Hero Wrap */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] px-[16px] pb-[20px] items-center">
        <div className="w-full h-[196px] shrink-0 [background-image:linear-gradient(72.459deg,_#B91C1C_9.399%,_#DC2626_58.12%,_#EF4444_90.601%)] bg-no-repeat bg-[length:100%_100%] rounded-[18px] overflow-hidden relative">
          <div className="size-[210px] absolute -right-[52px] top-[-30px] bg-surface/8 rounded-[50%] z-0" />
          <div className="size-[110px] absolute -right-[2px] top-[20px] bg-surface/12 rounded-[50%] z-1" />
          <div className="size-[66px] shadow-[0px_8px_20px_#7F1D1D40] absolute right-[20px] top-[42px] flex justify-center items-center bg-surface rounded-full z-2">
            <HeadsetIcon className="size-[32px] shrink-0 text-primary" />
          </div>
          <div className="h-fit absolute left-[18px] right-[100px] top-[18px] flex flex-col gap-[6px] items-start z-3">
            <div className="text-[12px] text-[#FECACA] font-semibold whitespace-nowrap">{t("hero.kicker")}</div>
            <div className="text-[22px] leading-[25px] text-white font-extrabold tracking-[-0.4px] whitespace-nowrap">
              {t.rich("hero.title", { br: () => <br /> })}
            </div>
            <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
              <CircleCheckIcon className="size-[13px] shrink-0 text-[#FECACA]" />
              <div className="text-[12px] text-white font-normal whitespace-nowrap">{t("hero.point")}</div>
            </div>
          </div>
          <div className="h-fit absolute left-[18px] right-[18px] top-[146px] flex gap-[8px] items-start z-4">
            {p.can.create && (
              <Link href="/c-m03" className="flex-1 h-[36px] flex gap-[6px] justify-center items-center bg-surface rounded-full min-w-0">
                <PlusIcon className="size-[15px] shrink-0 text-primary" />
                <div className="text-[13px] text-primary font-bold whitespace-nowrap">{t("tiles.create")}</div>
              </Link>
            )}
            <Link href="/c-m06" className="flex-1 h-[36px] flex gap-[6px] justify-center items-center outline-[1.2px] outline-white/70 outline-offset-[-0.6px] rounded-full min-w-0">
              <TicketIcon className="size-[15px] shrink-0 text-white" />
              <div className="text-[13px] text-white font-semibold whitespace-nowrap">{t("tiles.myTickets")}</div>
            </Link>
          </div>
        </div>
      </div>
      {/* Layanan Section */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pb-[22px] items-start">
        <SectionHead title={t("services")} />
        <div className="w-full h-fit shrink-0 grid grid-cols-4 gap-x-[10px] gap-y-[14px] px-[16px]">
          {tiles.map((t) =>
            t.help ? (
              <HelpTrigger key={t.key} className="h-fit flex flex-col gap-[7px] items-center min-w-0">
                <TileBody t={t} />
              </HelpTrigger>
            ) : (
              <Link key={t.key} href={t.href!} className="h-fit flex flex-col gap-[7px] items-center min-w-0">
                <TileBody t={t} />
              </Link>
            ),
          )}
        </div>
      </div>
      {/* Perlu Tindakan Section */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pb-[22px] items-start">
        <SectionHead title={t("needAction")} count={p.actions.length} href={p.actions.length ? "/c-m06?view=action" : undefined} />
        {p.actions.length > 0 ? (
          <div className="w-full h-fit shrink-0 flex gap-[12px] px-[16px] items-start overflow-x-auto no-scrollbar snap-x min-w-0 max-w-full">
            {p.actions.map((a) => (
              <ActionCard key={a.key} a={a} />
            ))}
          </div>
        ) : (
          <div className="w-full px-[16px]">
            <div className="w-full flex gap-[12px] p-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
              <div className="size-[40px] shrink-0 flex justify-center items-center bg-success-tint rounded-[12px]">
                <PartyPopperIcon className="size-[18px] text-success-dark" />
              </div>
              <div className="flex-1 min-w-0 text-[13px] leading-[19px] text-ink-2">{t("noAction")}</div>
            </div>
          </div>
        )}
      </div>
      {/* Tiket Aktif Section */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pb-[18px] items-start">
        <SectionHead title={t("activeTickets")} href="/c-m06" />
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] px-[16px] items-start">
          {p.active.map((t) => (
            <TicketCard key={t.id} t={t} href={`/c-m07?no=${encodeURIComponent(t.number)}`} date={t.reportedAt} />
          ))}
          {p.active.length === 0 && <div className="w-full py-[18px] text-center text-[13px] text-ink-2 bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">{t("noActive")}</div>}
        </div>
      </div>
      {/* Ringkasan Wrap */}
      <div className="w-full h-fit shrink-0 flex px-[16px] pb-[16px] items-start">
        <div className="flex-1 h-fit flex py-[14px] px-[6px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px] min-w-0">
          {strip.map((s, i) => {
            const Icon = s.icon;
            return (
              <Link key={s.key} href={s.href} className={`flex-1 h-[73px] flex flex-col gap-[4px] items-center min-w-0 ${i < strip.length - 1 ? "border-r border-line-2" : ""}`}>
                <div className="size-[34px] shrink-0 flex justify-center items-center outline outline-line outline-offset-[-0.5px] rounded-full">
                  <Icon className="size-[16px] shrink-0 text-ink-2" />
                </div>
                <div className={`text-[15px] font-bold whitespace-nowrap ${s.tone}`}>{s.value}</div>
                <div className="text-[11px] text-ink-2 font-normal truncate max-w-full px-[2px]">{s.label}</div>
              </Link>
            );
          })}
        </div>
      </div>
      <CustomerTabBar active="Beranda" />
    </div>
  );
}
