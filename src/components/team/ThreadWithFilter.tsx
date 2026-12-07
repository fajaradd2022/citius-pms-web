"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { TicketThread } from "@/components/tickets/TicketThread";
import { ReplyBox } from "@/components/tickets/ReplyBox";
import type { TicketDetail } from "@/server/services/ticket-query";
import { Card } from "@/components/ui/card";

/** Diskusi tiket tampilan tim: filter Semua / Customer / Internal + kotak balas dengan saklar Internal. */
type Filter = "all" | "customer" | "internal";

export function ThreadWithFilter({ detail, canReply }: { detail: TicketDetail; canReply: boolean }) {
  const t = useTranslations("team.thread");
  const [filter, setFilter] = useState<Filter>("all");
  const shown: TicketDetail =
    filter === "all"
      ? detail
      : {
          ...detail,
          messages: detail.messages.filter((m) => (filter === "internal" ? m.isInternal : !m.isInternal)),
          timeline: filter === "internal" ? [] : detail.timeline,
        };
  const chip = (f: Filter, label: string) => (
    <button
      type="button"
      aria-pressed={filter === f}
      onClick={() => setFilter(f)}
      className="w-fit shrink-0 h-fit flex gap-[6px] py-[5px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group"
    >
      <span className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">{label}</span>
    </button>
  );
  return (
    <Card className="h-fit shrink-0 gap-[16px]">
      <div className="w-full h-fit shrink-0 flex gap-[12px] items-center flex-wrap">
        <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{t("title")}</h2>
        <div className="flex-1 h-[1px] flex items-start" />
        {chip("all", t("all"))}
        {chip("customer", t("customer"))}
        {chip("internal", t("internal"))}
      </div>
      <TicketThread detail={shown} audience="team" showDraft={filter === "all"} />
      {canReply && <ReplyBox ticketId={detail.id} team />}
    </Card>
  );
}
