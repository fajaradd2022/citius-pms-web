"use client";

import { useTranslations } from "next-intl";
import { CalendarClockIcon, CheckIcon, ChevronDownIcon, ClockIcon, FilePenLineIcon, LockIcon, XIcon } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { useFmt } from "@/i18n/format";
import { cn } from "@/lib/cn";
import { ScopeDecisionButtons, ScopeEditButton, type ScopeDecisionFlags } from "./ScopeDialogs";
import { SCOPE_ANCHOR, scopeChip, scopeContentOf, type ScopeChipKey, type ScopeVersionView, type ScopeView } from "./scope-utils";

/**
 * Kartu Ruang Lingkup di Diskusi tiket CR (PRD v1.7 §11.1–11.2) – satu kartu per versi (v1, v2, …).
 * Isi: Termasuk · Tidak termasuk · acuan baseline · catatan (+ catatan perubahan bila "diedit").
 * Status: Draft (hanya tim) → Diajukan → Disetujui → 🔒 Terkunci (sejak Under Development).
 * Versi aktif membawa anchor `#scope` (tujuan tombol "Setujui Ruang Lingkup" di kartu "Yang perlu Anda lakukan")
 * dan tombol keputusan customer / Edit tim. Versi lama dilipat.
 * Helper murni (anchor, versi aktif, chip) ada di `scope-utils.ts` agar bisa dipakai server component.
 */
const CHIP_TONE: Record<ScopeChipKey, BadgeTone> = { draft: "gray", submitted: "yellow", approved: "green", locked: "navy", superseded: "gray" };

/** Chip status versi (dipakai kartu & ringkasan detail). */
export function ScopeStatusChip({ chip, size = "sm" }: { chip: ScopeChipKey; size?: "sm" | "md" }) {
  const t = useTranslations("scope.card.status");
  return (
    <Badge tone={CHIP_TONE[chip]} size={size} className="gap-[4px]">
      {chip === "locked" && <LockIcon className="size-[10px]" />}
      {t(chip)}
    </Badge>
  );
}

function ItemList({ title, items, empty, tone }: { title: string; items: string[]; empty: string; tone: "in" | "out" }) {
  const Icon = tone === "in" ? CheckIcon : XIcon;
  return (
    <div className="flex w-full flex-col gap-[6px]">
      <div className="text-[12px] font-semibold text-ink-2">{title}</div>
      {items.length === 0 ? (
        <div className="text-[13px] text-ink-3">{empty}</div>
      ) : (
        <ul className="flex w-full flex-col gap-[4px]">
          {items.map((item, i) => (
            <li key={`${i}-${item}`} className="flex w-full items-start gap-[8px] text-[14px] leading-[20px] text-ink">
              <Icon className={cn("mt-[3px] size-[14px] shrink-0", tone === "in" ? "text-success-dark" : "text-ink-3")} />
              <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ScopeCard({
  ticketId,
  status,
  scope,
  version: v,
  audience,
  customerCan = { approve: false, revise: false, cancelApproval: false },
  teamCanEdit = false,
  anchor = false,
  compact = false,
}: {
  ticketId: number;
  /** Status tiket saat ini (peringatan "wajib disetujui ulang" di dialog Edit). */
  status: string;
  scope: ScopeView;
  version: ScopeVersionView;
  audience: "customer" | "team";
  /** Flag `detail.actions.approveScope / requestScopeRevision / cancelScopeApproval`. */
  customerCan?: ScopeDecisionFlags;
  /** Flag `detail.team.actions.editScope`. */
  teamCanEdit?: boolean;
  /** Pasang id `#scope` (versi aktif). */
  anchor?: boolean;
  compact?: boolean;
}) {
  const t = useTranslations("scope.card");
  const f = useFmt();
  const chip = scopeChip(scope, v);
  const active = v.status !== "superseded";
  const locked = chip === "locked";
  const waiting = active && v.status === "submitted";
  const showDecide = active && audience === "customer" && !locked && (customerCan.approve || customerCan.revise || customerCan.cancelApproval);
  const showEdit = active && audience === "team" && teamCanEdit && v.status !== "draft";

  const header = (
    <div className="flex w-full flex-wrap items-center gap-[8px]">
      <div className="flex size-[28px] shrink-0 items-center justify-center rounded-[8px] bg-info-tint">
        <FilePenLineIcon className="size-[15px] text-info-dark" />
      </div>
      <span className="text-[14px] font-bold text-ink">{t("title", { version: v.version })}</span>
      <ScopeStatusChip chip={chip} />
      {v.editNote && (
        <Badge tone="blue" size="sm">
          {t("edited")}
        </Badge>
      )}
    </div>
  );

  const body = (
    <div className="flex w-full flex-col gap-[12px]">
      <ItemList title={t("inScope")} items={v.inScope} empty={t("none")} tone="in" />
      <ItemList title={t("outOfScope")} items={v.outOfScope} empty={t("none")} tone="out" />
      {(v.baselineRef || v.note) && (
        <div className="flex w-full flex-col gap-[4px] text-[13px] leading-[19px]">
          {v.baselineRef && (
            <div className="text-ink">
              <span className="text-ink-2">{t("baseline")}: </span>
              {v.baselineRef}
            </div>
          )}
          {v.note && (
            <div className="whitespace-pre-wrap break-words text-ink">
              <span className="text-ink-2">{t("note")}: </span>
              {v.note}
            </div>
          )}
        </div>
      )}
      {v.editNote && (
        <div className="w-full whitespace-pre-wrap break-words rounded-[10px] bg-warning-tint/60 px-[12px] py-[8px] text-[13px] leading-[19px] text-ink">
          <span className="font-semibold text-warning-dark">{t("editNote")}: </span>
          {v.editNote}
        </div>
      )}
      {active && scope.mandays != null && (
        <div className="flex w-full items-start gap-[8px] rounded-[10px] bg-[#EEF2FF] px-[12px] py-[8px] text-[13px] leading-[19px] text-navy">
          <CalendarClockIcon className="mt-[2px] size-[14px] shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="font-semibold">{t("mandays")}: </span>
            {f.mandays(scope.mandays)}
            {scope.scheduleStart && scope.scheduleEnd ? ` · ${f.longDate(scope.scheduleStart)} – ${f.longDate(scope.scheduleEnd)}` : ""}
            {scope.mandaysSetBy ? <span className="text-[#4338CA]"> · {t("mandaysBy", { name: scope.mandaysSetBy })}</span> : null}
          </span>
        </div>
      )}
      <div className="flex w-full flex-wrap gap-x-[12px] gap-y-[2px] text-[12px] text-ink-3">
        <span>{v.submittedAt ? t("submittedBy", { name: v.createdBy, date: f.dateTime(v.submittedAt) }) : t("draftBy", { name: v.createdBy, date: f.dateTime(v.createdAt) })}</span>
        {v.approvedAt && <span>{t("approvedAt", { date: f.dateTime(v.approvedAt) })}</span>}
      </div>
      {active && locked && (
        <div className="flex w-full items-start gap-[8px] rounded-[10px] bg-canvas px-[12px] py-[8px] text-[12px] leading-[18px] text-ink-2">
          <LockIcon className="mt-[2px] size-[13px] shrink-0" />
          <span>{audience === "customer" ? t("lockedCustomer") : t("lockedTeam")}</span>
        </div>
      )}
      {active && v.status === "draft" && (
        <div className="flex w-full items-start gap-[8px] rounded-[10px] bg-canvas px-[12px] py-[8px] text-[12px] leading-[18px] text-ink-2">
          <ClockIcon className="mt-[2px] size-[13px] shrink-0" />
          <span>{t("draftHint")}</span>
        </div>
      )}
      {waiting && !customerCan.approve && (
        <div className="flex w-full items-start gap-[8px] rounded-[10px] bg-warning-tint/60 px-[12px] py-[8px] text-[12px] leading-[18px] text-warning-dark">
          <ClockIcon className="mt-[2px] size-[13px] shrink-0" />
          <span>{t("waiting")}</span>
        </div>
      )}
      {showDecide && <ScopeDecisionButtons ticketId={ticketId} version={v.version} can={customerCan} mobile={compact} />}
      {showEdit && (
        <div className="flex w-full">
          <ScopeEditButton ticketId={ticketId} status={status} initial={scopeContentOf(v)} className={buttonClass("secondary", "sm", compact ? "w-full" : "")} />
        </div>
      )}
    </div>
  );

  const frame = cn(
    "w-full max-w-full scroll-mt-[110px] rounded-[12px] bg-surface outline outline-offset-[-0.5px]",
    !active ? "outline-line" : waiting && audience === "customer" && customerCan.approve ? "outline-[#FDE68A] shadow-[0_0_0_3px_#FEF3C7]" : v.status === "draft" ? "outline-dashed outline-line-strong" : "outline-line",
  );

  if (!active) {
    // Versi lama: dilipat agar Diskusi tetap ringkas.
    return (
      <details className={cn(frame, "group p-[14px]")}>
        <summary className="flex w-full cursor-pointer list-none items-center gap-[8px] [&::-webkit-details-marker]:hidden">
          <div className="min-w-0 flex-1">{header}</div>
          <ChevronDownIcon className="size-[16px] shrink-0 text-ink-3 transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-[12px] opacity-80">{body}</div>
      </details>
    );
  }

  return (
    <section id={anchor ? SCOPE_ANCHOR : undefined} aria-label={t("title", { version: v.version })} className={cn(frame, "flex flex-col gap-[12px] p-[14px]")}>
      {header}
      {body}
    </section>
  );
}
