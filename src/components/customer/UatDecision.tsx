"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckCircle2Icon, CheckIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";
import { uatAcceptAction, uatRejectAction } from "@/app/actions/tickets";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { buttonClass } from "@/components/ui/button";

/** Tombol hasil UAT (PRD §7.4): Sesuai → Menunggu Rilis; Belum Sesuai (wajib catatan) → kembali ke developer. */
export function UatDecision({ ticketId, number, mobile = false, listHref }: { ticketId: number; number: string; mobile?: boolean; listHref?: string }) {
  const router = useRouter();
  const t = useTranslations("customer.uatDecision");
  const ok = useAction(uatAcceptAction, {
    success: t("okToast"),
    description: t("okToastDesc", { number }),
    onSuccess: () => listHref && router.push(listHref),
  });
  const no = useAction(uatRejectAction, { success: t("rejectToast"), description: t("rejectToastDesc") });
  const h = mobile ? "h-[48px]" : "h-[52px]";
  return (
    <div className="w-full h-fit shrink-0 flex gap-[12px] items-start flex-wrap">
      <ConfirmButton
        disabled={ok.pending || no.pending}
        className={buttonClass("secondary", "lg", `flex-1 ${h} px-[24px] text-[16px] disabled:opacity-50`)}
        spec={{
          icon: ThumbsDownIcon,
          tone: "warning",
          title: t("rejectTitle"),
          description: t("rejectDesc"),
          reason: { label: t("reasonLabel"), placeholder: t("reasonPlaceholder") },
          confirm: t("rejectConfirm"),
          confirmIcon: ThumbsDownIcon,
        }}
        onConfirm={(note) => no.call(ticketId, note)}
      >
        <ThumbsDownIcon className="size-[18px] shrink-0" />
        {t("reject")}
      </ConfirmButton>
      <ConfirmButton
        disabled={ok.pending || no.pending}
        className={buttonClass("success", "lg", `flex-1 ${h} px-[24px] text-[16px] disabled:opacity-50`)}
        spec={{ icon: CheckCircle2Icon, tone: "success", title: t("okTitle"), description: t("okDesc", { number }), confirm: t("okConfirm"), confirmIcon: CheckIcon }}
        onConfirm={() => ok.call(ticketId)}
      >
        <ThumbsUpIcon className="size-[18px] shrink-0" />
        {t("ok")}
      </ConfirmButton>
    </div>
  );
}
