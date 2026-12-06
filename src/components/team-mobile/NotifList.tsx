"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  AtSignIcon,
  AlarmClockIcon,
  BellIcon,
  CheckCheckIcon,
  ClipboardCheckIcon,
  FileCheckIcon,
  FileInputIcon,
  LoaderCircleIcon,
  MessageSquareIcon,
  RocketIcon,
  TicketIcon,
  UserPlusIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import { markReadAction } from "@/app/actions/admin";
import { useAction } from "@/components/app/use-action";
import { Card } from "@/components/ui/card";
import { teamMobileHref } from "@/components/team-mobile/TasksLinks";

/** Daftar notifikasi in-app (lonceng) T-M16 - ketuk = tandai dibaca + buka tautan. */
export type NotifRow = { id: number; event: string; title: string; body: string; link: string | null; readAt: string | null; createdAt: string };

const ICON: { test: RegExp; icon: LucideIcon; bg: string; fg: string }[] = [
  { test: /^card_assigned/, icon: UserPlusIcon, bg: "bg-purple-tint", fg: "text-[#5B21B6]" },
  { test: /^(sla_|card_due|uat_reminder|mou_sign_reminder)/, icon: AlarmClockIcon, bg: "bg-warning-tint", fg: "text-warning-dark" },
  { test: /^(mou_|dispute)/, icon: FileCheckIcon, bg: "bg-info-tint", fg: "text-info-dark" },
  { test: /^(ticket_uat|ticket_confirm|ticket_closed)/, icon: ClipboardCheckIcon, bg: "bg-success-tint", fg: "text-success-dark" },
  { test: /^ticket_mention$/, icon: AtSignIcon, bg: "bg-primary-tint", fg: "text-primary-hover" },
  { test: /^(ticket_reply|card_comment|need_info)/, icon: MessageSquareIcon, bg: "bg-[#FFEDD5]", fg: "text-[#9A3412]" },
  { test: /^(credit|cr_changed)/, icon: WalletIcon, bg: "bg-[#E0E7FF]", fg: "text-navy" },
  { test: /^release/, icon: RocketIcon, bg: "bg-success-tint", fg: "text-success-dark" },
  { test: /^import/, icon: FileInputIcon, bg: "bg-line-2", fg: "text-ink-soft" },
  { test: /^ticket_/, icon: TicketIcon, bg: "bg-primary-tint", fg: "text-danger-dark" },
];
const styleOf = (event: string) => ICON.find((i) => i.test.test(event)) ?? { icon: BellIcon, bg: "bg-line-2", fg: "text-ink-soft" };

/** Umur notifikasi relatif terhadap `now` dari server (hindari beda render server/klien). */
function useAgo() {
  const t = useTranslations("teamMobile.notif");
  const tt = useTranslations("time");
  return (iso: string, now: number) => {
    const m = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
    if (m < 1) return t("justNow");
    if (m < 60) return tt("minutesAgo", { n: m });
    const h = Math.floor(m / 60);
    if (h < 24) return tt("hoursAgo", { n: h });
    const d = Math.floor(h / 24);
    return d === 1 ? tt("yesterday") : tt("daysAgo", { n: d });
  };
}

export function NotifMarkAll({ unread }: { unread: number }) {
  const t = useTranslations("teamMobile.notif");
  const { call, pending } = useAction(markReadAction, { success: t("allMarked") });
  return (
    <button
      type="button"
      aria-label={t("markAll")}
      disabled={pending || unread === 0}
      onClick={() => call()}
      className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full disabled:opacity-45"
    >
      {pending ? <LoaderCircleIcon className="size-[18px] animate-spin text-ink" /> : <CheckCheckIcon className="size-[18px] text-ink" />}
    </button>
  );
}

export function NotifList({ rows, unread, now }: { rows: NotifRow[]; unread: number; now: number }) {
  const router = useRouter();
  const t = useTranslations("teamMobile.notif");
  const ago = useAgo();
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [readIds, setReadIds] = useState<number[]>([]);
  const mark = useAction(markReadAction, { refresh: false });
  const isUnread = (r: NotifRow) => !r.readAt && !readIds.includes(r.id);
  const shown = onlyUnread ? rows.filter(isUnread) : rows;
  const unreadNow = Math.max(0, unread - rows.filter((r) => !r.readAt && readIds.includes(r.id)).length);

  // Tanda dibaca langsung (optimistis), lalu tunggu server menyimpan sebelum pindah halaman.
  const open = async (r: NotifRow) => {
    if (isUnread(r)) {
      setReadIds((x) => [...x, r.id]);
      await mark.call([r.id]);
    }
    const href = teamMobileHref(r.link);
    if (href) router.push(href);
  };

  const chip = "w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group";
  return (
    <>
      <div role="group" aria-label={t("filter")} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
        <button type="button" aria-pressed={!onlyUnread} onClick={() => setOnlyUnread(false)} className={chip}>
          <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">{t("all")}</div>
        </button>
        <button type="button" aria-pressed={onlyUnread} onClick={() => setOnlyUnread(true)} className={chip}>
          <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">{t("unread", { count: unreadNow })}</div>
        </button>
      </div>
      {shown.length === 0 && (
        <Card as="div" className="items-center gap-[8px] px-[16px] py-[32px] text-center">
          <BellIcon className="size-[28px] text-ink-3" />
          <div className="text-[14px] font-semibold text-ink">{onlyUnread ? t("allRead") : t("empty")}</div>
        </Card>
      )}
      {shown.map((r) => {
        const s = styleOf(r.event);
        const u = isUnread(r);
        return (
          <button
            key={r.id}
            type="button"
            onClick={() => open(r)}
            className={`w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start outline outline-offset-[-0.5px] rounded-[12px] text-left ${u ? "bg-[#FFF7F7] outline-[#FECACA]" : "bg-surface outline-line"}`}
          >
            <div className={`size-[36px] shrink-0 flex justify-center items-center ${s.bg} rounded-[10px]`}>
              <s.icon className={`size-[18px] shrink-0 ${s.fg}`} />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <div className="text-[14px] flex-1 min-w-0 break-words text-ink font-bold">{r.title}</div>
                {u && <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />}
              </div>
              {r.body && <div className="line-clamp-3 whitespace-pre-line break-words text-[13px] leading-[18px] w-full text-ink-2 font-normal">{r.body}</div>}
              <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{ago(r.createdAt, now)}</div>
            </div>
          </button>
        );
      })}
    </>
  );
}
