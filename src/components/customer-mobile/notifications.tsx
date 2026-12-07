"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  AtSignIcon,
  BellIcon,
  CheckCheckIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClipboardCheckIcon,
  CoinsIcon,
  FilePenLineIcon,
  MessageSquareIcon,
  PencilIcon,
  RocketIcon,
  UploadIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import { markReadAction } from "@/app/actions/admin";
import { useAction } from "@/components/app/use-action";

/** `title` = judul tersimpan (cadangan); judul ramah per jenis event diterjemahkan di sini. */
export type NotifRow = { id: number; event: string; title: string; body: string; href: string | null; read: boolean; ago: string };

const ICON: Record<string, { icon: LucideIcon; box: string; fg: string }> = {
  scope_submitted: { icon: FilePenLineIcon, box: "bg-purple-tint", fg: "text-[#5B21B6]" },
  scope_reminder: { icon: FilePenLineIcon, box: "bg-purple-tint", fg: "text-[#5B21B6]" },
  scope_edited: { icon: FilePenLineIcon, box: "bg-purple-tint", fg: "text-[#5B21B6]" },
  scope_decided: { icon: FilePenLineIcon, box: "bg-purple-tint", fg: "text-[#5B21B6]" },
  ticket_uat: { icon: ClipboardCheckIcon, box: "bg-warning-tint", fg: "text-warning-dark" },
  uat_reminder: { icon: ClipboardCheckIcon, box: "bg-warning-tint", fg: "text-warning-dark" },
  ticket_reply: { icon: MessageSquareIcon, box: "bg-info-tint", fg: "text-info-dark" },
  ticket_mention: { icon: AtSignIcon, box: "bg-primary-tint", fg: "text-primary-hover" },
  ticket_confirm: { icon: MessageSquareIcon, box: "bg-info-tint", fg: "text-info-dark" },
  release_published: { icon: RocketIcon, box: "bg-success-tint", fg: "text-success-dark" },
  ticket_closed: { icon: CircleCheckIcon, box: "bg-success-tint", fg: "text-success-dark" },
  need_info: { icon: CircleAlertIcon, box: "bg-[#FFEDD5]", fg: "text-[#9A3412]" },
  ticket_in_dev: { icon: ZapIcon, box: "bg-[#E0E7FF]", fg: "text-navy" },
  ticket_classified: { icon: ZapIcon, box: "bg-[#E0E7FF]", fg: "text-navy" },
  cr_changed: { icon: PencilIcon, box: "bg-[#E0E7FF]", fg: "text-navy" },
  ticket_cancelled: { icon: CircleAlertIcon, box: "bg-line-2", fg: "text-ink-soft" },
  import_done: { icon: UploadIcon, box: "bg-line-2", fg: "text-ink-soft" },
  credit_topup: { icon: CoinsIcon, box: "bg-[#E0E7FF]", fg: "text-navy" },
};
const DEFAULT = { icon: BellIcon, box: "bg-line-2", fg: "text-ink-soft" };

/** Tombol "Tandai semua dibaca" di header. */
export function MarkAllReadButton({ disabled }: { disabled: boolean }) {
  const t = useTranslations("customerMobile.notifications");
  const { call, pending } = useAction(markReadAction, { success: t("markedAllRead") });
  return (
    <button
      type="button"
      aria-label={t("markAllRead")}
      disabled={disabled || pending}
      onClick={() => call()}
      className="size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative text-left disabled:opacity-45"
    >
      <CheckCheckIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
    </button>
  );
}

/** Daftar notifikasi in-app (C-M11): chip Semua / Belum dibaca; ketuk = tandai dibaca lalu buka tautannya. */
export function NotificationList({ rows, unread }: { rows: NotifRow[]; unread: number }) {
  const t = useTranslations("customerMobile.notifications");
  const titleOf = (r: NotifRow) => (t.has(`events.${r.event}`) ? t(`events.${r.event}`) : r.title);
  const router = useRouter();
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [readNow, setReadNow] = useState<Set<number>>(new Set());
  const isRead = (r: NotifRow) => r.read || readNow.has(r.id);
  const left = Math.max(0, unread - rows.filter((r) => !r.read && readNow.has(r.id)).length);
  const shown = onlyUnread ? rows.filter((r) => !isRead(r)) : rows;

  // Tanda dibaca langsung (optimistis), lalu tunggu server menyimpan sebelum pindah halaman
  // agar badge lonceng di layout ikut diperbarui (revalidate) dan status tidak kembali "belum dibaca".
  const open = async (r: NotifRow) => {
    if (!isRead(r)) {
      setReadNow((s) => new Set(s).add(r.id));
      await markReadAction([r.id]).catch(() => {});
    }
    if (r.href) router.push(r.href);
    else router.refresh();
  };

  return (
    <>
      <div role="group" aria-label={t("filter")} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
        {[
          { key: false, label: t("all") },
          { key: true, label: t("unreadChip", { count: left }) },
        ].map((c) => (
          <button
            key={String(c.key)}
            type="button"
            aria-pressed={onlyUnread === c.key}
            onClick={() => setOnlyUnread(c.key)}
            className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group"
          >
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">{c.label}</div>
          </button>
        ))}
      </div>
      {shown.map((r) => {
        const ic = ICON[r.event] ?? DEFAULT;
        const Icon = ic.icon;
        const unreadRow = !isRead(r);
        return (
          <button
            key={r.id}
            type="button"
            onClick={() => open(r)}
            className={`w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-start outline outline-offset-[-0.5px] rounded-[12px] text-left ${unreadRow ? "bg-[#FFF7F7] outline-[#FECACA]" : "bg-surface outline-line"}`}
          >
            <div className={`size-[36px] shrink-0 flex justify-center items-center rounded-[10px] ${ic.box}`}>
              <Icon className={`size-[18px] shrink-0 ${ic.fg}`} />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[4px] items-start min-w-0">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <div className={`text-[14px] flex-1 min-w-0 break-words ${unreadRow ? "text-ink font-bold" : "text-ink font-semibold"}`}>{titleOf(r)}</div>
                {unreadRow && <div aria-label={t("unread")} className="size-[8px] shrink-0 bg-primary rounded-[50%]" />}
              </div>
              {r.body && <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal line-clamp-3 break-words">{r.body}</div>}
              <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{r.ago}</div>
            </div>
          </button>
        );
      })}
      {shown.length === 0 && (
        <div className="w-full flex flex-col gap-[8px] py-[28px] px-[20px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] text-center">
          <div className="size-[52px] flex justify-center items-center bg-line-2 rounded-full">
            <BellIcon className="size-[24px] text-ink-3" />
          </div>
          <div className="text-[15px] font-bold text-ink">{onlyUnread ? t("allRead") : t("empty")}</div>
        </div>
      )}
    </>
  );
}
