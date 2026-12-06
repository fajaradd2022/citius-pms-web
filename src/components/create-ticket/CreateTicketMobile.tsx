"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeftIcon, LoaderCircleIcon, PaperclipIcon, PencilIcon, RotateCcwIcon, SendIcon } from "lucide-react";
import { BotBubble, BotRow, ChatFlow, DraftIndicator, ReplaceBanner, UserBubble } from "./ChatParts";
import { SummaryCard } from "./SummaryCard";
import type { ReplaceError } from "@/server/services/create-ticket-extra";
import { useCreateTicket, type CreateTicketProps, type CreateTicketState } from "./use-create-ticket";

/**
 * Buat Tiket versi mobile: C-M03 (chat) → C-M04 (Kartu Ringkasan) → C-M05 (sukses).
 * State dibawa antar-layar lewat sessionStorage + draft server (`flush()` sebelum pindah).
 */

const qs = (ct: CreateTicketState) => (ct.replace ? `?ganti=${encodeURIComponent(ct.replace.number)}` : "");

function Header({ ct, subtitle, onBack }: { ct: CreateTicketState; subtitle: string; onBack: () => void }) {
  const t = useTranslations("createTicket");
  return (
    <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
      <button type="button" aria-label={t("back")} onClick={onBack} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
        <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
      </button>
      <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
        <div className="text-[18px] text-ink font-bold whitespace-nowrap">{ct.replace ? t("titleReplace") : t("titleCreate")}</div>
        <div className="max-w-full truncate text-[12px] text-ink-2 font-normal whitespace-nowrap">{subtitle}</div>
      </div>
      {!ct.replace && <DraftIndicator mobile />}
    </div>
  );
}

/** C-M03 · langkah percakapan sampai lampiran; begitu siap ringkasan → pindah ke C-M04. */
export function CreateTicketMobileChat({ replaceError, ...props }: CreateTicketProps & { replaceError?: ReplaceError | null }) {
  const ct = useCreateTicket(props);
  const t = useTranslations("CM03");
  const tc = useTranslations("createTicket");
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);
  const textStep = !ct.detecting && (ct.step === "describe" || ct.step === "expected");

  const { step, ready, detecting, flush } = ct;
  useEffect(() => {
    if (!ready || detecting || step !== "summary" || leaving) return;
    setLeaving(true);
    void flush().then(() => router.push(`/c-m04${qs(ct)}`));
  }, [ready, detecting, step, leaving, flush, router, ct]);

  const historyLen = ct.answers.history.length;
  useEffect(() => {
    if (ready) endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [ready, step, historyLen, detecting]);

  const onBack = () => {
    // Kembali = ubah jawaban sebelumnya (PRD §8.5 no. 6); di langkah pertama = tinggalkan halaman.
    if (ct.back()) return;
    if (window.history.length > 1) router.back();
    else router.push("/c-m02");
  };

  return (
    <>
      <Header ct={ct} subtitle={tc("stepOf", { n: ct.stepInfo.n, label: ct.stepInfo.label })} onBack={onBack} />
      {/* Chat */}
      <div className="w-full flex-1 flex flex-col gap-[14px] pt-[8px] px-[16px] pb-[16px] items-start">
        <ReplaceBanner ct={ct} error={replaceError} />
        {historyLen > 0 && !ct.replace && (
          <button type="button" onClick={() => void ct.reset()} className="flex items-center gap-[4px] self-end text-[12px] font-semibold text-ink-3">
            <RotateCcwIcon className="size-[12px]" /> {tc("startOver")}
          </button>
        )}
        <ChatFlow ct={ct} mobile />
        {step === "summary" && (
          <BotRow>
            <div className="flex items-center gap-[6px] py-[10px] text-[13px] text-ink-2">
              <LoaderCircleIcon className="size-[14px] animate-spin" /> {t("preparing")}
            </div>
          </BotRow>
        )}
        <div ref={endRef} />
      </div>
      {/* Composer Area */}
      <div className="mt-auto sticky bottom-0 z-20 w-full h-fit shrink-0 flex pt-[10px] px-[12px] pb-[24px] items-start bg-surface border-t border-line -mt-[0.5px]">
        <div className="flex-1 h-[48px] flex gap-[8px] pr-[6px] pl-[12px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full min-w-0">
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => ct.addFiles(e.target.files).then(() => (e.target.value = ""))} />
          <button type="button" aria-label={tc("attachFile")} onClick={() => fileRef.current?.click()} disabled={ct.uploading} className="shrink-0">
            {ct.uploading ? <LoaderCircleIcon className="size-[18px] shrink-0 animate-spin text-ink-2" /> : <PaperclipIcon className="size-[18px] shrink-0 text-ink-2" />}
          </button>
          <input
            type="text"
            data-reply
            value={ct.input}
            disabled={!textStep}
            onChange={(e) => ct.setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void ct.submitText();
              }
            }}
            placeholder={textStep ? (ct.step === "describe" ? tc("describePlaceholder") : t("typeAnswer")) : tc("pickAbove")}
            aria-label={t("typeAnswerLabel")}
            className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 disabled:cursor-not-allowed"
          />
          <button
            type="button"
            aria-label={tc("send")}
            onClick={() => void ct.submitText()}
            disabled={!textStep || !ct.input.trim()}
            className="size-[38px] shrink-0 flex justify-center items-center bg-primary rounded-full disabled:opacity-45"
          >
            <SendIcon className="size-[16px] shrink-0 text-white" />
          </button>
        </div>
      </div>
    </>
  );
}

/** C-M04 · Kartu Ringkasan; Konfirmasi & Kirim → C-M05. */
export function CreateTicketMobileSummary({ replaceError, ...props }: CreateTicketProps & { replaceError?: ReplaceError | null }) {
  const ct = useCreateTicket({ ...props, refresh: false });
  const t = useTranslations("CM04");
  const tc = useTranslations("createTicket");
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  // Belum ada jawaban (dibuka langsung) → kembali ke chat.
  const { step, ready, done } = ct;
  useEffect(() => {
    if (ready && !done && step !== "summary" && !leaving) {
      setLeaving(true);
      router.replace(`/c-m03${qs(ct)}`);
    }
  }, [ready, done, step, leaving, router, ct]);

  const onBack = async () => {
    setLeaving(true);
    ct.back();
    await ct.flush();
    router.push(`/c-m03${qs(ct)}`);
  };

  const a = ct.answers;
  const last = a.history[a.history.length - 1];
  const lastReply = last === "attach" ? (a.attachments.length ? tc("attachmentsReply", { count: a.attachments.length }) : tc("skip")) : last === "expected" ? a.expected : null;

  return (
    <>
      <Header ct={ct} subtitle={tc("stepOf", { n: 4, label: tc("steps.summary") })} onBack={() => void onBack()} />
      {/* Chat */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[8px] px-[16px] pb-[16px] items-start">
        <ReplaceBanner ct={ct} error={replaceError} />
        {lastReply && !ct.replace && <UserBubble>{lastReply}</UserBubble>}
        <BotRow>
          <BotBubble mobile>{ct.replace ? t("introReplace") : t("intro")}</BotBubble>
        </BotRow>
        {step === "summary" && <SummaryCard ct={ct} mobile onSubmitted={(n) => router.push(`/c-m05?no=${encodeURIComponent(n)}`)} />}
        <div className="w-full h-fit shrink-0 flex gap-[6px] justify-center items-center">
          <PencilIcon className="size-[12px] shrink-0 text-ink-3" />
          <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{t("tapToEdit")}</div>
        </div>
      </div>
    </>
  );
}
