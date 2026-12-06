import { ArrowLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { ReleaseEditor, type ReleaseDraft, type ReleaseTicket } from "@/components/team-mobile/ReleaseEditor";

/**
 * T-M12 · Buat Release (pilih tiket)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node D49V0R), 390x844 px.
 * Data: `releasableTickets` + `getRelease` (lanjutkan draft `?v=`); aksi create/update/publish Release (PRD §11.3).
 */
export default function TM12BuatReleasePilihTiket(props: {
  draft: (ReleaseDraft & { tickets: ReleaseTicket[] }) | null;
  available: ReleaseTicket[];
  inUat: ReleaseTicket[];
  today: string;
  canSave: boolean;
  canPublish: boolean;
  canDelete: boolean;
}) {
  const t = useTranslations("TM12");
  const tc = useTranslations("common");
  const { draft } = props;
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton aria-label={tc("back")} fallback="/t-m11" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{draft ? t("continueTitle") : t("createTitle")}</div>
          <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">{draft ? t("draft", { version: draft.version }) : t("newDraft")}</div>
        </div>
      </div>
      <ReleaseEditor key={draft ? `${draft.id}-${draft.version}-${draft.ticketIds.join(",")}` : "new"} {...props} />
    </div>
  );
}
