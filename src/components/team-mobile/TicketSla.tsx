import { CircleAlertIcon, CircleCheckIcon, ClockIcon, TimerIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import type { SlaProgress } from "@/server/services/team-mobile-extra";

/** Pilih timer utama: timer tim yang berjalan (respon → klasifikasi → perbaikan → ruang lingkup), lalu timer lain. */
export function primarySla(list: SlaProgress[]): SlaProgress | null {
  const order = ["response", "classify", "fix", "scope_draft", "uat", "confirm"];
  return [...list].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))[0] ?? null;
}

/** Teks sisa SLA dalam bahasa aktif: `remaining(s)` → "2 jam tersisa" / "2 h left"; `summary(s)` → "SLA respon awal 2 jam tersisa". */
export function useSlaText() {
  const t = useTranslations("teamMobile.sla");
  const f = useFmt();
  const L = useLabels();
  const remaining = (s: SlaProgress) => (s.state === "paused" ? t("pausedLong") : s.state === "breached" ? t("overdue", { d: f.minutes(-s.remainingMinutes) }) : t("remaining", { d: f.minutes(s.remainingMinutes) }));
  return { remaining, summary: (s: SlaProgress) => t("summary", { kind: L.slaKind(s.kind).toLowerCase(), remaining: remaining(s) }) };
}

/** Kartu gelap SLA (T-M17): sisa waktu, bilah progres, Status Respon. */
export function SlaCard({ sla, responseStatus, responseMinutes }: { sla: SlaProgress | null; responseStatus: string; responseMinutes: number | null }) {
  const t = useTranslations("teamMobile.sla");
  const f = useFmt();
  const L = useLabels();
  const text = useSlaText();
  if (!sla && responseStatus === "PENDING") return null;
  const bar = !sla ? "" : sla.state === "breached" ? "bg-primary" : sla.state === "warn" ? "bg-warning" : sla.state === "paused" ? "bg-line-strong" : "bg-[#4ADE80]";
  const resp =
    responseStatus === "ON_TIME"
      ? { c: "bg-success/15 text-[#4ADE80]", Icon: CircleCheckIcon, t: responseMinutes != null ? t("respondedIn", { d: f.minutes(responseMinutes) }) : t("respondedOnTime") }
      : responseStatus === "LATE"
        ? { c: "bg-primary/20 text-[#FCA5A5]", Icon: CircleAlertIcon, t: responseMinutes != null ? t("respondedLateIn", { d: f.minutes(responseMinutes) }) : t("respondedLate") }
        : { c: "bg-warning/20 text-warning", Icon: ClockIcon, t: t("notResponded") };
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-ink rounded-[14px]">
      <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="w-fit max-w-full h-fit shrink-0 flex gap-[5px] items-center">
            <TimerIcon className="size-[13px] shrink-0 text-warning" />
            <div className="text-[11px] text-line-strong font-medium truncate">{sla ? t("target", { kind: L.slaKind(sla.kind).toLowerCase(), target: f.minutes(sla.targetMinutes) }) : t("none")}</div>
          </div>
          <div className="text-[20px] text-white font-extrabold tracking-[-0.3px] whitespace-nowrap">{sla ? text.remaining(sla) : "—"}</div>
        </div>
        <div className={`w-fit shrink-0 h-fit flex gap-[4px] py-[4px] px-[9px] items-center rounded-full ${resp.c}`}>
          <resp.Icon className="size-[12px] shrink-0" />
          <div className="text-[11px] font-semibold whitespace-nowrap">{resp.t}</div>
        </div>
      </div>
      {sla && (
        <div className="w-full h-[5px] shrink-0 bg-ink-soft rounded-full relative overflow-hidden">
          <div className={`h-[5px] absolute left-0 top-0 rounded-full z-0 ${bar}`} style={{ width: `${sla.pct}%` }} />
        </div>
      )}
    </div>
  );
}
