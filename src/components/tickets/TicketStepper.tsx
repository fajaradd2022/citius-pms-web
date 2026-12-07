import { CheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { TicketStatus } from "@/lib/ticket-status";

/**
 * Stepper status sisi customer (PRD §7.6): Diterima → Ditinjau → (Ruang Lingkup) → Under Development → Cek (UAT)
 * → Menunggu Rilis → Selesai. Langkah Ruang Lingkup hanya untuk CR (penyusunan, persetujuan, sengketa, menunggu kredit).
 * Status akhir lain (Dibatalkan/Dihentikan) ditandai.
 */
type Step = { key: string; label: string };

const ORDER: Record<string, number> = {
  NEW: 0,
  TRIAGE: 1,
  NEED_INFO: 1,
  ANALYSIS: 1,
  SCOPE_DRAFTING: 2,
  SCOPE_WAITING_APPROVAL: 2,
  SCOPE_APPROVED: 2,
  DISPUTE: 2,
  WAITING_CREDIT: 2,
  IN_DEVELOPMENT: 3,
  UAT: 4,
  READY_RELEASE: 5,
  CLOSED: 6,
};

export function stepsFor(isCR: boolean): Step[] {
  const s: Step[] = [
    { key: "new", label: "Diterima" },
    { key: "review", label: "Ditinjau" },
    ...(isCR ? [{ key: "scope", label: "Ruang Lingkup" }] : []),
    { key: "dev", label: "Under Development" },
    { key: "uat", label: "Cek (UAT)" },
    { key: "release", label: "Menunggu Rilis" },
    { key: "done", label: "Selesai" },
  ];
  return s;
}

/** Indeks langkah aktif; Pertanyaan/Data Master yang selesai langsung loncat ke "Selesai". */
export function currentStep(status: TicketStatus, isCR: boolean, steps: Step[]) {
  if (status === "CLOSED") return steps.length - 1;
  if (status === "CANCELLED" || status === "TERMINATED") return -1;
  let i = ORDER[status] ?? 0;
  if (!isCR && i >= 2) i -= 1; // tanpa langkah Ruang Lingkup
  return Math.min(i, steps.length - 1);
}

export function TicketStepper({ status, isCR, compact = false }: { status: TicketStatus; isCR: boolean; compact?: boolean }) {
  const t = useTranslations("tickets.stepper");
  const steps = stepsFor(isCR);
  const current = currentStep(status, isCR, steps);
  const stopped = status === "CANCELLED" || status === "TERMINATED";
  return (
    <div className="w-full">
      <ol className="flex w-full items-start">
        {steps.map((s, i) => {
          const done = current >= 0 && (i < current || (i === current && status === "CLOSED"));
          const active = i === current && status !== "CLOSED";
          return (
            <li key={s.key} className="flex flex-1 flex-col items-center gap-[8px]" aria-current={active ? "step" : undefined}>
              <div className="flex w-full items-center">
                <div className={`h-[2px] flex-1 ${i === 0 ? "bg-transparent" : done || active ? "bg-primary" : "bg-line"}`} />
                <div
                  className={`flex shrink-0 items-center justify-center rounded-full outline-[2px] outline-offset-[-1px] ${compact ? "size-[22px]" : "size-[28px]"} ${
                    done ? "bg-primary outline-primary" : active ? "bg-surface outline-primary" : "bg-surface outline-line"
                  }`}
                >
                  {done ? <CheckIcon className={`${compact ? "size-[12px]" : "size-[14px]"} text-white`} /> : active ? <div className={`${compact ? "size-[8px]" : "size-[10px]"} rounded-full bg-primary`} /> : null}
                </div>
                <div className={`h-[2px] flex-1 ${i === steps.length - 1 ? "bg-transparent" : done ? "bg-primary" : "bg-line"}`} />
              </div>
              <div className={`w-full px-[2px] text-center ${compact ? "text-[10px] leading-[13px]" : "text-[12px]"} ${active ? "font-bold text-primary" : done ? "font-medium text-ink" : "font-medium text-ink-3"}`}>{t(s.key)}</div>
            </li>
          );
        })}
      </ol>
      {stopped && (
        <p className="mt-[12px] text-center text-[12px] font-semibold text-ink-2">
          {status === "CANCELLED" ? t("cancelled") : t("terminated")}
        </p>
      )}
    </div>
  );
}
