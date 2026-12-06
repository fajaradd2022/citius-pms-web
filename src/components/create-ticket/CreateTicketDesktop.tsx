"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CircleCheckIcon, LoaderCircleIcon, PaperclipIcon, PlusIcon, RotateCcwIcon, SendIcon, Undo2Icon } from "lucide-react";
import { BotRow, ChatFlow, ReplaceBanner } from "./ChatParts";
import { SummaryCard } from "./SummaryCard";
import type { ReplaceError } from "@/server/services/create-ticket-extra";
import { useCreateTicket, type CreateTicketProps } from "./use-create-ticket";
import { Button } from "@/components/ui/button";

/** Isi halaman C-D02: chat + Kartu Ringkasan + hasil sukses inline + kotak ketik (PRD §8). */
export function CreateTicketDesktop({ replaceError, ...props }: CreateTicketProps & { replaceError?: ReplaceError | null }) {
  const ct = useCreateTicket(props);
  const t = useTranslations("CD02");
  const tc = useTranslations("createTicket");
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const textStep = !ct.done && !ct.detecting && (ct.step === "describe" || ct.step === "expected");
  const n = ct.done ? 4 : ct.stepInfo.n;

  // Gulir ke pertanyaan terbaru & fokus ke kotak ketik.
  const { step, done } = ct;
  const historyLen = ct.answers.history.length;
  useEffect(() => {
    if (!ct.ready) return;
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
    if (step === "describe" || step === "expected") inputRef.current?.focus();
  }, [step, done, historyLen, ct.ready]);

  const startOver = async () => {
    await ct.reset();
    if (ct.replace) router.push("/c-d02");
  };

  return (
    <>
      {/* Chat Wrap */}
      <div className="w-full h-fit shrink-0 flex flex-col pt-[28px] px-[32px] items-center max-md:px-[16px]">
        <div className="w-full max-w-[760px] h-fit shrink-0 flex flex-col gap-[18px] items-start">
          <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{ct.done ? t("done") : tc("stepOf", { n, label: ct.stepInfo.label })}</div>
            {!ct.done && ct.answers.history.length > 0 && !ct.replace && (
              <button type="button" onClick={startOver} className="flex items-center gap-[4px] text-[12px] font-semibold text-ink-3 hover:text-primary">
                <RotateCcwIcon className="size-[12px]" /> {tc("startOver")}
              </button>
            )}
            <div className="flex-1 h-[1px] flex items-start" />
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={`w-[48px] shrink-0 h-[4px] rounded-[2px] ${i <= n ? "bg-primary" : "bg-line"}`} />
            ))}
          </div>

          <ReplaceBanner ct={ct} error={replaceError} />

          <ChatFlow ct={ct} summary={<SummaryCard ct={ct} />} />

          {ct.done && (
            <BotRow>
              <div className="w-fit max-w-full h-fit flex flex-col gap-[12px] py-[12px] px-[14px] items-start bg-success-tint rounded-[4px_14px_14px_14px]">
                <div className="flex gap-[8px] items-start">
                  <CircleCheckIcon className="mt-[2px] size-[16px] shrink-0 text-success-dark" />
                  <div className="text-[14px] leading-[21px] text-success-dark">
                    {t.rich("success", { number: ct.done.number, b: (c) => <span className="font-semibold">{c}</span> })}
                    {ct.replace && <span className="block">{t("replaced", { number: ct.replace.number })}</span>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-[8px]">
                  <Button href={`/c-d04?no=${encodeURIComponent(ct.done.number)}`} className="h-[38px]">
                    {t("viewTicket")}
                  </Button>
                  <Button variant="secondary" onClick={startOver} icon={PlusIcon} className="h-[38px] px-[14px]">
                    {t("createAnother")}
                  </Button>
                </div>
              </div>
            </BotRow>
          )}
          <div ref={endRef} className="scroll-mb-[110px]" />
        </div>
      </div>

      {/* Composer Area */}
      {!ct.done && (
        <div className="mt-auto sticky bottom-0 z-10 w-full h-fit shrink-0 flex pt-[16px] px-[32px] pb-[24px] justify-center items-start bg-gradient-to-t from-canvas via-canvas to-transparent max-md:px-[16px]">
          <div className="w-full max-w-[760px] shrink-0 min-h-[56px] shadow-[0px_4px_16px_#1118270F] flex gap-[10px] py-[8px] pr-[8px] pl-[16px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
            <input ref={fileRef} type="file" multiple hidden onChange={(e) => ct.addFiles(e.target.files).then(() => (e.target.value = ""))} />
            <button type="button" aria-label={tc("attachFile")} title={tc("attachFile")} onClick={() => fileRef.current?.click()} disabled={ct.uploading} className="shrink-0 rounded-[8px] p-[4px] hover:bg-canvas">
              {ct.uploading ? <LoaderCircleIcon className="size-[18px] shrink-0 animate-spin text-ink-2" /> : <PaperclipIcon className="size-[18px] shrink-0 text-ink-2" />}
            </button>
            <textarea
              ref={inputRef}
              data-reply
              rows={1}
              value={ct.input}
              disabled={!textStep}
              onChange={(e) => ct.setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void ct.submitText();
                }
              }}
              placeholder={textStep ? (ct.step === "describe" ? tc("describePlaceholder") : t("typeAnswer")) : ct.step === "summary" ? t("checkSummary") : tc("pickAbove")}
              aria-label={t("typeAnswerLabel")}
              className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3 w-full resize-none leading-[21px] max-h-[120px] [field-sizing:content] disabled:cursor-not-allowed"
            />
            {ct.answers.history.length > 0 && (
              <Button variant="ghost" size="sm" onClick={ct.back} disabled={ct.detecting || ct.submitting} icon={Undo2Icon} className="disabled:opacity-50">
                {tc("back")}
              </Button>
            )}
            <button
              type="button"
              aria-label={tc("send")}
              onClick={() => void ct.submitText()}
              disabled={!textStep || !ct.input.trim()}
              className="size-[40px] shrink-0 flex justify-center items-center bg-primary rounded-[10px] text-left hover:bg-primary-hover disabled:opacity-45"
            >
              <SendIcon className="size-[18px] shrink-0 text-white" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
