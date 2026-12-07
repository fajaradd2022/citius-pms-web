import { ArrowRightLeftIcon, CalendarClockIcon, CheckIcon, FileTextIcon, GavelIcon, ImageIcon, LockIcon, RotateCcwIcon, TicketIcon, Undo2Icon, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import { MentionText } from "./mentions";
import { ScopeCard } from "./ScopeCard";
import { activeScopeVersion, type ScopeDecisionView, type ScopeView } from "./scope-utils";
import { fmtDateTime } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import type { TicketDetail } from "@/server/services/ticket-query";

/**
 * Thread diskusi (PRD §7.6 no. 5) - pesan + perubahan status digabung urut waktu.
 * Customer tidak menerima pesan internal dari server; label "Internal" hanya tampil untuk tim.
 * Ruang lingkup CR (PRD v1.7 §11.1): pesan `scope` → kartu Ruang Lingkup versi terkait, `scope_decision` → baris
 * keputusan ("Ruang lingkup v2 disetujui …"), `mandays` → info mandays & jadwal dari developer, `cancel` → alasan pembatalan.
 */
type Message = TicketDetail["messages"][number];
type Item =
  | { type: "msg"; at: string; m: Message }
  | { type: "event"; at: string; e: TicketDetail["timeline"][number] };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

const shortTime = (iso: string) => fmtDateTime(iso).replace(/-\d{4} /, " ").slice(0, 11);

/** Keputusan yang dicatat bersama pesan `scope_decision`: versi sama, waktu terdekat. */
function decisionOf(scope: ScopeView | null, m: Message): ScopeDecisionView | null {
  if (!scope || m.scopeId == null) return null;
  const at = new Date(m.createdAt).getTime();
  let best: ScopeDecisionView | null = null;
  for (const d of scope.decisions) {
    if (d.scopeId !== m.scopeId) continue;
    if (!best || Math.abs(new Date(d.createdAt).getTime() - at) < Math.abs(new Date(best.createdAt).getTime() - at)) best = d;
  }
  return best;
}

const DECISION_STYLE: Record<ScopeDecisionView["decision"], { icon: LucideIcon; tone: string }> = {
  approve: { icon: CheckIcon, tone: "bg-success-tint text-success-dark" },
  dispute_approve: { icon: GavelIcon, tone: "bg-success-tint text-success-dark" },
  request_revision: { icon: RotateCcwIcon, tone: "bg-warning-tint text-warning-dark" },
  dispute_revise: { icon: GavelIcon, tone: "bg-warning-tint text-warning-dark" },
  cancel_approval: { icon: Undo2Icon, tone: "bg-[#FFEDD5] text-[#9A3412]" },
  dispute_close: { icon: GavelIcon, tone: "bg-line-2 text-ink-2" },
};

export function TicketThread({
  detail,
  audience,
  compact = false,
  showDraft = true,
}: {
  detail: TicketDetail;
  audience: "customer" | "team";
  compact?: boolean;
  /** Tim: tampilkan draft ruang lingkup (belum diajukan) di akhir thread. */
  showDraft?: boolean;
}) {
  const t = useTranslations("tickets.thread");
  const ts = useTranslations("scope.thread");
  const L = useLabels();
  const f = useFmt();
  const sys = useSystemText();
  const scope = detail.scope;
  const items: Item[] = [
    ...detail.messages.filter((m) => m.kind !== "system" || audience === "team" || !m.isInternal).map((m) => ({ type: "msg" as const, at: m.createdAt, m })),
    ...detail.timeline.filter((e) => e.fromStatus !== e.toStatus).map((e) => ({ type: "event" as const, at: e.createdAt, e })),
  ]
    .sort((a, b) => a.at.localeCompare(b.at))
    // Customer: beberapa status internal berlabel sama (mis. TRIAGE & ANALYSIS = "Sedang Ditinjau") →
    // tampilkan sekali saja bila berurutan (PRD §7.3 label sederhana untuk customer).
    .filter((it, i, all) => {
      if (audience !== "customer" || it.type !== "event" || !it.e.fromStatus || it.e.fromStatus === "DRAFT") return true;
      const prev = all.slice(0, i).reverse().find((x) => x.type === "event");
      return !(prev?.type === "event" && prev.e.toStatus && it.e.toStatus && L.status(prev.e.toStatus, "customer") === L.status(it.e.toStatus, "customer"));
    });
  const attachmentsOf = (id: number) => detail.attachments.filter((a) => a.ownerType === "message" && a.ownerId === id);

  // Kartu Ruang Lingkup: hanya versi aktif yang membawa anchor `#scope` & tombol keputusan / Edit.
  const active = activeScopeVersion(scope);
  const draft = audience === "team" && showDraft && active?.status === "draft" ? active : null;
  // Versi aktif yang sudah diajukan tapi belum punya pesan kartu di Diskusi (mis. data hasil migrasi MoU v1.6)
  // tetap ditampilkan di akhir thread agar anchor `#scope` & tombol keputusan selalu ada.
  const orphan = showDraft && active && active.status !== "draft" && !detail.messages.some((m) => m.kind === "scope" && m.scopeId === active.id) ? active : null;
  const customerCan = { approve: detail.actions.approveScope, revise: detail.actions.requestScopeRevision, cancelApproval: detail.actions.cancelScopeApproval };
  const teamCanEdit = !!detail.team?.actions.editScope;
  const lastMandaysId = [...detail.messages].reverse().find((m) => m.kind === "mandays")?.id ?? null;
  const card = (v: NonNullable<typeof active>) =>
    scope && (
      <ScopeCard
        ticketId={detail.id}
        status={detail.status}
        scope={scope}
        version={v}
        audience={audience}
        customerCan={customerCan}
        teamCanEdit={teamCanEdit}
        anchor={v.id === active?.id}
        compact={compact}
      />
    );

  const line = (key: string, icon: LucideIcon, tone: string, content: React.ReactNode, at: string, extra?: React.ReactNode) => {
    const Icon = icon;
    return (
      <li key={key} className="flex w-full items-start gap-[10px] pl-[8px]">
        <div className={`flex size-[26px] shrink-0 items-center justify-center rounded-full ${tone}`}>
          <Icon className="size-[13px]" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[6px] pt-[5px]">
          <div className="text-[12px] text-ink-2">
            {content}
            <span className="whitespace-nowrap text-ink-3"> · {shortTime(at)}</span>
          </div>
          {extra}
        </div>
      </li>
    );
  };

  const header = (m: Message, extra?: React.ReactNode) => (
    <div className="flex flex-wrap items-center gap-[8px]">
      <span className="text-[13px] font-bold text-ink">{m.author === "Sistem" ? t("system") : m.author}</span>
      <span className={`rounded-full px-[8px] py-[2px] text-[11px] font-semibold ${m.fromCustomer ? "bg-[#CCFBF1] text-[#115E59]" : "bg-primary-tint text-danger-dark"}`}>{m.fromCustomer ? t("partyCustomer") : t("partyTeam")}</span>
      {m.isInternal && (
        <Badge tone="yellow" size="sm" className="gap-[4px]">
          <LockIcon className="size-[10px]" /> {t("internal")}
        </Badge>
      )}
      {extra}
      <span className="text-[12px] text-ink-3">{shortTime(m.createdAt)}</span>
    </div>
  );

  const avatar = (m: Message) => (
    <div className={`flex ${compact ? "size-[30px]" : "size-[34px]"} shrink-0 items-center justify-center rounded-full ${m.fromCustomer ? "bg-[#0F766E]" : "bg-[#2563EB]"}`}>
      <span className="text-[12px] font-semibold text-white">{initials(m.author)}</span>
    </div>
  );

  return (
    <ol className="flex w-full flex-col gap-[16px]">
      {items.map((it) => {
        if (it.type === "event") {
          const to = it.e.toStatus;
          const label = !it.e.fromStatus || it.e.fromStatus === "DRAFT" ? (detail.reporter.name ? t("createdBy", { name: detail.reporter.name }) : t("created")) : t("statusChanged", { status: to ? L.status(to, audience) : "—" });
          return (
            <li key={`e-${it.at}-${it.e.toStatus}`} className="flex w-full items-center gap-[10px] pl-[8px]">
              <div className="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-line-2">
                {!it.e.fromStatus || it.e.fromStatus === "DRAFT" ? <TicketIcon className="size-[13px] text-ink-2" /> : <ArrowRightLeftIcon className="size-[13px] text-ink-2" />}
              </div>
              <div className="min-w-0 text-[12px] text-ink-2">
                {label}
                {audience === "team" && it.e.note ? <span className="text-ink-3"> – {sys(it.e.note)}</span> : null}
                {audience === "team" && it.e.actorName ? <span className="text-ink-3"> · {it.e.actorName}</span> : null}
              </div>
              <div className="shrink-0 whitespace-nowrap text-[12px] text-ink-3">· {shortTime(it.at)}</div>
            </li>
          );
        }
        const m = it.m;
        if (m.kind === "system") {
          return (
            <li key={`m-${m.id}`} className="flex w-full items-center gap-[10px] pl-[8px]">
              <div className="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-line-2">
                <ArrowRightLeftIcon className="size-[13px] text-ink-2" />
              </div>
              <div className="min-w-0 text-[12px] text-ink-2">{sys(m.body)}</div>
              <div className="shrink-0 whitespace-nowrap text-[12px] text-ink-3">· {shortTime(m.createdAt)}</div>
            </li>
          );
        }

        // Kartu Ruang Lingkup (versi diajukan / diedit).
        if (m.kind === "scope") {
          const v = scope?.versions.find((x) => x.id === m.scopeId);
          if (v) {
            return (
              <li key={`m-${m.id}`} className="flex w-full items-start gap-[12px]">
                {avatar(m)}
                <div className="flex min-w-0 flex-1 flex-col items-start gap-[6px]">
                  {header(
                    m,
                    <Badge tone="blue" size="sm">
                      {v.editNote ? ts("edited", { version: v.version }) : ts("submitted", { version: v.version })}
                    </Badge>,
                  )}
                  {card(v)}
                </div>
              </li>
            );
          }
        }

        // Keputusan ruang lingkup (DSSP / manajemen).
        if (m.kind === "scope_decision") {
          const d = decisionOf(scope, m);
          if (d) {
            const style = DECISION_STYLE[d.decision];
            return line(
              `m-${m.id}`,
              style.icon,
              style.tone,
              <>
                <span className="font-semibold text-ink">{ts(`decision.${d.decision}`, { version: d.version, name: d.userName })}</span>
                {d.userTitle ? <span className="text-ink-3"> ({d.userTitle})</span> : null}
                {audience === "team" && d.ip ? (
                  <span className="text-ink-3" title={d.userAgent ?? undefined}>
                    {" "}
                    · {ts("ip", { ip: d.ip })}
                  </span>
                ) : null}
              </>,
              m.createdAt,
              d.reason ? <div className="w-fit max-w-full whitespace-pre-wrap break-words rounded-[4px_12px_12px_12px] bg-canvas px-[12px] py-[8px] text-[13px] leading-[19px] text-ink">{d.reason}</div> : null,
            );
          }
        }

        // Mandays & jadwal dari developer (tanpa persetujuan customer).
        if (m.kind === "mandays") {
          const value =
            m.id === lastMandaysId && scope?.mandays != null
              ? `${f.mandays(scope.mandays)}${scope.scheduleStart && scope.scheduleEnd ? ` · ${f.longDate(scope.scheduleStart)} – ${f.longDate(scope.scheduleEnd)}` : ""}`
              : m.body;
          return line(
            `m-${m.id}`,
            CalendarClockIcon,
            "bg-[#E0E7FF] text-navy",
            <>
              <span className="font-semibold text-ink">{ts("mandays", { value })}</span>
              <span className="text-ink-3"> · {ts("mandaysBy", { name: m.author })}</span>
            </>,
            m.createdAt,
          );
        }

        const files = attachmentsOf(m.id);
        return (
          <li key={`m-${m.id}`} className={`flex w-full items-start gap-[12px] ${m.mine && compact ? "flex-row-reverse" : ""}`}>
            {avatar(m)}
            <div className={`flex min-w-0 flex-1 flex-col gap-[6px] ${m.mine && compact ? "items-end" : "items-start"}`}>
              {header(
                m,
                <>
                  {m.kind === "uat_note" && (
                    <Badge tone="blue" size="sm">
                      {t("uatNote")}
                    </Badge>
                  )}
                  {m.kind === "info_request" && (
                    <Badge tone="yellow" size="sm">
                      {t("needInfo")}
                    </Badge>
                  )}
                  {m.kind === "answer" && (
                    <Badge tone="green" size="sm">
                      {t("answer")}
                    </Badge>
                  )}
                  {m.kind === "cancel" && (
                    <Badge tone="red" size="sm">
                      {t("cancelReason")}
                    </Badge>
                  )}
                </>,
              )}
              <div className={`flex max-w-full flex-col gap-[8px] px-[14px] py-[12px] ${m.isInternal ? "bg-warning-tint/50" : m.mine && compact ? "bg-primary-tint" : "bg-canvas"} ${m.mine && compact ? "rounded-[12px_4px_12px_12px]" : "rounded-[4px_12px_12px_12px]"}`}>
                {m.body && <p className="whitespace-pre-wrap break-words text-[14px] leading-[21px] text-ink">{m.kind === "uat_note" || m.kind === "follow_up" || m.author === "Sistem" ? sys(m.body) : <MentionText body={m.body} mentions={m.mentions} />}</p>}
                {files.map((f) => (
                  <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-[10px] rounded-[8px] bg-surface px-[10px] py-[8px] outline outline-offset-[-0.5px] outline-line hover:bg-canvas">
                    {f.mime.startsWith("image/") ? <ImageIcon className="size-[16px] text-ink-2" /> : <FileTextIcon className="size-[16px] text-ink-2" />}
                    <span className="text-[12px] font-semibold text-ink">{f.fileName}</span>
                    <span className="text-[11px] text-ink-3">{Math.max(1, Math.round(f.size / 1024))} KB</span>
                  </a>
                ))}
              </div>
            </div>
          </li>
        );
      })}
      {/* Draft ruang lingkup tim (belum terlihat customer) – selalu di akhir thread. */}
      {draft && (
        <li key={`draft-${draft.id}`} className="flex w-full items-start gap-[12px]">
          <div className={`flex ${compact ? "size-[30px]" : "size-[34px]"} shrink-0 items-center justify-center rounded-full bg-line-2`}>
            <LockIcon className="size-[14px] text-ink-2" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-[6px]">
            <div className="flex flex-wrap items-center gap-[8px]">
              <span className="text-[13px] font-bold text-ink">{draft.createdBy}</span>
              <Badge tone="yellow" size="sm" className="gap-[4px]">
                <LockIcon className="size-[10px]" /> {ts("draftOnly")}
              </Badge>
              <span className="text-[12px] text-ink-3">{shortTime(draft.createdAt)}</span>
            </div>
            {card(draft)}
          </div>
        </li>
      )}
      {orphan && (
        <li key={`scope-${orphan.id}`} className="flex w-full items-start gap-[12px]">
          <div className={`flex ${compact ? "size-[30px]" : "size-[34px]"} shrink-0 items-center justify-center rounded-full bg-line-2`}>
            <LockIcon className="size-[14px] text-ink-2" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-[6px]">
            <div className="flex flex-wrap items-center gap-[8px]">
              <span className="text-[13px] font-bold text-ink">{orphan.createdBy}</span>
              <span className="text-[12px] text-ink-3">{shortTime(orphan.submittedAt ?? orphan.createdAt)}</span>
            </div>
            {card(orphan)}
          </div>
        </li>
      )}
    </ol>
  );
}
