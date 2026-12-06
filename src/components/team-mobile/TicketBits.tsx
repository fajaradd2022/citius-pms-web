import { FlameIcon, PauseIcon, TimerIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/labels";
import { Badge } from "@/components/ui/badge";
import { useTeamText } from "@/components/team-mobile/useTeamText";

/**
 * Potongan tampilan kecil (chip, warna) yang dipakai layar mobile tim: Inbox (T-M02), Board (T-M03/T-M04),
 * Detail Kartu (T-M05), Detail Tiket (T-M06/T-M17). Hook bahasa saja (tanpa state) - aman di server & client component.
 */

const CHIP = "w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full";

const TONE = {
  bug: "bg-primary-tint text-danger-dark",
  cr: "bg-info-tint text-info-dark",
  question: "bg-[#CCFBF1] text-[#115E59]",
  master: "bg-purple-tint text-[#5B21B6]",
  internal: "bg-[#E0E7FF] text-navy",
  stopped: "bg-ink-soft text-white",
  other: "bg-line-2 text-ink-soft",
};

/** Warna chip label kartu (teks bebas dari data board, mengikuti mockup). */
export function labelTone(label: string): string {
  switch (label) {
    case "Bug":
      return TONE.bug;
    case "CR":
      return TONE.cr;
    case "Pertanyaan":
    case "Question":
      return TONE.question;
    case "Data Master":
    case "Master Data":
      return TONE.master;
    case "Internal":
      return TONE.internal;
    case "Dihentikan":
    case "Terminated":
      return TONE.stopped;
    default:
      return TONE.other;
  }
}

const CLASS_TONE: Record<string, string> = { BUG: TONE.bug, CR: TONE.cr, QUESTION: TONE.question, DATA_MASTER: TONE.master };

export function Chip({ label, tone, size = "sm" }: { label: string; tone?: string; size?: "sm" | "md" }) {
  return (
    <Badge size={size} className={tone ?? labelTone(label)}>
      {label}
    </Badge>
  );
}

/** Label kartu dari board: label sistem (klasifikasi, "Tiket", "Dihentikan") diterjemahkan, sisanya (modul / bebas) apa adanya. */
export function CardLabelChip({ label }: { label: string }) {
  const t = useTranslations("teamMobile.cardLabel");
  const text: Record<string, string> = { Pertanyaan: t("question"), "Data Master": t("dataMaster"), Tiket: t("ticket"), Dihentikan: t("terminated") };
  return <Chip label={text[label] ?? label} tone={labelTone(label)} />;
}

export function ClassChip({ classification, size }: { classification: "BUG" | "CR" | "QUESTION" | "DATA_MASTER" | null; size?: "sm" | "md" }) {
  const L = useLabels();
  if (!classification) return null;
  return <Chip label={L.classification(classification)} tone={CLASS_TONE[classification]} size={size} />;
}

/** Prioritas Kritis / Tinggi (Normal tidak ditandai, seperti mockup). */
export function PriorityChip({ priority, showNormal = false }: { priority: "CRITICAL" | "HIGH" | "NORMAL" | null | undefined; showNormal?: boolean }) {
  const L = useLabels();
  if (priority === "CRITICAL")
    return (
      <Badge tone="red" size="sm" className="text-danger-dark">
        <FlameIcon className="size-[12px] shrink-0" />
        {L.priority("CRITICAL")}
      </Badge>
    );
  if (priority === "HIGH")
    return (
      <Badge size="sm" className="bg-[#FFEDD5] text-[#9A3412]">
        <FlameIcon className="size-[12px] shrink-0" />
        {L.priority("HIGH")}
      </Badge>
    );
  if (showNormal && priority === "NORMAL")
    return (
      <Badge tone="gray" size="sm">
        {L.priority("NORMAL")}
      </Badge>
    );
  return null;
}

/** Garis kiri kartu board menurut prioritas. */
export const PRIORITY_BORDER: Record<string, string> = {
  CRITICAL: "border-primary",
  HIGH: "border-[#F97316]",
  NORMAL: "border-line-strong",
};

type Sla = { state: "ok" | "warn" | "breached" | "paused"; remainingMinutes: number; kind?: string } | null | undefined;

/** Badge SLA: hijau / kuning (≤ 20% sisa) / merah (lewat) / abu (dijeda) - PRD §9.3. */
export function SlaChip({ sla }: { sla: Sla }) {
  const t = useTranslations("teamMobile.sla");
  const L = useLabels();
  const tt = useTeamText();
  if (!sla) return null;
  const tone =
    sla.state === "breached" ? "bg-primary-tint text-danger-dark" : sla.state === "warn" ? "bg-warning-tint text-warning-dark" : sla.state === "paused" ? "bg-line-2 text-ink-2" : "bg-success-tint text-success-dark";
  const Icon = sla.state === "paused" ? PauseIcon : TimerIcon;
  return (
    <div className={`${CHIP} ${tone}`} title={sla.kind ? t("title", { kind: L.slaKind(sla.kind) }) : undefined}>
      <Icon className="size-[12px] shrink-0" />
      <div className="text-[11px] font-semibold whitespace-nowrap">{sla.state === "paused" ? t("paused") : tt.remaining(sla.remainingMinutes)}</div>
    </div>
  );
}

/** Warna titik kolom board: To Do abu, Siap UAT oranye, Done hijau, kolom lain bergantian. */
const COLUMN_DOTS = ["bg-[#2563EB]", "bg-purple", "bg-teal", "bg-navy", "bg-[#DB2777]"];
export function columnDot(col: { systemKey: string | null }, index: number): string {
  if (col.systemKey === "todo") return "bg-ink-3";
  if (col.systemKey === "uat") return "bg-[#D97706]";
  if (col.systemKey === "done") return "bg-success";
  return COLUMN_DOTS[(index - 1 + COLUMN_DOTS.length) % COLUMN_DOTS.length];
}

/** Warna avatar konsisten per nama. */
const AVATARS = ["bg-purple", "bg-[#0891B2]", "bg-[#D97706]", "bg-[#2563EB]", "bg-[#0F766E]", "bg-[#DB2777]", "bg-navy"];
export function avatarTone(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATARS[h % AVATARS.length];
}

/** Hari ini (WIB) `YYYY-MM-DD`. */
export const todayIso = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);

/** Tenggat kartu `YYYY-MM-DD` → tanggal (untuk `useTeamText().shortDay`) + status (lewat / hari ini). */
export function dueInfo(due: string | null | undefined) {
  if (!due) return null;
  const today = todayIso();
  return { date: `${due}T12:00:00+07:00`, overdue: due < today, today: due === today };
}

/** Link WhatsApp ke pelapor (PRD §7.6 "Tanya via WA"); `text` = `useTeamText().waText(...)`. */
export function waHref(wa: string | null | undefined, text: string): string | null {
  if (!wa) return null;
  const digits = wa.replace(/\D/g, "").replace(/^0/, "62");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Layar detail tiket mobile yang tepat: triage untuk tiket yang masih ditinjau, selain itu diskusi & progres. */
export function teamTicketHref(number: string, status: string): string {
  const screen = status === "NEW" || status === "TRIAGE" || status === "ANALYSIS" ? "/t-m06" : "/t-m17";
  return `${screen}?no=${encodeURIComponent(number)}`;
}
