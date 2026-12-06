"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronRightIcon, MessageSquareTextIcon } from "lucide-react";
import { saveTemplateAction, sendWaTestAction } from "@/app/actions/admin";
import { useAction } from "@/components/app/use-action";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { useEventName } from "./sa-labels";
import { BTN_PRIMARY, Row, SheetPanel, Toggle } from "./ui";

export type TemplateItem = {
  event: string;
  name: string;
  id: { body: string; isActive: boolean; custom: boolean };
  en: { body: string; isActive: boolean; custom: boolean };
};

type Lang = "id" | "en";

/** Tombol "Tes" kartu status WAHA - kirim pesan tes ke nomor WA Super Admin sendiri. */
export function WaTestButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const t = useTranslations("sa.waTest");
  const test = useAction(sendWaTestAction, { success: t("queued"), description: t("queuedDesc"), refresh: false });
  return (
    <button type="button" disabled={test.pending} onClick={() => test.call()} className={className}>
      {children}
    </button>
  );
}

/**
 * SA-M05 · daftar template pesan WA per event (PRD §10.2–10.3) dengan pilihan bahasa ID/EN.
 * Ketuk → ubah isi + aktif/nonaktif → `saveTemplateAction`. Variabel ditulis `{nama}`.
 */
export function TemplateManager({ templates, canUpdate }: { templates: TemplateItem[]; canUpdate: boolean }) {
  const t = useTranslations("SAM05");
  const ts = useTranslations("sa");
  const eventName = useEventName();
  const [lang, setLang] = useState<Lang>("id");
  const [edit, setEdit] = useState<{ event: string; name: string; body: string; isActive: boolean } | null>(null);
  const save = useAction(saveTemplateAction, { success: t("toast.saved"), onSuccess: () => setEdit(null) });

  return (
    <>
      <div role="group" aria-label={t("langLabel")} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
        {(["id", "en"] as const).map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={lang === l}
            onClick={() => setLang(l)}
            className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group"
          >
            <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">{t(`lang.${l}`)}</div>
          </button>
        ))}
      </div>
      <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
        <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("templates", { count: templates.length })}</div>
        <Card as="div" padded={false} className="h-fit shrink-0">
          {templates.map((tm, i) => {
            const tpl = tm[lang];
            const preview = tpl.body.split("\n").find((l) => l.trim()) ?? "";
            return (
              <button
                type="button"
                key={tm.event}
                disabled={!canUpdate}
                onClick={() => setEdit({ event: tm.event, name: eventName(tm.event, tm.name), body: tpl.body, isActive: tpl.isActive })}
                className={`w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center text-left hover:bg-canvas disabled:cursor-default ${i < templates.length - 1 ? "border-b border-line-2" : ""}`}
              >
                <div className={`size-[34px] shrink-0 flex justify-center items-center rounded-[9px] ${tpl.isActive ? "bg-success-tint" : "bg-line-2"}`}>
                  <MessageSquareTextIcon className={`size-[17px] shrink-0 ${tpl.isActive ? "text-[#15803D]" : "text-ink-3"}`} />
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                  <div className="w-full flex items-center gap-[6px] min-w-0">
                    <div className={`text-[14px] font-semibold truncate ${tpl.isActive ? "text-ink" : "text-ink-3"}`}>{eventName(tm.event, tm.name)}</div>
                    {!tpl.isActive && <span className="shrink-0 rounded-full bg-line-2 px-[6px] py-[1px] text-[10px] font-semibold text-ink-soft">{ts("inactive")}</span>}
                    {!tpl.custom && <span className="shrink-0 rounded-full bg-info-tint px-[6px] py-[1px] text-[10px] font-semibold text-info-dark">{t("builtIn")}</span>}
                  </div>
                  <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal truncate">{preview}</div>
                </div>
                <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
              </button>
            );
          })}
        </Card>
      </div>
      <Dialog open={!!edit} onClose={() => setEdit(null)} variant="sheet" label={t("editLabel")}>
        {edit && (
          <SheetPanel
            title={edit.name}
            subtitle={`${edit.event} · ${t(`lang.${lang}`)}`}
            footer={
              <button
                type="button"
                className={BTN_PRIMARY}
                disabled={edit.body.trim().length < 10 || save.pending}
                onClick={() => save.call({ event: edit.event as Parameters<typeof saveTemplateAction>[0]["event"], lang, body: edit.body, isActive: edit.isActive })}
              >
                {t("save")}
              </button>
            }
          >
            <textarea
              aria-label={t("body")}
              rows={9}
              value={edit.body}
              onChange={(e) => setEdit({ ...edit, body: e.target.value })}
              className="w-full resize-none rounded-[10px] bg-surface p-[12px] font-mono text-[13px] leading-[19px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary"
            />
            <div className="text-[12px] text-ink-2">
              {t.rich("varsHelp", { code: (chunks) => <code>{"{"}{chunks}{"}"}</code> })}
            </div>
            <div className="rounded-[12px] outline outline-line outline-offset-[-0.5px]">
              <Row title={t("send")} hint={t("sendHint")} end={<Toggle label={t("activeLabel")} checked={edit.isActive} onChange={(v) => setEdit({ ...edit, isActive: v })} />} />
            </div>
          </SheetPanel>
        )}
      </Dialog>
    </>
  );
}
