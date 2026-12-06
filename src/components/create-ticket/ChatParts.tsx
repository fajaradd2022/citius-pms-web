"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { CircleAlertIcon, CircleCheckIcon, LoaderCircleIcon, PaperclipIcon, PencilIcon, SearchIcon, SparklesIcon, TicketIcon } from "lucide-react";
import { useApp } from "@/components/app/app-context";
import { AttachmentChips } from "@/components/tickets/ReplyBox";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import type { ReplaceError } from "@/server/services/create-ticket-extra";
import { useDraftStatus } from "./draft-status";
import { REQUEST_TYPES, type CreateTicketState, type Step } from "./use-create-ticket";

/** Potongan tampilan chat Buat Tiket (gaya mockup C-D02 / C-M03) - dipakai desktop & mobile. */

export function BotRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
      <div className="size-[30px] shrink-0 flex justify-center items-center bg-primary rounded-[8px]">
        <TicketIcon className="size-[15px] shrink-0 text-white" />
      </div>
      <div className="flex-1 h-fit flex flex-col gap-[8px] items-start min-w-0">{children}</div>
    </div>
  );
}

export function BotBubble({ children, mobile }: { children: React.ReactNode; mobile?: boolean }) {
  return (
    <div className={`w-fit h-fit shrink-0 flex flex-col gap-[6px] py-[10px] px-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[4px_14px_14px_14px] ${mobile ? "max-w-[270px]" : "max-w-full"}`}>
      <div className="text-[14px] leading-[21px] text-ink whitespace-pre-wrap">{children}</div>
    </div>
  );
}

export function UserBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full h-fit shrink-0 flex justify-end items-start">
      <div className="w-fit h-fit flex py-[10px] px-[14px] items-start bg-primary rounded-[14px_4px_14px_14px] min-w-0 max-w-[80%]">
        <div className="text-[14px] leading-[21px] text-white font-normal whitespace-pre-wrap break-words">{children}</div>
      </div>
    </div>
  );
}

export function Chip({ children, onClick, disabled, icon }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; icon?: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left hover:bg-primary-tint hover:outline-primary disabled:opacity-50"
    >
      {icon}
      <span className="text-[13px] text-ink font-medium whitespace-nowrap">{children}</span>
    </button>
  );
}

function Typing() {
  const t = useTranslations("createTicket");
  return (
    <BotRow>
      <div className="w-fit h-fit flex gap-[6px] py-[12px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[4px_14px_14px_14px]">
        <LoaderCircleIcon className="size-[14px] animate-spin text-ink-3" />
        <span className="text-[13px] text-ink-2">{t("reading")}</span>
      </div>
    </BotRow>
  );
}

/** Hasil deteksi kata kunci: "(terdeteksi) Modul: X ✓ · Jenis: Y ✓ [ubah]". */
function Detection({ ct, mobile, canChange }: { ct: CreateTicketState; mobile?: boolean; canChange: boolean }) {
  const t = useTranslations("createTicket");
  const L = useLabels();
  const a = ct.answers;
  if (!a.detectedModule && !a.detectedType) return null;
  const parts = [a.detectedModule && t("detectedModule", { name: ct.moduleName }), a.detectedType && a.type && t("detectedType", { type: L.requestType(a.type) })].filter(Boolean) as string[];
  if (mobile) {
    return (
      <div className="w-full max-w-[270px] h-fit shrink-0 flex flex-col gap-[6px] py-[10px] px-[12px] items-start bg-success-tint rounded-[12px]">
        <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
          <SparklesIcon className="size-[14px] shrink-0 text-success-dark" />
          <div className="text-[12px] text-success-dark font-bold whitespace-nowrap">{t("detectedAuto")}</div>
        </div>
        <div className="w-fit h-fit shrink-0 flex flex-wrap gap-[6px] items-start">
          {parts.map((p) => (
            <div key={p} className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-surface/60 rounded-full">
              <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">{p}</div>
            </div>
          ))}
        </div>
        {canChange && (
          <button type="button" onClick={ct.changeDetection} className="text-[12px] text-primary font-semibold whitespace-nowrap hover:underline">
            {t("change")}
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="w-fit max-w-full h-fit shrink-0 flex flex-wrap gap-[8px] py-[8px] px-[12px] items-center bg-success-tint rounded-[10px]">
      <SparklesIcon className="size-[14px] shrink-0 text-success-dark" />
      <div className="text-[13px] text-success-dark font-semibold whitespace-nowrap">{t("detected")}</div>
      {parts.map((p, i) => (
        <span key={p} className="contents">
          {i > 0 && <div className="text-[13px] text-success-dark font-normal whitespace-nowrap">·</div>}
          <div className="text-[13px] text-success-dark font-normal whitespace-nowrap">{p}</div>
        </span>
      ))}
      {canChange && (
        <button type="button" onClick={ct.changeDetection} className="text-[13px] text-primary font-semibold whitespace-nowrap hover:underline">
          {t("change")}
        </button>
      )}
    </div>
  );
}

/** Pertanyaan bot per langkah - katalog `createTicket.questions.<step>`. */
type QuestionStep = Exclude<Step, "describe" | "summary">;

function ModuleChips({ ct }: { ct: CreateTicketState }) {
  const t = useTranslations("createTicket");
  const [all, setAll] = useState(false);
  const [q, setQ] = useState("");
  const cands = ct.answers.candidates;
  const showAll = all || cands.length === 0;
  const list = showAll ? ct.modules.filter((m) => m.name.toLowerCase().includes(q.trim().toLowerCase())) : cands;
  return (
    <div className="flex w-full flex-col gap-[8px]">
      {showAll && ct.modules.length > 8 && (
        <label className="w-full max-w-[320px] h-[36px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full focus-within:outline-primary">
          <SearchIcon className="size-[14px] shrink-0 text-ink-3" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchModule")} aria-label={t("searchModuleLabel")} className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-3" />
        </label>
      )}
      <div className="w-full h-fit flex flex-wrap gap-[8px] items-start">
        {list.map((m) => (
          <Chip key={m.id} onClick={() => ct.pickModule(m.id)}>
            {m.name}
          </Chip>
        ))}
        {!showAll && <Chip onClick={() => setAll(true)}>{t("otherModule")}</Chip>}
        {showAll && list.length === 0 && <span className="text-[13px] text-ink-3">{t("moduleNotFound")}</span>}
      </div>
    </div>
  );
}

function AttachStep({ ct }: { ct: CreateTicketState }) {
  const t = useTranslations("createTicket");
  const fileRef = useRef<HTMLInputElement>(null);
  const has = ct.answers.attachments.length > 0;
  return (
    <>
      <AttachmentChips files={ct.answers.attachments} onRemove={ct.removeFile} />
      <div className="w-fit h-fit shrink-0 flex flex-wrap gap-[8px] items-start">
        <input ref={fileRef} type="file" multiple hidden onChange={(e) => ct.addFiles(e.target.files).then(() => (e.target.value = ""))} />
        <Chip
          onClick={() => fileRef.current?.click()}
          disabled={ct.uploading}
          icon={ct.uploading ? <LoaderCircleIcon className="size-[14px] shrink-0 animate-spin text-ink-2" /> : <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />}
        >
          {has ? t("addAttachment") : t("attach")}
        </Chip>
        <button
          type="button"
          onClick={ct.finishAttach}
          disabled={ct.uploading}
          className="w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left hover:bg-primary-tint hover:outline-primary disabled:opacity-50"
        >
          <span className="text-[13px] text-primary-hover font-medium whitespace-nowrap">{has ? t("continue") : t("skip")}</span>
        </button>
      </div>
    </>
  );
}

/**
 * Transkrip percakapan: sapaan → jawaban yang sudah diberikan (urut `history`) → pertanyaan langkah aktif.
 * Kartu Ringkasan dirender pemanggil lewat `summary`.
 */
export function ChatFlow({ ct, mobile, summary }: { ct: CreateTicketState; mobile?: boolean; summary?: React.ReactNode }) {
  const app = useApp();
  const t = useTranslations("createTicket");
  const L = useLabels();
  const q = (s: QuestionStep) => t(`questions.${s}`);
  const first = app?.user.name.split(/\s+/)[0] ?? "";
  const a = ct.answers;
  const step = ct.step;
  const onlyDescribed = a.history.length === 1 && a.history[0] === "describe";

  const answered = a.history.map((s, i) => {
    if (s === "describe")
      return (
        <div key={`h${i}`} className="contents">
          <UserBubble>{a.description}</UserBubble>
          {(a.detectedModule || a.detectedType) && (
            <BotRow>
              <Detection ct={ct} mobile={mobile} canChange={onlyDescribed && !ct.done && !ct.replace} />
            </BotRow>
          )}
        </div>
      );
    const reply =
      s === "module" ? ct.moduleName || "—" : s === "type" ? ct.typeLabel || "—" : s === "expected" ? a.expected : a.attachments.length ? t("attachmentsReply", { count: a.attachments.length }) : t("skip");
    return (
      <div key={`h${i}`} className="contents">
        <BotRow>
          <BotBubble mobile={mobile}>{q(s as QuestionStep)}</BotBubble>
        </BotRow>
        <UserBubble>{reply}</UserBubble>
      </div>
    );
  });

  let current: React.ReactNode = null;
  if (ct.detecting) current = <Typing />;
  else if (step === "module")
    current = (
      <BotRow>
        <BotBubble mobile={mobile}>{a.candidates.length ? t("questions.moduleMultiple") : q("module")}</BotBubble>
        <ModuleChips ct={ct} />
      </BotRow>
    );
  else if (step === "type")
    current = (
      <BotRow>
        <BotBubble mobile={mobile}>{q("type")}</BotBubble>
        <div className="w-full h-fit flex flex-wrap gap-[8px] items-start">
          {REQUEST_TYPES.map((r) => (
            <Chip key={r} onClick={() => ct.pickType(r)}>
              {L.requestType(r)}
            </Chip>
          ))}
        </div>
      </BotRow>
    );
  else if (step === "expected")
    current = (
      <>
        <BotRow>
          <BotBubble mobile={mobile}>{q("expected")}</BotBubble>
        </BotRow>
        <div className="w-full h-fit shrink-0 flex pl-[40px] items-start">
          <div className="text-[12px] leading-[18px] flex-1 text-ink-3 font-normal">{t("expectedExample")}</div>
        </div>
      </>
    );
  else if (step === "attach")
    current = (
      <BotRow>
        <BotBubble mobile={mobile}>{q("attach")}</BotBubble>
        <AttachStep ct={ct} />
      </BotRow>
    );
  else if (step === "summary" && summary)
    current = (
      <BotRow>
        <BotBubble mobile={mobile}>{ct.done ? t("summarySent") : t("summaryIntro")}</BotBubble>
        {summary}
      </BotRow>
    );

  return (
    <>
      <BotRow>
        <BotBubble mobile={mobile}>{t("greeting", { name: first })}</BotBubble>
      </BotRow>
      {answered}
      {current}
    </>
  );
}

/** Indikator simpan-otomatis draft (topbar desktop / header mobile). */
export function DraftIndicator({ mobile }: { mobile?: boolean }) {
  const t = useTranslations("createTicket.draft");
  const s = useDraftStatus();
  const text = s === "saving" ? t("saving") : s === "error" ? t("error") : mobile ? t("savedShort") : t("saved");
  const Icon = s === "saving" ? LoaderCircleIcon : s === "error" ? CircleAlertIcon : CircleCheckIcon;
  const color = s === "error" ? "text-danger" : s === "saving" ? "text-ink-3 animate-spin" : "text-success";
  return (
    <div className={`w-fit shrink-0 h-fit flex ${mobile ? "gap-[4px]" : "gap-[6px]"} items-center`} aria-live="polite">
      <Icon className={`${mobile ? "size-[12px]" : "size-[14px]"} shrink-0 ${color}`} />
      <div className={`${mobile ? "text-[11px]" : "text-[12px]"} text-ink-2 font-normal whitespace-nowrap`}>{text}</div>
    </div>
  );
}

/** Banner Ubah Permintaan (PRD §11.5). */
export function ReplaceBanner({ ct, error }: { ct: CreateTicketState; error?: ReplaceError | null }) {
  const t = useTranslations("createTicket.replace");
  const f = useFmt();
  if (error)
    return (
      <div className="w-full h-fit shrink-0 flex gap-[10px] py-[10px] px-[14px] items-start bg-warning-tint rounded-[10px]">
        <CircleAlertIcon className="mt-[2px] size-[16px] shrink-0 text-warning-dark" />
        <div className="text-[13px] leading-[19px] text-warning-dark">{`${t(error.code, { number: error.number })} ${t("errorSuffix")}`}</div>
      </div>
    );
  if (!ct.replace) return null;
  return (
    <div className="w-full h-fit shrink-0 flex gap-[10px] py-[10px] px-[14px] items-start bg-warning-tint rounded-[10px]">
      <PencilIcon className="mt-[2px] size-[16px] shrink-0 text-warning-dark" />
      <div className="text-[13px] leading-[19px] text-warning-dark">
        {t.rich("banner", { number: ct.replace.number, mandays: f.mandays(ct.replace.consumed), b: (c) => <span className="font-semibold">{c}</span> })}
      </div>
    </div>
  );
}
