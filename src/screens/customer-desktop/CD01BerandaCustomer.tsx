import Link from "next/link";
import { BadgeCheckIcon, ChevronRightIcon, CircleAlertIcon, CircleCheckIcon, DatabaseIcon, FilePenLineIcon, GitBranchIcon, MessageCircleIcon, RocketIcon, TicketIcon, ZapIcon, type LucideIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { useTranslations } from "next-intl";
import { releaseName, useCustomerFmt } from "@/components/customer/format";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import { TICKET_STATUS } from "@/lib/ticket-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { customerHome } from "@/server/services/reports";
import type { TicketListItem } from "@/server/services/ticket-query";
import type { MouListRow } from "@/components/customer/MouStatus";
import type { UatInfo } from "@/server/services/customer-extra";
import type { listReleases } from "@/server/services/release";

/**
 * C-D01 · Beranda Customer
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node BjXDz), 1440x1066 px.
 * Data: `customerHome` (jumlah, menunggu tindakan, kredit - hanya bila diizinkan), MoU menunggu TTD, tiket aktif per chip.
 */
export type HomeTab = "all" | "action" | "dev" | "release";

export type CD01Props = {
  userName: string;
  home: Awaited<ReturnType<typeof customerHome>>;
  mous: MouListRow[];
  uat: Record<number, UatInfo>;
  createdThisMonth: number;
  tab: HomeTab;
  active: TicketListItem[];
  release: Awaited<ReturnType<typeof listReleases>>[number] | null;
};

const TABS: HomeTab[] = ["all", "action", "dev", "release"];

const TYPE_ICON: Record<string, LucideIcon> = { CR: GitBranchIcon, BUG: CircleAlertIcon, QUESTION: MessageCircleIcon, DATA_MASTER: DatabaseIcon };

type ActionCard = { key: string; icon: LucideIcon; kind: string; ref: string; title: string; meta: string; cta: string; href: string };

function ActionCardView({ c }: { c: ActionCard }) {
  const Icon = c.icon;
  return (
    <Card as="div" className="flex-1 min-w-[220px] h-[204px]">
      <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
        <div className="size-[32px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[8px]">
          <Icon className="size-[16px] shrink-0 text-warning-dark" />
        </div>
        <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">{c.kind}</div>
      </div>
      <div className="w-full flex-1 flex flex-col gap-[4px] items-start min-h-0">
        <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{c.ref}</div>
        <div title={c.title} className="text-[15px] leading-[20px] w-full text-ink font-semibold line-clamp-1">{c.title}</div>
        <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{c.meta}</div>
      </div>
      <Button href={c.href} className="w-full">
        {c.cta}
      </Button>
    </Card>
  );
}

export default function CD01BerandaCustomer(p: CD01Props) {
  const { home } = p;
  const t = useTranslations("CD01");
  const L = useLabels();
  const sys = useSystemText();
  const f = useCustomerFmt();
  const no = (n: string) => encodeURIComponent(n);
  const cards: ActionCard[] = [
    ...p.mous.map((m) => ({
      key: `mou-${m.id}`,
      icon: FilePenLineIcon,
      kind: m.canSign ? t("card.mouReady") : t("card.mouWaiting"),
      ref: m.number,
      title: t("card.mouSummary", { count: m.itemCount, total: f.md(m.totalMandays) }),
      meta: m.signDueAt ? t("card.signDue", { date: f.longDate(m.signDueAt) }) : t("card.waitingApproval"),
      cta: m.canSign ? t("card.sign") : t("card.viewMou"),
      href: `/c-d05?no=${no(m.number)}`,
    })),
    ...home.awaiting
      .filter((x) => x.status === "NEED_INFO")
      .map((x) => ({ key: `t-${x.id}`, icon: MessageCircleIcon, kind: t("card.needInfo"), ref: x.number, title: x.title, meta: t("card.askedAgo", { ago: f.ago(x.updatedAt) }), cta: t("card.answer"), href: `/c-d04?no=${no(x.number)}` })),
    ...home.awaiting
      .filter((x) => x.status === "UAT")
      .map((x) => {
        const u = p.uat[x.id];
        return {
          key: `t-${x.id}`,
          icon: BadgeCheckIcon,
          kind: t("card.uat"),
          ref: x.number,
          title: x.title,
          meta: u?.remainingDays != null ? t("card.uatLeft", { days: u.remainingDays }) : t("card.uatWaiting"),
          cta: t("card.startUat"),
          href: `/c-d06?no=${no(x.number)}`,
        };
      }),
  ];
  // MoU yang tiketnya tidak terlihat di daftar MoU (mis. tanpa izin MoU) tetap ditampilkan per tiket.
  if (!p.mous.length) {
    for (const x of home.awaiting.filter((a) => a.status === "MOU_WAITING_SIGN"))
      cards.unshift({ key: `t-${x.id}`, icon: FilePenLineIcon, kind: t("card.mouWaiting"), ref: x.number, title: x.title, meta: sys(x.followUpNote), cta: t("card.viewTicket"), href: `/c-d04?no=${no(x.number)}` });
  }
  const credit = home.credit;
  const usedPct = credit && credit.total > 0 ? Math.min(100, Math.round((credit.used / credit.total) * 100)) : 0;
  const firstName = p.userName.split(/\s+/)[0];

  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={f.today()} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[28px] p-[32px] items-start max-w-full">
        <div className="w-fit h-fit shrink-0 flex flex-col gap-[6px] items-start max-w-full">
          <div className="text-[26px] text-ink font-bold tracking-[-0.4px] whitespace-nowrap">
            {t("greeting", { greeting: f.greeting(), name: firstName })}
          </div>
          <div className="text-[15px] text-ink-2 font-normal">{cards.length ? t("pending", { count: cards.length }) : t("nothingPending")}</div>
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
          <div className="flex-1 h-fit flex flex-col gap-[28px] items-start max-xl:w-full min-w-0">
            <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
              <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("needAction")}</div>
              <div className="flex-1 h-[1px] flex items-start" />
              {cards.length > 0 && (
                <Badge tone="yellow" dot>
                  {t("waitingCount", { count: cards.length })}
                </Badge>
              )}
            </div>
            {cards.length > 0 ? (
              <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
                {cards.map((c) => (
                  <ActionCardView key={c.key} c={c} />
                ))}
              </div>
            ) : (
              <Card as="div" className="flex-row gap-[12px] items-center">
                <CircleCheckIcon className="size-[20px] shrink-0 text-success" />
                <div className="text-[14px] text-ink-2">{t("allClear")}</div>
              </Card>
            )}
            <nav aria-label={t("filterLabel")} className="w-full h-fit shrink-0 flex gap-[12px] items-center overflow-x-auto no-scrollbar max-w-full min-w-0 flex-wrap">
              <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("activeTickets")}</div>
              <div className="flex-1 h-[1px] flex items-start" />
              {TABS.map((key) => {
                const on = key === p.tab;
                return (
                  <Link
                    key={key}
                    href={key === "all" ? "/c-d01" : `/c-d01?tab=${key}`}
                    scroll={false}
                    aria-current={on ? "page" : undefined}
                    className={`w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center outline outline-offset-[-0.5px] rounded-full text-left ${on ? "bg-primary-tint outline-primary" : "bg-surface outline-line hover:bg-canvas"}`}
                  >
                    <div className={`text-[13px] font-medium whitespace-nowrap ${on ? "text-primary-hover" : "text-ink"}`}>{t(`tabs.${key}`)}</div>
                  </Link>
                );
              })}
              <Link href="/c-d03" className="text-[13px] text-primary font-semibold whitespace-nowrap hover:underline">
                {t("seeAll")}
              </Link>
            </nav>
            <Card as="div" padded={false} className="h-fit shrink-0">
              {p.active.length === 0 && <div className="w-full px-[20px] py-[32px] text-center text-[13px] text-ink-2">{t("noTickets")}</div>}
              {p.active.map((x, i) => {
                const kind = x.classification ?? x.typeSuggested ?? "";
                const Icon = TYPE_ICON[kind] ?? TicketIcon;
                const label = x.classification ? L.classification(x.classification) : x.typeSuggested ? L.requestType(x.typeSuggested) : null;
                const def = TICKET_STATUS[x.status];
                return (
                  <Link
                    key={x.id}
                    href={`/c-d04?no=${no(x.number)}`}
                    className={`w-full h-[64.5px] shrink-0 flex gap-[16px] py-[14px] px-[20px] items-center max-w-full hover:bg-canvas ${i < p.active.length - 1 ? "border-b border-line-2 -mb-[0.5px]" : ""}`}
                  >
                    <div className="size-[36px] shrink-0 flex justify-center items-center bg-canvas rounded-[10px]">
                      <Icon className="size-[16px] shrink-0 text-ink-2" />
                    </div>
                    <div className="flex-1 h-fit flex flex-col gap-[3px] items-start min-w-0">
                      <div className="text-[14px] text-ink font-semibold truncate max-w-full">{x.title}</div>
                      <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{[x.number, x.module, label].filter(Boolean).join(" · ")}</div>
                    </div>
                    <Badge tone={def.tone} dot>
                      {L.status(x.status)}
                    </Badge>
                    <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{f.date(x.updatedAt)}</div>
                    <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                  </Link>
                );
              })}
            </Card>
          </div>
          <div className="w-full max-w-[340px] shrink-0 h-fit flex flex-col gap-[20px] items-start max-xl:w-full">
            {credit && (
              <Card as="div" className="h-fit shrink-0">
                <div className="w-full h-fit shrink-0 flex items-center">
                  <div className="text-[14px] text-ink font-bold whitespace-nowrap">{t("credit.title")}</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <Badge tone="gray" size="sm">
                    {t("credit.until", { date: f.longDate(credit.period.end) })}
                  </Badge>
                </div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-end">
                  <div className="text-[40px] text-ink font-bold tracking-[-1px] whitespace-nowrap">{f.md(credit.available)}</div>
                  <div className="text-[14px] text-ink-2 font-normal whitespace-nowrap">{t("credit.ofTotal", { total: f.md(credit.total) })}</div>
                </div>
                <div className="w-full h-[10px] shrink-0 flex items-start bg-line-2 rounded-full overflow-hidden" role="img" aria-label={t("credit.usedPct", { pct: usedPct })}>
                  <div style={{ width: `${usedPct}%` }} className="shrink-0 h-[10px] bg-primary" />
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                  <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("credit.used")}</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{f.mandays(credit.used)}</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                  <div className="size-[8px] shrink-0 bg-line rounded-[50%]" />
                  <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("credit.available")}</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{f.mandays(credit.available)}</div>
                </div>
              </Card>
            )}
            <Card as="div" className="h-fit shrink-0">
              <div className="text-[14px] text-ink font-bold whitespace-nowrap">{t("month.title")}</div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
                <TicketIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("month.created")}</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">{p.createdThisMonth}</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
                <CircleCheckIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("month.done")}</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">{home.counts.doneThisMonth}</div>
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
                <ZapIcon className="size-[16px] shrink-0 text-ink-3" />
                <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("month.inDev")}</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">{home.counts.inDev}</div>
              </div>
            </Card>
            {p.release && (
              <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[20px] items-start bg-ink rounded-[12px]">
                <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                  <RocketIcon className="size-[16px] shrink-0 text-primary-soft" />
                  <div className="text-[12px] text-primary-soft font-semibold whitespace-nowrap">{t("release.latest")}</div>
                </div>
                <Link href={`/c-d07?v=${no(p.release.version)}`} className="text-[20px] text-white font-bold whitespace-nowrap hover:underline">
                  {releaseName(p.release.version)}
                </Link>
                <div className="text-[13px] leading-[20px] w-full text-line-strong font-normal">
                  {t("release.info", { count: p.release.ticketCount, date: f.longDate(p.release.publishedAt ?? p.release.releaseDate) })}
                  {p.release.summary ? ` ${p.release.summary}` : ""}
                </div>
                <a href={`/api/releases/${no(p.release.version)}/pdf`} target="_blank" rel="noreferrer" className="text-[13px] text-white font-semibold whitespace-nowrap hover:underline">
                  {t("release.download")}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
