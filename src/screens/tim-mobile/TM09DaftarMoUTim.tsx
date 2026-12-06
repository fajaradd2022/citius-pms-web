import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { MouCreateSheet, type DraftableTicket } from "@/components/team-mobile/MouCreateSheet";
import { MouStatusBadge } from "@/components/team-mobile/MouStatusBadge";
import type { listMous } from "@/server/services/mou";

/**
 * T-M09 · Daftar MoU (Tim)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node c6J7mA), 390x844 px.
 * Data: `listMous` (PRD §11.1–11.2). Tap kartu → T-M15 (isi ruang lingkup / mandays).
 */
export type MouRow = Awaited<ReturnType<typeof listMous>>[number];
export type MouFilter = "action" | "signed" | "all";

const FILTERS: MouFilter[] = ["action", "signed", "all"];

/** MoU yang masih berjalan (belum final) = perlu tindakan tim atau customer. */
export const OPEN_STATUSES = ["draft", "waiting_sign", "rejected", "dispute", "waiting_credit"];

type T = (key: string, values?: Record<string, string | number>) => string;
type F = ReturnType<typeof useFmt>;

function footer(m: MouRow, t: T, f: F): { text: string; tone: string } {
  switch (m.status) {
    case "draft":
      return Number(m.totalMandays) > 0 ? { text: t("footer.draft", { date: f.date(m.createdAt) }), tone: "text-ink-3" } : { text: t("footer.draftEmpty"), tone: "text-ink-3" };
    case "waiting_sign":
      return { text: t("footer.waitingSign", { signer: m.signerRole === "approver" ? "Approver" : "PIC", date: f.date(m.signDueAt).slice(0, 5) }), tone: "text-warning-dark font-semibold" };
    case "rejected":
      return { text: t("footer.rejected"), tone: "text-ink-3" };
    case "dispute":
      return { text: t("footer.dispute"), tone: "text-danger-dark font-semibold" };
    case "waiting_credit":
      return { text: t("footer.waitingCredit"), tone: "text-info-dark" };
    case "signed":
      return { text: t("footer.signed", { date: f.date(m.signedAt) }), tone: "text-ink-3" };
    default:
      return { text: t("footer.created", { date: f.date(m.createdAt) }), tone: "text-ink-3" };
  }
}

export default function TM09DaftarMoUTim({
  mous,
  filter,
  actionCount,
  draftable,
}: {
  mous: MouRow[];
  filter: MouFilter;
  actionCount: number;
  /** null = tidak punya izin MoU → Buat (tombol + disembunyikan). */
  draftable: DraftableTicket[] | null;
}) {
  const t = useTranslations("TM09");
  const tc = useTranslations("common");
  const fm = useFmt();
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton aria-label={tc("back")} fallback="/t-m14" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">MoU</div>
        </div>
        {draftable && <MouCreateSheet tickets={draftable} />}
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Filter Chips */}
        <div role="group" aria-label={t("filter")} className="w-full h-fit shrink-0 flex gap-[8px] items-start overflow-x-auto no-scrollbar">
          {FILTERS.map((key) => (
            <Link
              key={key}
              href={key === "action" ? "/t-m09" : `/t-m09?f=${key}`}
              aria-pressed={filter === key}
              replace
              scroll={false}
              className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group"
            >
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">
                {t(`filters.${key}`)}
                {key === "action" ? ` · ${actionCount}` : ""}
              </div>
            </Link>
          ))}
        </div>
        {mous.length === 0 && (
          <div className="w-full rounded-[12px] bg-surface px-[14px] py-[20px] text-center text-[13px] text-ink-2 outline outline-line outline-offset-[-0.5px]">
            {filter === "action" ? t("emptyAction") : t("empty")}
          </div>
        )}
        {mous.map((m) => {
          const f = footer(m, t as unknown as T, fm);
          const total = Number(m.totalMandays);
          return (
            <Link
              key={m.id}
              href={`/t-m15?no=${encodeURIComponent(m.number)}`}
              className={`w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface rounded-[12px] ${m.status === "waiting_sign" ? "outline-[1.5px] outline-warning outline-offset-[-0.75px]" : "outline outline-line outline-offset-[-0.5px]"}`}
            >
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">{m.number}</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <MouStatusBadge status={m.status} revision={m.revision} />
              </div>
              <div className="text-[15px] leading-[20px] w-full text-ink font-bold">
                {m.itemCount} CR · {total > 0 ? t("total", { md: fm.mandays(total).replace(" md", "") }) : t("noMandays")}
              </div>
              {m.tickets.length > 0 && <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">{m.tickets.join(" · ")}</div>}
              <div className={`text-[12px] font-normal ${f.tone}`}>{f.text}</div>
            </Link>
          );
        })}
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
