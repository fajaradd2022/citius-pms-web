import { ArrowRightLeftIcon, FileTextIcon, ImageIcon, LockIcon, TicketIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import { MentionText } from "./mentions";
import { fmtDateTime } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import type { TicketDetail } from "@/server/services/ticket-query";

/**
 * Thread diskusi (PRD §7.6 no. 5) - pesan + perubahan status digabung urut waktu.
 * Customer tidak menerima pesan internal dari server; label "Internal" hanya tampil untuk tim.
 */
type Item =
  | { type: "msg"; at: string; m: TicketDetail["messages"][number] }
  | { type: "event"; at: string; e: TicketDetail["timeline"][number] };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

const shortTime = (iso: string) => fmtDateTime(iso).replace(/-\d{4} /, " ").slice(0, 11);

export function TicketThread({ detail, audience, compact = false }: { detail: TicketDetail; audience: "customer" | "team"; compact?: boolean }) {
  const t = useTranslations("tickets.thread");
  const L = useLabels();
  const sys = useSystemText();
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
        const files = attachmentsOf(m.id);
        return (
          <li key={`m-${m.id}`} className={`flex w-full items-start gap-[12px] ${m.mine && compact ? "flex-row-reverse" : ""}`}>
            <div className={`flex ${compact ? "size-[30px]" : "size-[34px]"} shrink-0 items-center justify-center rounded-full ${m.fromCustomer ? "bg-[#0F766E]" : "bg-[#2563EB]"}`}>
              <span className="text-[12px] font-semibold text-white">{initials(m.author)}</span>
            </div>
            <div className={`flex min-w-0 flex-1 flex-col gap-[6px] ${m.mine && compact ? "items-end" : "items-start"}`}>
              <div className="flex flex-wrap items-center gap-[8px]">
                <span className="text-[13px] font-bold text-ink">{m.author === "Sistem" ? t("system") : m.author}</span>
                <span className={`rounded-full px-[8px] py-[2px] text-[11px] font-semibold ${m.fromCustomer ? "bg-[#CCFBF1] text-[#115E59]" : "bg-primary-tint text-danger-dark"}`}>{m.fromCustomer ? t("partyCustomer") : t("partyTeam")}</span>
                {m.isInternal && (
                  <Badge tone="yellow" size="sm" className="gap-[4px]">
                    <LockIcon className="size-[10px]" /> {t("internal")}
                  </Badge>
                )}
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
                <span className="text-[12px] text-ink-3">{shortTime(m.createdAt)}</span>
              </div>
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
    </ol>
  );
}
