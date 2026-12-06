import { EyeIcon, FingerprintIcon, TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MouCreatePicker } from "@/components/docs/MouCreatePicker";
import { MouEditor, MouTermsCard } from "@/components/docs/MouEditor";
import { Pill, useDocText, type PillTone } from "@/components/docs/ui";
import { useLabels } from "@/i18n/labels";
import { useFmt } from "@/i18n/format";
import type { getMou } from "@/server/services/mou";
import type { MouAuditSummary, mouEditorExtra } from "@/server/services/docs-extra";

/**
 * T-D07 · Editor MoU (multi-CR)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node n4siQ2), 1440x748 px.
 * Data: `getMou` (item, kredit, `can`), `mouEditorExtra` (SLA, pengisi, riwayat). Tanpa `?no=` → pilih tiket untuk "Buat MoU".
 */
type Mou = Awaited<ReturnType<typeof getMou>>;
type Extra = Awaited<ReturnType<typeof mouEditorExtra>>;
type Signature = Mou["signatures"][number] & { device: string };

export type TD07Props =
  | { mode: "create"; tickets: { id: number; number: string; title: string; module: string; orgId: number; orgName: string }[]; preselect: number[] }
  | { mode: "edit"; mou: Mou; extra: Extra; signatures: Signature[]; addable: { id: number; number: string; title: string; module: string }[]; orgShort: string };

const STATUS_TONE: Record<Mou["status"], PillTone> = {
  draft: "neutral",
  waiting_sign: "warning",
  signed: "success",
  waiting_credit: "teal",
  rejected: "purple",
  dispute: "danger",
  expired: "neutral",
  cancelled: "neutral",
};

function Frame({ breadcrumb, title, actions, children }: { breadcrumb: string; title: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <DesktopTopbar breadcrumb={breadcrumb} title={title} actions={actions} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start max-w-full max-md:p-[16px]">{children}</div>
    </>
  );
}

type T = ReturnType<typeof useTranslations>;

/** Ringkasan riwayat MoU (data terstruktur dari server) → kalimat dalam bahasa aktif. */
function historyText(t: T, s: MouAuditSummary): string {
  switch (s.kind) {
    case "created":
      return s.tickets.length ? t("history.createdTickets", { tickets: s.tickets.join(", ") }) : t("history.created");
    case "approved":
      return t("history.approved");
    case "rejected":
      return s.reason ? t("history.rejectedReason", { reason: s.reason }) : t("history.rejected");
    case "l4": {
      const outcome = t(`history.outcome.${s.outcome}`);
      return s.note ? t("history.l4Note", { outcome, note: s.note }) : t("history.l4", { outcome });
    }
    case "sent":
      return t("history.sent", { total: s.total ?? "—", signer: s.signer === "approver" ? "Approver" : "PIC" });
    case "revision":
      return t("history.revision", { n: s.revision ?? "—" });
    default:
      return t(`history.${s.kind}`);
  }
}

export default function TD07EditorMoUMultiCR(p: TD07Props) {
  const t = useTranslations("TD07");
  const L = useLabels();
  const f = useFmt();
  const d = useDocText();
  if (p.mode === "create") {
    return (
      <Frame breadcrumb={t("createBreadcrumb")} title={t("createTitle")}>
        <MouCreatePicker tickets={p.tickets} preselect={p.preselect} />
      </Frame>
    );
  }
  const { mou, extra } = p;
  const urgent = mou.status === "draft" ? extra.sla.filter((s) => s.kind === "mou_draft" && (s.state === "warn" || s.state === "breached")) : [];
  return (
    <Frame
      breadcrumb={t("breadcrumb", { status: L.mouStatus(mou.status) })}
      title={mou.number}
      actions={
        <>
          <Pill tone={STATUS_TONE[mou.status]} size="md">
            {mou.revision > 0 ? t("statusRev", { status: L.mouStatus(mou.status), n: mou.revision }) : L.mouStatus(mou.status)}
          </Pill>
          <a
            href={`/api/mous/${encodeURIComponent(mou.number)}/pdf`}
            target="_blank"
            rel="noreferrer"
            className={buttonClass("secondary", "sm")}
          >
            <EyeIcon className="size-[14px] shrink-0" />
            {t("previewPdf")}
          </a>
        </>
      }
    >
      {urgent.map((s) => (
        <div key={s.ticketNumber} role="alert" className={`w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[16px] items-center rounded-[10px] max-w-full ${s.state === "breached" ? "bg-primary-tint" : "bg-warning-tint"}`}>
          <TriangleAlertIcon className={`size-[18px] shrink-0 ${s.state === "breached" ? "text-danger-dark" : "text-warning-dark"}`} />
          <div className={`text-[13px] font-medium ${s.state === "breached" ? "text-danger-dark" : "text-warning-dark"}`}>
            {s.state === "breached"
              ? t("slaBreached", { ticket: s.ticketNumber, overdue: f.minutes(Math.abs(s.remainingMinutes)), due: f.dateTime(s.dueAt) })
              : t("slaWarn", { ticket: s.ticketNumber, due: f.dateTime(s.dueAt), left: f.minutes(s.remainingMinutes) })}
          </div>
        </div>
      ))}
      <MouEditor
        mou={mou}
        addable={p.addable}
        filledBy={extra.filledBy}
        orgShort={p.orgShort}
        aside={
          <>
            <MouTermsCard key={mou.terms} mouId={mou.id} terms={mou.terms} editable={mou.can.editScope} />
            {p.signatures.length > 0 && (
              <Card className="h-fit shrink-0 gap-[10px] max-w-full">
                <h2 className="flex items-center gap-[8px] text-[15px] text-ink font-bold whitespace-nowrap">
                  <FingerprintIcon className="size-[16px] text-ink-2" /> {t("signatures.title")}
                </h2>
                {p.signatures.map((s) => (
                  <div key={s.id} className="flex w-full flex-col gap-[4px] border-b border-line-2 pb-[10px] last:border-b-0 last:pb-0">
                    <div className="flex w-full items-center gap-[8px]">
                      <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink">
                        {s.signerName} <span className="font-normal text-ink-2">· {s.signerTitle}</span>
                      </span>
                      <Pill tone={s.decision === "approve" ? "success" : "purple"}>{s.decision === "approve" ? t("signatures.approve") : t("signatures.reject")}</Pill>
                    </div>
                    <div className="text-[12px] text-ink-2">
                      {t("signatures.signedAt", { time: f.dateTime(s.signedAt), n: s.revision })}
                    </div>
                    <div className="text-[12px] text-ink-2">
                      {t("signatures.ip", { ip: s.ip ?? "—", device: d.device(s.device) })}
                    </div>
                    <div className="truncate font-mono text-[11px] text-ink-3" title={s.docHash}>
                      {t("signatures.hash", { hash: s.docHash ? `${s.docHash.slice(0, 16)}…` : "—" })}
                    </div>
                    {s.reason && <div className="text-[12px] text-[#5B21B6]">{t("signatures.reason", { reason: s.reason })}</div>}
                  </div>
                ))}
              </Card>
            )}
            <Card className="h-fit shrink-0 gap-[10px] max-w-full">
              <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{t("history.title")}</h2>
              <div className="text-[12px] text-ink-2 font-normal">
                {t("history.meta", { n: mou.revision, by: d.actor(extra.createdByName).split(" ")[0], time: f.dateTime(mou.createdAt) })}
              </div>
              {extra.history.length > 0 && (
                <ol className="flex w-full flex-col gap-[8px] pt-[4px]">
                  {extra.history.map((h) => (
                    <li key={h.id} className="flex w-full gap-[10px]">
                      <span className="mt-[6px] size-[6px] shrink-0 rounded-full bg-line-strong" />
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[12px] text-ink">{historyText(t, h.summary)}</span>
                        <span className="text-[11px] text-ink-3">
                          {t("history.actorTime", { actor: d.actor(h.actorName), time: f.dateTime(h.createdAt) })}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </>
        }
      />
    </Frame>
  );
}
