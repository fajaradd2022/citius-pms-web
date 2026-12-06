import { ArrowLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CREDIT_KIND_LABEL } from "@/lib/labels";
import type { listLedger } from "@/server/services/credit";

/**
 * T-M10 · Kredit Mandays
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node B64CX), 390x844 px.
 * Data: `listLedger` (PRD §11.4) - Total · Terpakai · Tersedia; ALOKASI/LEPAS ALOKASI hanya catatan.
 */
export type Ledger = Awaited<ReturnType<typeof listLedger>>;

const KIND_TONE: Record<keyof typeof CREDIT_KIND_LABEL, { bg: string; text: string }> = {
  topup: { bg: "bg-success-tint", text: "text-success-dark" },
  carry_over: { bg: "bg-success-tint", text: "text-success-dark" },
  consume: { bg: "bg-primary-tint", text: "text-danger-dark" },
  expire: { bg: "bg-primary-tint", text: "text-danger-dark" },
  allocate: { bg: "bg-warning-tint", text: "text-warning-dark" },
  unallocate: { bg: "bg-info-tint", text: "text-info-dark" },
};


export default function TM10KreditMandays({ ledger }: { ledger: Ledger }) {
  const t = useTranslations("TM10");
  const tc = useTranslations("common");
  const f = useFmt();
  const L = useLabels();
  const sys = useSystemText();
  /** Angka mandays: bulat apa adanya, pecahan 1 desimal (koma untuk Bahasa Indonesia). */
  const n = (v: string | number) => {
    const x = Number(v);
    return Number.isInteger(x) ? String(x) : f.locale === "id" ? x.toFixed(1).replace(".", ",") : x.toFixed(1);
  };
  const { balance: b, rows, rules } = ledger;
  const pct = b.total > 0 ? Math.min(100, Math.max(0, (b.used / b.total) * 100)) : 0;
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton aria-label={tc("back")} fallback="/t-m14" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
          <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">
            {f.longDate(b.period.start)} – {f.longDate(b.period.end)} · {rules.period === "monthly" ? t("monthly") : t("yearly")}
          </div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Credit Hero */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[16px] items-start bg-navy rounded-[14px]">
          <div className="text-[12px] text-[#BFDBFE] font-normal whitespace-nowrap">{t("available")}</div>
          <div className="w-fit h-fit shrink-0 flex gap-[6px] items-end">
            <div className="text-[36px] text-white font-bold whitespace-nowrap">{n(b.available)}</div>
            <div className="text-[14px] text-[#BFDBFE] font-normal whitespace-nowrap pb-[8px]">/ {n(b.total)} md</div>
          </div>
          <div className="w-full h-[6px] shrink-0 flex items-start bg-surface/20 rounded-full overflow-hidden" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={t("usedLabel")}>
            <div className="shrink-0 h-[6px] bg-primary-soft rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <div className="text-[12px] text-info-tint font-normal">
            {t("used", { used: n(b.used), total: n(b.total) })}
          </div>
          {b.allocated > 0 && (
            <div className="text-[12px] text-[#BFDBFE] font-normal">
              {t("allocated", { allocated: n(b.allocated), free: n(b.free) })}
            </div>
          )}
        </div>
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">{t("history")}</div>
        {rows.length === 0 ? (
          <div className="w-full rounded-[12px] bg-surface px-[14px] py-[20px] text-center text-[13px] text-ink-2 outline outline-line outline-offset-[-0.5px]">{t("empty")}</div>
        ) : (
          <Card as="div" padded={false} className="h-fit shrink-0">
            {rows.map((r) => {
              const tone = KIND_TONE[r.kind];
              const amt = Number(r.mandays);
              const noteOnly = r.kind === "allocate" || r.kind === "unallocate";
              const text = [sys(r.reference), sys(r.note)].filter(Boolean).join(" · ") || L.creditKind(r.kind);
              return (
                <div key={r.id} className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center border-b border-line-2 -mb-[0.5px] last:border-b-0">
                  <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
                    <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                      <Badge size="sm" className={`${tone.bg} ${tone.text}`}>
                        {L.creditKind(r.kind)}
                      </Badge>
                      <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{f.date(r.createdAt).slice(0, 5)}</div>
                      {r.by && <div className="text-[11px] text-ink-3 font-normal truncate">· {r.by}</div>}
                    </div>
                    <div className="text-[13px] text-ink font-normal w-full truncate">
                      {text}
                      {noteOnly ? ` · ${n(Math.abs(amt))} md` : ""}
                    </div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-end">
                    <div className={`text-[14px] font-bold whitespace-nowrap ${noteOnly || amt === 0 ? "text-ink-3" : amt > 0 ? "text-success-dark" : "text-danger-dark"}`}>
                      {noteOnly || amt === 0 ? "—" : amt > 0 ? `+${n(amt)}` : `−${n(Math.abs(amt))}`}
                    </div>
                    <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{n(r.availableAfter)} md</div>
                  </div>
                </div>
              );
            })}
          </Card>
        )}
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
