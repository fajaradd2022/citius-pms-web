import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { useLabels } from "@/i18n/labels";
import type { MOU_STATUS_LABEL } from "@/lib/labels";

/** Badge status MoU (tim mobile) - warna sesuai mockup T-M09 / T-M15. */
export type MouStatusKey = keyof typeof MOU_STATUS_LABEL;

const TONE: Record<MouStatusKey, { bg: string; dot: string; text: string }> = {
  draft: { bg: "bg-line-2", dot: "bg-ink-soft", text: "text-ink-soft" },
  waiting_sign: { bg: "bg-warning-tint", dot: "bg-warning-dark", text: "text-warning-dark" },
  signed: { bg: "bg-success-tint", dot: "bg-success-dark", text: "text-success-dark" },
  waiting_credit: { bg: "bg-info-tint", dot: "bg-info-dark", text: "text-info-dark" },
  rejected: { bg: "bg-purple-tint", dot: "bg-[#5B21B6]", text: "text-[#5B21B6]" },
  dispute: { bg: "bg-primary-tint", dot: "bg-danger-dark", text: "text-danger-dark" },
  expired: { bg: "bg-line-2", dot: "bg-ink-3", text: "text-ink-3" },
  cancelled: { bg: "bg-line-2", dot: "bg-ink-3", text: "text-ink-3" },
};

export function MouStatusBadge({ status, revision = 0 }: { status: MouStatusKey; revision?: number }) {
  const L = useLabels();
  const tr = useTranslations("teamMobile.mou");
  const t = TONE[status] ?? TONE.draft;
  const label = status === "rejected" && revision > 0 ? tr("revisionN", { n: revision }) : L.mouStatus(status);
  return (
    <Badge size="sm" className={`flex ${t.bg} ${t.text}`}>
      <span className={`size-[6px] shrink-0 rounded-full ${t.dot}`} />
      {label}
    </Badge>
  );
}
