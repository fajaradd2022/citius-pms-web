import { FileTextIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { buttonClass } from "@/components/ui/button";
import { ReleaseEditor, type ReleaseDraft, type ReleaseLine } from "@/components/docs/ReleaseEditor";
import { Pill } from "@/components/docs/ui";
import { useLabels } from "@/i18n/labels";
import { useFmt } from "@/i18n/format";

/**
 * T-D09 · Buat Release (multi-tiket)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node Etapi), 1440x997 px.
 * Data: `releasableTickets` (+ mandays developer/Catatan UAT), `getRelease` untuk draft `?id=`; Publish wajib centang deploy (PRD §12.8).
 */
export type TD09Props = {
  draft: ReleaseDraft;
  status: "new" | "draft" | "published";
  published?: { at: Date | null; by: string | null };
  lines: ReleaseLine[];
  preselect: number[];
  canEdit: boolean;
  canPublish: boolean;
  canDelete: boolean;
};

export default function TD09BuatReleaseMultiTiket(p: TD09Props) {
  const t = useTranslations("TD09");
  const L = useLabels();
  const f = useFmt();
  const title = p.draft ? p.draft.version : t("newTitle");
  const at = p.published?.at ? f.dateTime(p.published.at) : "";
  return (
    <>
      <DesktopTopbar
        breadcrumb={t("breadcrumb", { status: L.releaseStatus(p.status === "published" ? "published" : "draft") })}
        title={title}
        actions={
          <>
            <Pill tone={p.status === "published" ? "success" : "neutral"} size="md">
              {p.status === "new" ? t("newDraft") : L.releaseStatus(p.status)}
            </Pill>
            {p.draft && (
              <a
                href={`/api/releases/${p.draft.id}/pdf`}
                target="_blank"
                rel="noreferrer"
                className={buttonClass("secondary", "sm")}
              >
                <FileTextIcon className="size-[14px] shrink-0" />
                {t("pdf")}
              </a>
            )}
          </>
        }
      />
      {p.status === "published" && (
        <div className="w-full px-[32px] pt-[24px] max-md:px-[16px]">
          <div className="w-full rounded-[10px] bg-success-tint px-[16px] py-[12px] text-[13px] font-medium text-success-dark">
            {p.published?.by ? t("publishedBy", { time: at, by: p.published.by }) : t("published", { time: at })}
          </div>
        </div>
      )}
      <ReleaseEditor key={p.draft?.id ?? "new"} draft={p.draft} lines={p.lines} preselect={p.preselect} canEdit={p.canEdit} canPublish={p.canPublish} canDelete={p.canDelete} />
    </>
  );
}
