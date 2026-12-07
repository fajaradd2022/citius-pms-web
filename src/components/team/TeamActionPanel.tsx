"use client";

import { useState } from "react";
import { ArrowUpRightIcon, BugIcon, CircleCheckIcon, CircleStopIcon, FilePenLineIcon, LoaderCircleIcon, MessageCircleIcon, SaveIcon, ZapIcon } from "lucide-react";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { useApp } from "@/components/app/app-context";
import { toast } from "@/components/ui/toast";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CONTROL_CLASS } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import {
  answerAction,
  cancelCRAction,
  classifyAction,
  closeCRAction,
  decideAction,
  escalateAction,
  requestInfoAction,
  respondAction,
  updateTeamFieldsAction,
} from "@/app/actions/tickets";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/labels";
import { CancelTicketButton } from "@/components/tickets/CancelTicketButton";
import { CloseCRButton } from "@/components/tickets/CustomerActionCard";
import { MandaysButton, ScopeDisputeEscalateButton, ScopeDisputeResolveButton, ScopeDraftButton, ScopeEditButton } from "@/components/tickets/ScopeDialogs";
import { activeScopeVersion, scopeContentOf } from "@/components/tickets/scope-utils";
import type { TicketDetail } from "@/server/services/ticket-query";

/**
 * Panel "Tindakan" detail tiket tim (PRD §7.2, §7.4, §7.7 "Diisi oleh"). Tombol hanya tampil bila flag
 * `detail.team.actions` dari server bernilai true - aturan tetap ditegakkan di server.
 * CR (PRD v1.7 §11.1–11.2): Susun / Ajukan Ruang Lingkup (L2), Edit Ruang Lingkup (L2/L3), Isi Mandays & Jadwal (L3),
 * Eskalasi Sengketa (L2) & Putuskan Sengketa (L4). Non-CR: Batalkan (§11.5a) & Jawab & Tutup (termasuk Bug).
 */
type Member = { id: string; name: string; level: string | null };
const PRIORITIES = ["CRITICAL", "HIGH", "NORMAL"] as const;
const CLASSIFICATIONS = ["QUESTION", "DATA_MASTER", "BUG", "CR"] as const;
type Priority = (typeof PRIORITIES)[number];
type Classification = (typeof CLASSIFICATIONS)[number];

const FIELD = cn(CONTROL_CLASS, "h-[44px] shrink-0");
const BTN_GHOST = buttonClass("secondary", "sm", "flex-1");
const BTN_PRIMARY = buttonClass("primary", "md", "w-full h-[44px]");

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
      <span className="text-[13px] text-ink font-semibold">{label}</span>
      {children}
    </label>
  );
}

export function TeamActionPanel({ detail: t, members }: { detail: TicketDetail; members: Member[] }) {
  const tr = useTranslations("team.panel");
  const ts = useTranslations("scope.team");
  const tt = useTranslations("team");
  const L = useLabels();
  const app = useApp();
  const team = t.team!;
  const a = team.actions;
  const closed = ["CLOSED", "CANCELLED", "TERMINATED"].includes(t.status);
  const [priority, setPriority] = useState<Priority>(team.priority);
  const [note, setNote] = useState(t.followUpNote ?? "");
  const [sideIssue, setSideIssue] = useState(team.customerSideIssue);
  // Data server berubah (setelah aksi / refresh) → isi field ikut diperbarui.
  const [prev, setPrev] = useState({ note: t.followUpNote, priority: team.priority, side: team.customerSideIssue });
  if (prev.note !== t.followUpNote || prev.priority !== team.priority || prev.side !== team.customerSideIssue) {
    setPrev({ note: t.followUpNote, priority: team.priority, side: team.customerSideIssue });
    setNote(t.followUpNote ?? "");
    setPriority(team.priority);
    setSideIssue(team.customerSideIssue);
  }

  const respond = useAction(respondAction, { success: (d) => (d.responseStatus === "LATE" ? tr("respondedLate") : tr("respondedOnTime")) });
  const classify = useAction(classifyAction, { success: (d) => (d.stage === "final" ? tr("classifiedFinal") : tr("classifiedInitial")) });
  const fields = useAction(updateTeamFieldsAction, { success: tr("saved") });
  const sideFields = useAction(updateTeamFieldsAction);
  const info = useAction(requestInfoAction, { success: tr("infoSent") });
  const escalate = useAction(escalateAction, { success: tr("escalated") });
  const answer = useAction(answerAction, { success: tr("answered") });
  const decide = useAction(decideAction, { success: tr("decided") });
  const cancelCR = useAction(cancelCRAction, { success: tr("crCancelled") });
  const closeCR = useAction(closeCRAction, { success: tr("crClosed") });

  const editTeam = a.editFollowUp && !closed;
  const levelLabel = app?.user.level ?? tt("teamFallback");
  const noteDirty = note.trim() !== (t.followUpNote ?? "").trim();
  // Ruang lingkup: prefill form dari versi terakhir (draft / diajukan) atau Acuan Baseline tiket.
  const scopeVersion = activeScopeVersion(t.scope);
  const scopeInitial = scopeContentOf(scopeVersion, t.baselineRef);
  const anyScope = a.draftScope || a.editScope || a.setMandays || a.escalateDispute || a.resolveDispute;

  return (
    <Card id="aksi" className="h-fit shrink-0 p-[18px] max-w-full scroll-mt-[90px]">
      <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{tr("title", { level: levelLabel })}</h2>

      <Field label={tr("priority")}>
        <select
          value={priority}
          disabled={!editTeam && !a.respond}
          onChange={(e) => {
            const p = e.target.value as Priority;
            setPriority(p);
            if (!a.respond) fields.call(t.id, { priority: p });
          }}
          className={FIELD}
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {L.priority(p)}
            </option>
          ))}
        </select>
      </Field>

      {(a.classify || t.classification) && (
        <Field label={a.editBaseline ? tr("classification") : tr("classificationInitial")}>
          <select
            value={t.classification ?? ""}
            disabled={!a.classify || closed || classify.pending}
            onChange={(e) => e.target.value && classify.call(t.id, e.target.value as Classification)}
            className={FIELD}
          >
            {!t.classification && <option value="">{tr("chooseClassification")}</option>}
            {CLASSIFICATIONS.map((c) => (
              <option key={c} value={c}>
                {L.classification(c)}
                {t.classification === c ? ` (${L.classificationStage(t.classificationStage === "final" ? "final" : "initial")})` : ""}
              </option>
            ))}
          </select>
        </Field>
      )}

      <Field label={tr("assignee")}>
        <select
          value={t.assignee?.id ?? ""}
          disabled={!editTeam || fields.pending}
          onChange={(e) => fields.call(t.id, { assigneeId: e.target.value || null })}
          className={FIELD}
        >
          <option value="">{tr("unassigned")}</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.level ? `${m.level} · ` : ""}
              {m.name}
            </option>
          ))}
        </select>
      </Field>

      {(editTeam || a.respond) && (
        <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start max-w-full">
          <label htmlFor="followup" className="text-[13px] text-ink font-semibold">
            {tr("followUp")}
          </label>
          <div className="w-full flex gap-[8px] p-[12px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px]">
            <textarea id="followup" value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder={tr("followUpPlaceholder")} className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </div>
          {!a.respond && editTeam && noteDirty && (
            <button type="button" disabled={fields.pending} onClick={() => fields.call(t.id, { followUpNote: note.trim() })} className="flex items-center gap-[6px] self-end rounded-[8px] px-[10px] py-[5px] text-[12px] font-semibold text-primary hover:bg-primary-tint">
              {fields.pending ? <LoaderCircleIcon className="size-[13px] animate-spin" /> : <SaveIcon className="size-[13px]" />} {tr("saveNote")}
            </button>
          )}
        </div>
      )}

      {a.respond && (
        <button type="button" disabled={respond.pending} onClick={() => respond.call(t.id, priority, noteDirty ? note.trim() || undefined : undefined)} className={BTN_PRIMARY}>
          {respond.pending ? <LoaderCircleIcon className="size-[16px] shrink-0 animate-spin" /> : <ZapIcon className="size-[16px] shrink-0" />}
          {tr("respond")}
        </button>
      )}

      {a.escalate && (
        <ConfirmButton
          className={BTN_PRIMARY}
          spec={{
            icon: ArrowUpRightIcon,
            tone: "info",
            title: tr("escalateTitle", { number: t.number }),
            description: tr("escalateDesc"),
            reason: { label: tr("escalateLabel"), placeholder: tr("escalatePlaceholder"), min: 0 },
            confirm: tr("escalateConfirm"),
          }}
          onConfirm={(n) => escalate.call(t.id, n)}
        >
          <ArrowUpRightIcon className="size-[16px] shrink-0" />
          {tr("escalateButton")}
        </ConfirmButton>
      )}

      {a.decide && (
        <div className="w-full flex gap-[8px] flex-wrap">
          {(["BUG", "CR"] as const).map((c) => (
            <ConfirmButton
              key={c}
              className={cn(BTN_GHOST, "py-[10px]")}
              spec={{
                icon: c === "BUG" ? BugIcon : FilePenLineIcon,
                tone: c === "BUG" ? "danger" : "info",
                title: tr(c === "BUG" ? "decideBugTitle" : "decideCrTitle", { number: t.number }),
                description: c === "BUG" ? tr("decideBugDesc") : ts("decideCrDesc"),
                reason: { label: tr("baselineLabel"), placeholder: tr("baselinePlaceholder"), min: 0, initial: t.baselineRef ?? "" },
                confirm: c === "BUG" ? tr("decideBug") : tr("decideCr"),
              }}
              onConfirm={(ref) => decide.call(t.id, c, ref || undefined)}
            >
              {c === "BUG" ? <BugIcon className="size-[14px] shrink-0" /> : <FilePenLineIcon className="size-[14px] shrink-0" />}
              {c === "BUG" ? tr("decideBug") : tr("decideCr")}
            </ConfirmButton>
          ))}
        </div>
      )}

      {(a.requestInfo || a.answer) && (
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
          {a.requestInfo && (
            <ConfirmButton
              className={BTN_GHOST}
              spec={{
                icon: MessageCircleIcon,
                tone: "warning",
                title: tr("infoTitle"),
                description: tr("infoDesc"),
                reason: { label: tr("infoLabel"), placeholder: tr("infoPlaceholder") },
                confirm: tr("infoConfirm"),
              }}
              onConfirm={(q) => info.call(t.id, q)}
            >
              <MessageCircleIcon className="size-[14px] shrink-0" />
              {tr("infoButton")}
            </ConfirmButton>
          )}
          {a.answer && (
            <ConfirmButton
              className={BTN_GHOST}
              spec={{
                icon: CircleCheckIcon,
                tone: "success",
                title: tr("answerTitle"),
                description: tr("answerDesc"),
                reason: { label: tr("answerLabel"), placeholder: tr("answerPlaceholder") },
                confirm: tr("answerConfirm"),
              }}
              onConfirm={(text) => answer.call(t.id, text)}
            >
              <CircleCheckIcon className="size-[14px] shrink-0" />
              {tr("answerTitle")}
            </ConfirmButton>
          )}
        </div>
      )}

      {/* Ruang lingkup CR (PRD v1.7 §11.1–11.2) */}
      {anyScope && (
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-stretch">
          <div className="text-[12px] text-ink-2 font-semibold">{ts("section")}</div>
          {a.draftScope && <ScopeDraftButton ticketId={t.id} status={t.status} initial={scopeInitial} className={BTN_PRIMARY} />}
          {a.setMandays && <MandaysButton ticketId={t.id} initial={{ mandays: t.scope?.mandays ?? null, scheduleStart: t.scope?.scheduleStart ?? null, scheduleEnd: t.scope?.scheduleEnd ?? null }} className={BTN_PRIMARY} />}
          {a.resolveDispute && <ScopeDisputeResolveButton ticketId={t.id} number={t.number} className={BTN_PRIMARY} />}
          {(a.editScope || a.escalateDispute) && (
            <div className="w-full flex gap-[8px] flex-wrap">
              {a.editScope && scopeVersion && scopeVersion.status !== "draft" && <ScopeEditButton ticketId={t.id} status={t.status} initial={scopeInitial} className={BTN_GHOST} />}
              {a.escalateDispute && <ScopeDisputeEscalateButton ticketId={t.id} number={t.number} className={BTN_GHOST} />}
            </div>
          )}
        </div>
      )}

      {t.actions.cancel && (
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
          <CancelTicketButton ticketId={t.id} number={t.number} team className={cn(BTN_GHOST, "text-primary")} />
        </div>
      )}

      {(t.actions.cancelCR || t.actions.closeCR) && (
        <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
          {t.actions.cancelCR && (
            <ConfirmButton
              className={cn(BTN_GHOST, "text-primary")}
              spec={{
                icon: CircleStopIcon,
                tone: "danger",
                title: tr("cancelCrTitle", { number: t.number }),
                description: tr("cancelCrDesc"),
                reason: { label: tr("reasonLabel"), placeholder: tr("cancelCrPlaceholder") },
                confirm: tr("cancelCr"),
              }}
              onConfirm={(r) => cancelCR.call(t.id, r)}
            >
              <CircleStopIcon className="size-[14px] shrink-0" />
              {tr("cancelCr")}
            </ConfirmButton>
          )}
          {/* Tutup CR: rincian mandays (developer) · dipotong · dikembalikan dari backend – sama dengan pop-up customer. */}
          {t.actions.closeCR && <CloseCRButton ticketId={t.id} number={t.number} onConfirm={(r) => closeCR.call(t.id, r)} className={cn(BTN_GHOST, "text-primary")} />}
        </div>
      )}

      {editTeam && (
        <div className="w-full h-fit shrink-0 flex gap-[10px] py-[10px] px-[12px] items-center bg-canvas rounded-[10px] max-w-full">
          <button
            type="button"
            role="switch"
            aria-checked={sideIssue}
            aria-label={tr("sideIssue")}
            disabled={sideFields.pending}
            onClick={async () => {
              const next = !sideIssue;
              setSideIssue(next);
              const res = await sideFields.call(t.id, { customerSideIssue: next });
              if (!res.ok) setSideIssue(!next);
              else toast(next ? tr("slaPaused") : tr("slaResumed"), { tone: "success" });
            }}
            className={`flex h-[24px] w-[40px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 ${sideIssue ? "bg-primary" : "bg-line-strong"}`}
          >
            <span className={`size-[18px] rounded-full bg-surface shadow-[0_1px_3px_#11182740] transition-transform duration-200 ${sideIssue ? "translate-x-[16px]" : ""}`} />
          </button>
          <div className="text-[12px] text-ink-2 font-normal">{tr("sideIssueHint")}</div>
        </div>
      )}

      {!editTeam && !a.respond && !a.classify && !a.decide && !anyScope && !t.actions.cancel && !t.actions.cancelCR && !t.actions.closeCR && <div className="text-[13px] text-ink-2">{closed ? tr("closed") : tr("noAction")}</div>}
    </Card>
  );
}
