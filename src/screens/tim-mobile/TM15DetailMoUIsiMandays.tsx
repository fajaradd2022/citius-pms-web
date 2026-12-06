import { ArrowLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Card } from "@/components/ui/card";
import { MouItemEditor } from "@/components/team-mobile/MouItemEditor";
import { MouMenu, MouSendBar } from "@/components/team-mobile/MouActions";
import { MouStatusBadge } from "@/components/team-mobile/MouStatusBadge";
import type { getMou } from "@/server/services/mou";

/**
 * T-M15 · Detail MoU (isi mandays)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node NcXil), 390x844 px.
 * Data: `getMou` - `can.editScope` (L2), `can.editMandays` (L3), `can.send` (L2) - PRD §11.1.
 */
export type MouDetail = Awaited<ReturnType<typeof getMou>>;

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
      <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{label}</div>
      <div className="flex-1 h-[1px] flex items-start" />
      <div className="text-[13px] text-ink font-semibold text-right min-w-0">{children}</div>
    </div>
  );
}

const complete = (i: MouDetail["items"][number]) => !!i.scope.trim() && i.mandays != null && !!i.scheduleStart && !!i.scheduleEnd;

export default function TM15DetailMoUIsiMandays({ mou: m }: { mou: MouDetail }) {
  const t = useTranslations("TM15");
  const tc = useTranslations("common");
  const f = useFmt();
  const L = useLabels();
  const waiting = m.items.filter((i) => i.mandays == null).length;
  const signer = m.signerRole
    ? `${m.signerRole === "approver" ? "Approver" : "PIC"} DSSP`
    : m.totalMandays > m.picMaxMandays
      ? `Approver DSSP (> ${m.picMaxMandays} md)`
      : `PIC DSSP (≤ ${m.picMaxMandays} md)`;
  const ready = m.items.length > 0 && m.items.every(complete);
  const lastSig = m.signatures.find((s) => s.revision === m.revision) ?? m.signatures[0];
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton aria-label={tc("back")} fallback="/t-m09" className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{m.number}</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">
            {t("statusRevision", { status: L.mouStatus(m.status), revision: m.revision })}
          </div>
        </div>
        <MouMenu mouId={m.id} number={m.number} can={{ send: m.can.send, revise: m.can.revise, escalate: m.can.escalate, resolveDispute: m.can.resolveDispute }} />
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Ringkasan */}
        <Card as="div" className="h-fit shrink-0 gap-[6px] p-[14px]">
          <Row label={t("status")}>
            <MouStatusBadge status={m.status} revision={m.revision} />
          </Row>
          <Row label={t("crCount")}>{m.items.length}</Row>
          <Row label={t("totalMandays")}>
            {f.mandays(m.totalMandays)}
            {waiting > 0 ? ` + (${t("pending")})` : ""}
          </Row>
          <Row label={t("signer")}>{signer}</Row>
          <Row label={t("available")}>{f.mandays(m.credit.before)}</Row>
          {m.status === "draft" && <Row label={t("after")}>{f.mandays(m.credit.after)}</Row>}
          {m.signDueAt && m.status === "waiting_sign" && <Row label={t("signDue")}>{f.dateTime(m.signDueAt)}</Row>}
        </Card>
        {lastSig && (
          <div className={`w-full rounded-[12px] px-[14px] py-[12px] text-[13px] leading-[19px] ${lastSig.decision === "approve" ? "bg-success-tint text-success-dark" : "bg-purple-tint text-[#5B21B6]"}`}>
            <span className="font-semibold">
              {lastSig.decision === "approve" ? t("approvedBy", { name: lastSig.signerName }) : t("rejectedBy", { name: lastSig.signerName })}
            </span>{" "}
            · {f.dateTime(lastSig.signedAt)}
            {lastSig.reason ? <div className="mt-[4px] whitespace-pre-wrap">“{lastSig.reason}”</div> : null}
          </div>
        )}
        {m.items.length === 0 && <div className="w-full rounded-[12px] bg-surface px-[14px] py-[20px] text-center text-[13px] text-ink-2 outline outline-line outline-offset-[-0.5px]">{t("empty")}</div>}
        {m.items.map((i) => (
          <MouItemEditor
            key={i.id}
            item={{ id: i.id, ticketNumber: i.ticketNumber, title: i.title, module: i.module, scope: i.scope, outOfScope: i.outOfScope, mandays: i.mandays, scheduleStart: i.scheduleStart, scheduleEnd: i.scheduleEnd }}
            editScope={m.can.editScope}
            editMandays={m.can.editMandays}
          />
        ))}
      </div>
      <div className="w-full flex-1 flex items-start" />
      {/* Sticky Footer */}
      {m.can.send && <MouSendBar mouId={m.id} number={m.number} ready={ready} total={m.totalMandays} signer={signer} itemCount={m.items.length} />}
    </div>
  );
}
