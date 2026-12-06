import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { BadgeCheckIcon, CircleXIcon, Clock3Icon, InfoIcon, type LucideIcon } from "lucide-react";
import type { getMou, listMous } from "@/server/services/mou";
import type { mouExtras } from "@/server/services/customer-extra";
import { useCustomerFmt } from "./format";

export type MouDetail = Awaited<ReturnType<typeof getMou>>;
export type MouExtras = Awaited<ReturnType<typeof mouExtras>>;
export type MouListRow = Awaited<ReturnType<typeof listMous>>[number];

type Pill = { label: string; pill: string; dot: string };
type Banner = { tone: "warning" | "info" | "success" | "danger" | "neutral"; icon: LucideIcon; title: string; body?: string };

/** Tanda tangan terakhir untuk revisi berjalan (approve / reject). */
export const currentSignature = (m: MouDetail) => m.signatures.find((s) => s.revision === m.revision) ?? null;

/**
 * Teks status MoU sisi customer dalam bahasa aktif (namespace `customer.mou`). Bisa dipakai di server & client component.
 *   const M = useMouText();  M.pill(status, canSign) · M.banner(mou, extras) · M.title(mou)
 */
export function useMouText() {
  const t = useTranslations("customer.mou");
  const f = useCustomerFmt();
  return useMemo(() => {
    /** Pill status MoU sisi customer (PRD §11.1 filter: Menunggu TTD / Disetujui / Revisi-Sengketa / Kedaluwarsa). */
    const pill = (status: MouDetail["status"], canSign: boolean): Pill => {
      switch (status) {
        case "waiting_sign":
          return canSign
            ? { label: t("pill.waitingYou"), pill: "bg-warning-tint text-warning-dark", dot: "bg-warning-dark" }
            : { label: t("pill.waiting"), pill: "bg-warning-tint text-warning-dark", dot: "bg-warning-dark" };
        case "signed":
          return { label: t("pill.signed"), pill: "bg-success-tint text-success-dark", dot: "bg-success-dark" };
        case "waiting_credit":
          return { label: t("pill.waitingCredit"), pill: "bg-line-2 text-ink-soft", dot: "bg-ink-soft" };
        case "rejected":
          return { label: t("pill.rejected"), pill: "bg-primary-tint text-danger-dark", dot: "bg-danger-dark" };
        case "dispute":
          return { label: t("pill.dispute"), pill: "bg-purple-tint text-[#5B21B6]", dot: "bg-purple" };
        case "expired":
          return { label: t("pill.expired"), pill: "bg-line-2 text-ink-soft", dot: "bg-ink-soft" };
        case "cancelled":
          return { label: t("pill.cancelled"), pill: "bg-line-2 text-ink-soft", dot: "bg-ink-soft" };
        default:
          return { label: t("pill.draft"), pill: "bg-line-2 text-ink-soft", dot: "bg-ink-soft" };
      }
    };

    /** Pesan utama di atas MoU: batas tanda tangan, siapa penandatangan, atau stempel persetujuan elektronik. */
    const banner = (m: MouDetail, x: MouExtras): Banner | null => {
      const sig = currentSignature(m);
      const date = m.signDueAt ? f.longDate(m.signDueAt) : null;
      const due = date ? (x.signRemainingDays != null ? t("banner.dueLeft", { date, days: x.signRemainingDays }) : t("banner.due", { date })) : null;
      const max = f.md(m.picMaxMandays);
      const rule = m.signerRole === "approver" ? t("banner.ruleApprover", { max }) : t("banner.rulePic", { max });
      const signer = sig ? `${sig.signerName}${sig.signerTitle ? ` (${sig.signerTitle})` : ""}` : "";
      switch (m.status) {
        case "waiting_sign": {
          if (m.can.sign)
            return { tone: "warning", icon: Clock3Icon, title: due ? t("banner.waitingYouDue", { due }) : t("banner.waitingYou"), body: `${rule} ${t("banner.autoClose")}` };
          const who = m.signerRole === "approver" ? t("banner.whoApprover") : t("banner.whoAny");
          return {
            tone: "info",
            icon: InfoIcon,
            title: due ? t("banner.waitingOtherDue", { who, due }) : t("banner.waitingOther", { who }),
            body: `${rule} ${t("banner.signers", { names: x.signers.length ? x.signers.join(", ") : t("banner.whoApprover") })}`,
          };
        }
        case "signed":
        case "waiting_credit":
          return {
            tone: "success",
            icon: BadgeCheckIcon,
            title: sig ? t("banner.signedBy", { name: signer, date: f.dateTime(sig.signedAt) }) : t("banner.signed"),
            body: m.status === "waiting_credit" ? t("banner.waitingCreditBody") : m.docHash ? t("banner.signedBodyHash", { hash: m.docHash.slice(0, 16) }) : t("banner.signedBody"),
          };
        case "rejected":
          return {
            tone: "danger",
            icon: CircleXIcon,
            title: sig ? t("banner.rejectedBy", { name: sig.signerName, date: f.dateTime(sig.signedAt) }) : t("banner.rejected"),
            body: sig?.reason ? t("banner.rejectedBodyReason", { reason: sig.reason }) : t("banner.rejectedBody"),
          };
        case "dispute":
          return { tone: "info", icon: InfoIcon, title: t("banner.dispute"), body: t("banner.disputeBody") };
        case "expired":
          return { tone: "neutral", icon: Clock3Icon, title: t("banner.expired"), body: t("banner.expiredBody") };
        case "cancelled":
          return { tone: "neutral", icon: CircleXIcon, title: t("banner.cancelled") };
        default:
          return null;
      }
    };

    /** "Perubahan … – N CR" - MoU tidak punya judul sendiri, jadi diringkas dari itemnya. */
    const title = (m: { items: { title: string; module: string }[] }): string => {
      if (m.items.length === 1) return m.items[0].title;
      const mods = [...new Set(m.items.map((i) => i.module))];
      return t("title", { count: m.items.length, modules: mods.join(", ") });
    };

    return { pill, banner, title };
  }, [t, f]);
}

export const BANNER_TONE: Record<Banner["tone"], { box: string; icon: string; title: string; body: string }> = {
  warning: { box: "bg-warning-tint outline-[#FDE68A]", icon: "text-warning-dark", title: "text-warning-dark", body: "text-[#A16207]" },
  info: { box: "bg-info-tint outline-[#BFDBFE]", icon: "text-info-dark", title: "text-info-dark", body: "text-[#1E40AF]" },
  success: { box: "bg-success-tint outline-[#BBF7D0]", icon: "text-success-dark", title: "text-success-dark", body: "text-[#166534]" },
  danger: { box: "bg-primary-tint outline-[#FECACA]", icon: "text-danger-dark", title: "text-danger-dark", body: "text-danger-dark" },
  neutral: { box: "bg-line-2 outline-line", icon: "text-ink-soft", title: "text-ink", body: "text-ink-2" },
};
