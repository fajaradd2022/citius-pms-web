import { useTranslations } from "next-intl";
import { ArrowLeftIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { MarkAllReadButton, NotificationList, type NotifRow } from "@/components/customer-mobile/notifications";

/**
 * C-M11 · Notifikasi In-App
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node JjkOB), 390x804 px.
 * Data: `listNotifications`; ketuk item → `markReadAction([id])` lalu buka `link`.
 */
export default function CM11NotifikasiInApp({ rows, unread }: { rows: NotifRow[]; unread: number }) {
  const t = useTranslations("CM11");
  const tc = useTranslations("common");
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton fallback="/c-m02" aria-label={tc("back")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <h1 className="text-[18px] text-ink font-bold whitespace-nowrap">{t("title")}</h1>
        </div>
        <MarkAllReadButton disabled={unread === 0} />
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] pt-[4px] px-[16px] pb-[24px] items-start">
        <NotificationList key={rows.map((r) => `${r.id}${r.read ? "r" : ""}`).join(",")} rows={rows} unread={unread} />
      </div>
    </div>
  );
}
