"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckIcon, PenLineIcon, ThumbsDownIcon } from "lucide-react";
import { signMouAction } from "@/app/actions/work";
import { ConfirmButton, ConfirmDialog } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Button, buttonClass } from "@/components/ui/button";
import { useCustomerFmt } from "./format";

/**
 * Tombol keputusan MoU (PRD §11.2): "Setujui & Tanda Tangani" (1 klik + 1 pop-up konfirmasi, tanpa OTP)
 * dan "Tidak Setuju" (wajib alasan ≥ 10 karakter). Keputusan berlaku untuk seluruh MoU.
 * Dipakai C-D05 (desktop) dan C-M08 (mobile).
 */
export function MouSignActions({ mouId, number, total, crCount, mobile = false }: { mouId: number; number: string; total: number; crCount: number; mobile?: boolean }) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("customer.mouSign");
  const f = useCustomerFmt();
  const approve = useAction(signMouAction, {
    success: (d) => (d.status === "waiting_credit" ? t("approvedCredit", { number }) : t("approved", { number })),
    description: (d) => (d.status === "waiting_credit" ? t("approvedCreditDesc") : t("approvedDesc", { count: crCount })),
  });
  const reject = useAction(signMouAction, { success: t("rejected"), description: t("rejectedDesc") });

  const approveDialog = (
    <ConfirmDialog
      open={open}
      onClose={() => setOpen(false)}
      spec={{
        icon: PenLineIcon,
        tone: "success",
        title: t("approveTitle", { number, total: f.md(total) }),
        description: t("approveDesc", { count: crCount }),
        confirm: t("approveConfirm"),
        confirmIcon: CheckIcon,
      }}
      onConfirm={() => approve.call(mouId, "approve")}
    />
  );
  const rejectSpec = {
    icon: ThumbsDownIcon,
    tone: "warning" as const,
    title: t("rejectTitle", { number }),
    description: t("rejectDesc"),
    reason: { label: t("reasonLabel"), placeholder: t("reasonPlaceholder") },
    confirm: t("rejectConfirm"),
    confirmIcon: ThumbsDownIcon,
  };
  const onReject = (reason: string) => reject.call(mouId, "reject", reason);
  const busy = approve.pending || reject.pending;

  if (mobile) {
    return (
      <>
        <Button disabled={busy} onClick={() => setOpen(true)} icon={PenLineIcon} className="w-full h-[48px] disabled:opacity-50">
          {t("approve")}
        </Button>
        <ConfirmButton disabled={busy} spec={rejectSpec} onConfirm={onReject} className={buttonClass("secondary", "md", "w-full h-[44px] disabled:opacity-50")}>
          {t("reject")}
        </ConfirmButton>
        {approveDialog}
      </>
    );
  }
  return (
    <>
      <ConfirmButton disabled={busy} spec={rejectSpec} onConfirm={onReject} className={buttonClass("secondary", "md", "h-[48px] disabled:opacity-50")}>
        <ThumbsDownIcon className="size-[16px] shrink-0" />
        {t("reject")}
      </ConfirmButton>
      <Button size="lg" disabled={busy} onClick={() => setOpen(true)} icon={PenLineIcon} className="px-[24px] text-[16px] disabled:opacity-50">
        {t("approve")}
      </Button>
      {approveDialog}
    </>
  );
}
