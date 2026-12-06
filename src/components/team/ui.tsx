import { TimerIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";

/** Potongan tampilan bersama layar Tim (tanpa state - aman di server & client). */

const AVATAR_TONES = ["bg-purple", "bg-[#0891B2]", "bg-[#D97706]", "bg-primary", "bg-[#2563EB]", "bg-[#0F766E]"];

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export function avatarTone(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
}

export function Avatar({ name, size = 24, className = "" }: { name: string; size?: number; className?: string }) {
  return (
    <span title={name} style={{ width: size, height: size }} className={`flex shrink-0 items-center justify-center rounded-full ring-2 ring-surface ${avatarTone(name)} ${className}`}>
      <span className="font-semibold text-white" style={{ fontSize: Math.max(9, Math.round(size * 0.38)) }}>
        {initials(name)}
      </span>
    </span>
  );
}

const CLASS_TONE = {
  QUESTION: "bg-[#CCFBF1] text-[#115E59]",
  DATA_MASTER: "bg-purple-tint text-[#5B21B6]",
  BUG: "bg-primary-tint text-danger-dark",
  CR: "bg-info-tint text-info-dark",
} as const;

export function ClassificationPill({ value }: { value: keyof typeof CLASS_TONE }) {
  const L = useLabels();
  return <span className={`flex w-fit shrink-0 items-center rounded-full px-[8px] py-[2px] text-[11px] font-semibold whitespace-nowrap ${CLASS_TONE[value]}`}>{L.classification(value)}</span>;
}

/** Label kartu tersimpan di database dalam Bahasa Indonesia (board service) → kunci katalog `team.cardLabel`. */
const CARD_LABEL_KEY: Record<string, string> = { Pertanyaan: "question", Dihentikan: "terminated", Tiket: "ticket", Internal: "internal" };

/** Teks tampilan label kartu sesuai bahasa aktif (label lain - Bug, CR, Data Master, nama modul - tampil apa adanya). */
export function useCardLabel() {
  const t = useTranslations("team.cardLabel");
  return (label: string) => (CARD_LABEL_KEY[label] ? t(CARD_LABEL_KEY[label]) : label);
}

/** Nama kolom board bawaan seed ("Siap UAT") ikut bahasa aktif; nama kolom buatan user tampil apa adanya. */
const COLUMN_KEY: Record<string, string> = { "Siap UAT": "uat" };
export function useColumnName() {
  const t = useTranslations("team.column");
  return (name: string | null | undefined) => (name && COLUMN_KEY[name] ? t(COLUMN_KEY[name]) : (name ?? ""));
}

/** Label kartu: Bug / CR / Internal / Dihentikan / modul. */
export function LabelPill({ label }: { label: string }) {
  const display = useCardLabel();
  const tone = label === "Bug" ? CLASS_TONE.BUG : label === "CR" ? CLASS_TONE.CR : label === "Pertanyaan" ? CLASS_TONE.QUESTION : label === "Data Master" ? CLASS_TONE.DATA_MASTER : label === "Dihentikan" ? "bg-primary-tint text-danger-dark" : "bg-line-2 text-ink-soft";
  return <span className={`flex w-fit shrink-0 items-center rounded-full px-[8px] py-[2px] text-[11px] font-semibold whitespace-nowrap ${tone}`}>{display(label)}</span>;
}

const RESPONSE = {
  PENDING: { pill: "bg-line-2 text-ink-soft", dot: "bg-ink-soft" },
  ON_TIME: { pill: "bg-success-tint text-success-dark", dot: "bg-success-dark" },
  LATE: { pill: "bg-[#FFEDD5] text-[#9A3412]", dot: "bg-[#9A3412]" },
} as const;

export function ResponseStatusPill({ value }: { value: keyof typeof RESPONSE }) {
  const t = useTranslations("team.response");
  const r = RESPONSE[value];
  return (
    <span className={`flex w-fit shrink-0 items-center gap-[6px] rounded-full px-[8px] py-[2px] ${r.pill}`}>
      <span className={`size-[6px] shrink-0 rounded-full ${r.dot}`} />
      <span className="whitespace-nowrap text-[11px] font-semibold">{t(value)}</span>
    </span>
  );
}

/** Badge SLA ringkas; label jenis timer dari `kind` (enums.slaKind). */
export type SlaLite = { kind?: string; state: "ok" | "warn" | "breached" | "paused"; remainingMinutes: number };

const SLA_TONE = {
  ok: "bg-success-tint text-success-dark",
  warn: "bg-warning-tint text-warning-dark",
  breached: "bg-primary-tint text-danger-dark",
  paused: "bg-line-2 text-ink-soft",
} as const;

/** "Dijeda" / "Lewat 2 jam" / "Sisa 3 jam 20 mnt" sesuai bahasa aktif. */
export function useSlaText() {
  const t = useTranslations("team.sla");
  const f = useFmt();
  return (s: Pick<SlaLite, "state" | "remainingMinutes">) =>
    s.state === "paused" ? t("paused") : s.state === "breached" ? t("overdue", { duration: f.minutes(Math.abs(s.remainingMinutes)) }) : t("remaining", { duration: f.minutes(s.remainingMinutes) });
}

export function SlaPill({ sla, icon = false, withLabel = false }: { sla: SlaLite; icon?: boolean; withLabel?: boolean }) {
  const L = useLabels();
  const slaText = useSlaText();
  const label = sla.kind ? L.slaKind(sla.kind) : undefined;
  return (
    <span title={label} className={`flex w-fit shrink-0 items-center gap-[4px] rounded-full px-[8px] py-[2px] ${SLA_TONE[sla.state]}`}>
      {icon ? <TimerIcon className="size-[12px] shrink-0" /> : <span className="size-[6px] shrink-0 rounded-full bg-current" />}
      <span className="whitespace-nowrap text-[11px] font-semibold">
        {withLabel && label ? `${label} · ` : ""}
        {slaText(sla)}
      </span>
    </span>
  );
}
