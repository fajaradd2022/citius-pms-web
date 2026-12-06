"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FilePenLineIcon, InfoIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { createMouAction } from "@/app/actions/work";
import { useAction } from "@/components/app/use-action";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TicketPickList, toggle } from "./MouEditor";

/** "Buat MoU": pilih 1+ tiket CR berstatus Penyusunan MoU dari organisasi yang sama (PRD §11.1). */
export function MouCreatePicker({
  tickets,
  preselect = [],
}: {
  tickets: { id: number; number: string; title: string; module: string; orgId: number; orgName: string }[];
  preselect?: number[];
}) {
  const router = useRouter();
  const t = useTranslations("docs.mouCreate");
  const [picked, setPicked] = useState<Set<number>>(new Set(preselect.filter((id) => tickets.some((t) => t.id === id))));
  const orgOf = (id: number) => tickets.find((t) => t.id === id)?.orgId;
  const pickedOrg = picked.size ? orgOf([...picked][0]) : undefined;
  const create = useAction(createMouAction, {
    success: (d) => t("success", { number: d.number }),
    description: t("successDesc"),
    onSuccess: (d) => router.push(`/t-d07?no=${encodeURIComponent(d.number)}`),
    refresh: false,
  });
  const multiOrg = new Set(tickets.map((t) => t.orgId)).size > 1;
  return (
    <div className="flex w-full max-w-[860px] flex-col gap-[16px]">
      <div className="flex w-full items-center gap-[10px] rounded-[10px] bg-info-tint px-[16px] py-[12px]">
        <InfoIcon className="size-[18px] shrink-0 text-info-dark" />
        <p className="text-[13px] font-medium text-info-dark">
          {t("info")}
        </p>
      </div>
      <Card>
        <div className="flex w-full items-center gap-[12px]">
          <h2 className="text-[16px] font-bold text-ink">{t("ready", { count: tickets.length })}</h2>
          <div className="flex-1" />
          <span className="text-[12px] text-ink-2">{t("picked", { count: picked.size })}</span>
        </div>
        <TicketPickList
          tickets={tickets.map((t) => ({ ...t, note: multiOrg ? t.orgName : undefined }))}
          picked={picked}
          onToggle={(id) => setPicked((s) => toggle(s, id))}
          disabled={(id) => pickedOrg !== undefined && orgOf(id) !== pickedOrg}
          empty={t("empty")}
        />
        <div className="flex w-full items-center justify-end gap-[10px]">
          <Button icon={FilePenLineIcon} disabled={!picked.size || create.pending} onClick={() => create.call([...picked])}>
            {picked.size ? t("submitN", { count: picked.size }) : t("submit")}
          </Button>
        </div>
      </Card>
    </div>
  );
}
