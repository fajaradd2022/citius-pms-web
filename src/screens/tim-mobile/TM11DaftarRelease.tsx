import Link from "next/link";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { ArrowLeftIcon, DownloadIcon, PackageIcon, PlusIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { listReleases } from "@/server/services/release";

/**
 * T-M11 · Daftar Release
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node NRTUB), 390x844 px.
 * Data: `listReleases` (PRD §11.3). Draft → lanjutkan di T-M12; Dipublish → PDF Release Doc.
 */
export type ReleaseRow = Awaited<ReturnType<typeof listReleases>>[number];

function Meta({ r }: { r: ReleaseRow }) {
  const t = useTranslations("TM11");
  const f = useFmt();
  return (
    <div className="text-[12px] text-ink-3 font-normal min-w-0 truncate">
      {f.date(r.publishedAt ?? r.releaseDate)} · {t("tickets", { count: r.ticketCount })}
      {r.mandays > 0 ? ` · ${f.mandays(r.mandays)}` : ""}
    </div>
  );
}

function Head({ r }: { r: ReleaseRow }) {
  const L = useLabels();
  const draft = r.status === "draft";
  return (
    <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
      <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">{r.version}</div>
      <div className="flex-1 h-[1px] flex items-start" />
      <Badge tone={draft ? "gray" : "green"} size="sm" dot>
        {L.releaseStatus(r.status)}
      </Badge>
    </div>
  );
}

function Title({ r }: { r: ReleaseRow }) {
  const t = useTranslations("TM11");
  return <>{r.summary?.trim() || [r.bugCount ? `${r.bugCount} Bug` : "", r.crCount ? `${r.crCount} CR` : ""].filter(Boolean).join(" · ") || t("tickets", { count: r.ticketCount })}</>;
}

export default function TM11DaftarRelease({
  releases,
  readyCount,
  canCreate,
  canContinue,
  highlight,
}: {
  releases: ReleaseRow[];
  /** Tiket Menunggu Rilis yang belum masuk Release (null = tanpa izin Buat). */
  readyCount: number | null;
  canCreate: boolean;
  /** Ubah atau Publish draft. */
  canContinue: boolean;
  highlight?: string;
}) {
  const t = useTranslations("TM11");
  const tc = useTranslations("common");
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton aria-label={tc("back")} fallback="/t-m14" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">Release</div>
        </div>
        {canCreate && (
          <Link href="/t-m12" aria-label={t("create")} className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
            <PlusIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
          </Link>
        )}
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Ready Banner */}
        {readyCount != null && readyCount > 0 && (
          <Link href="/t-m12" className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[14px] items-center bg-warning-tint rounded-[12px]">
            <PackageIcon className="size-[18px] shrink-0 text-warning-dark" />
            <div className="text-[13px] leading-[20px] flex-1 text-warning-dark font-semibold">{t("ready", { count: readyCount })}</div>
          </Link>
        )}
        {releases.length === 0 && (
          <div className="w-full rounded-[12px] bg-surface px-[14px] py-[20px] text-center text-[13px] text-ink-2 outline outline-line outline-offset-[-0.5px]">{t("empty")}</div>
        )}
        {releases.map((r) => {
          const ring = r.version === highlight ? "outline-[1.5px] outline-primary outline-offset-[-0.75px]" : "outline outline-line outline-offset-[-0.5px]";
          if (r.status === "draft" && canContinue) {
            return (
              <Link key={r.id} id={`rel-${r.id}`} href={`/t-m12?v=${encodeURIComponent(r.version)}`} className={`w-full h-fit shrink-0 flex flex-col gap-[8px] p-[14px] items-start bg-surface rounded-[12px] ${ring}`}>
                <Head r={r} />
                <div className="text-[14px] leading-[19px] w-full text-ink font-semibold">
                  <Title r={r} />
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                  <Meta r={r} />
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className={buttonClass("primary", "sm")}>{t("continue")}</div>
                </div>
              </Link>
            );
          }
          return (
            <Card as="div" key={r.id} id={`rel-${r.id}`} className={`h-fit shrink-0 gap-[8px] p-[14px] ${ring}`}>
              <Head r={r} />
              <div className="text-[14px] leading-[19px] w-full text-ink font-semibold">
                <Title r={r} />
              </div>
              <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                <Meta r={r} />
                <div className="flex-1 h-[1px] flex items-start" />
                <a href={`/api/releases/${r.id}/pdf`} target="_blank" rel="noreferrer" className={buttonClass("secondary", "sm")}>
                  <DownloadIcon className="size-[14px] shrink-0" />
                  PDF
                </a>
              </div>
            </Card>
          );
        })}
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
