import { ArrowLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { NotifList, NotifMarkAll, type NotifRow } from "@/components/team-mobile/NotifList";

/**
 * T-M16 · Notifikasi (Tim)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node T1kxI), 390x804 px.
 * Data: `listNotifications` (notifikasi in-app yang juga dikirim lewat WA) + `markReadAction`.
 */
export default function TM16NotifikasiTim({ rows, unread, now }: { rows: NotifRow[]; unread: number; now: number }) {
  const t = useTranslations("TM16");
  const tc = useTranslations("common");
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton aria-label={tc("back")} fallback="/t-m01" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
        </div>
        <NotifMarkAll unread={unread} />
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] pt-[4px] px-[16px] pb-[24px] items-start">
        <NotifList rows={rows} unread={unread} now={now} />
      </div>
    </div>
  );
}
