"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { TicketThread } from "@/components/tickets/TicketThread";
import type { TicketDetail } from "@/server/services/ticket-query";

/** Thread diskusi tim + filter Semua / Customer / Internal (T-M17). */
export function ThreadWithFilter({ detail }: { detail: TicketDetail }) {
  const t = useTranslations("teamMobile.thread");
  const [filter, setFilter] = useState<"all" | "customer" | "internal">("all");
  const shown: TicketDetail =
    filter === "all"
      ? detail
      : {
          ...detail,
          messages: detail.messages.filter((m) => (filter === "internal" ? m.isInternal : !m.isInternal)),
          timeline: filter === "internal" ? [] : detail.timeline,
        };
  const pill = (key: typeof filter, label: string) => (
    <button
      key={key}
      type="button"
      aria-pressed={filter === key}
      onClick={() => setFilter(key)}
      className={`w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-center rounded-full text-left ${filter === key ? "bg-surface outline outline-primary outline-offset-[-0.5px]" : ""}`}
    >
      <div className={`text-[11px] whitespace-nowrap ${filter === key ? "text-primary font-bold" : "text-ink-2 font-medium"}`}>{label}</div>
    </button>
  );
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] items-start">
      <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
        <div className="text-[15px] flex-1 text-ink font-bold">{t("title")}</div>
        <div className="w-fit shrink-0 h-fit flex gap-[2px] p-[3px] items-start bg-line-2 rounded-full">
          {pill("all", t("all"))}
          {pill("customer", t("customer"))}
          {pill("internal", t("internal"))}
        </div>
      </div>
      <TicketThread detail={shown} audience="team" compact showDraft={filter === "all"} />
      {shown.messages.length === 0 && filter !== "all" && <div className="w-full text-center text-[12px] text-ink-3">{filter === "internal" ? t("emptyInternal") : t("emptyCustomer")}</div>}
    </div>
  );
}
