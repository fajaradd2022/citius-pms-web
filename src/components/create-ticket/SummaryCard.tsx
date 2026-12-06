"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { CheckIcon, ChevronDownIcon, FileCheckIcon, LoaderCircleIcon, PaperclipIcon, PencilIcon } from "lucide-react";
import { AttachmentChips } from "@/components/tickets/ReplyBox";
import { useLabels } from "@/i18n/labels";
import { Button } from "@/components/ui/button";
import { REQUEST_TYPES, URGENCIES, autoTitle, type CreateTicketState, type RequestType, type Urgency } from "./use-create-ticket";

function EditField({ id, locked, mobile, children }: { id: string; locked: boolean; mobile?: boolean; children: React.ReactNode }) {
  const t = useTranslations("createTicket.card");
  return (
    <>
      <div className={`flex-1 h-fit flex gap-[8px] items-center rounded-[8px] ${mobile ? "min-w-0" : ""}`}>{children}</div>
      {!locked && (
        <button type="button" aria-label={t("edit")} onClick={() => document.getElementById(id)?.focus()} className="shrink-0 rounded-[6px] p-[2px] hover:bg-canvas">
          <PencilIcon className="size-[14px] shrink-0 text-ink-3" />
        </button>
      )}
    </>
  );
}

/**
 * Kartu Ringkasan (PRD §8.3, §8.5 no. 2): wajib tampil sebelum tiket dibuat, semua isi bisa diubah langsung
 * (teks inline + dropdown), tiket baru dibuat lewat tombol "Konfirmasi & Kirim".
 */
export function SummaryCard({ ct, mobile, onSubmitted }: { ct: CreateTicketState; mobile?: boolean; onSubmitted?: (number: string) => void }) {
  const t = useTranslations("createTicket.card");
  const L = useLabels();
  const a = ct.answers;
  const locked = !!ct.done || ct.submitting;
  const fileRef = useRef<HTMLInputElement>(null);
  const labelW = mobile ? "w-[76px]" : "w-[110px]";
  const rowW = mobile ? "w-full" : "w-full max-w-[520px]";
  const row = `${rowW} h-fit shrink-0 flex gap-[12px] py-[10px] items-center border-b border-line-2 -mb-[0.5px]`;
  const label = `text-[13px] ${labelW} shrink-0 text-ink-2 font-normal`;
  const text = "text-[14px] leading-[20px] w-full min-w-0 flex-1 text-ink font-medium bg-transparent outline-none resize-none placeholder:text-ink-3 placeholder:font-normal [field-sizing:content] disabled:opacity-100";
  const selectBox = "relative flex-1 h-fit flex gap-[8px] py-[6px] px-[10px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[8px] min-w-0 focus-within:outline-primary";
  const select = "text-[14px] leading-[20px] flex-1 min-w-0 text-ink font-medium bg-transparent outline-none appearance-none pr-[18px] cursor-pointer disabled:cursor-default";

  const autoT = autoTitle(ct.moduleName, a.description);

  const submit = async () => {
    const n = await ct.submit();
    if (n) onSubmitted?.(n);
  };

  return (
    <div className={mobile ? "w-full h-fit shrink-0 flex items-start" : "w-full max-w-[560px] h-fit shrink-0 flex items-start"}>
      <div className={`flex-1 min-w-0 h-fit shadow-[0px_8px_24px_#DC262614] flex flex-col gap-[4px] ${mobile ? "p-[16px]" : "p-[20px]"} items-start bg-surface outline-[1.5px] outline-primary outline-offset-[-0.75px] rounded-[14px]`}>
        <div className="w-full h-fit shrink-0 flex gap-[8px] pb-[8px] items-center flex-wrap">
          <FileCheckIcon className="size-[18px] shrink-0 text-primary" />
          <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
          <div className="flex-1 h-[1px] flex items-start" />
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{ct.done ? t("sent") : t("editable")}</div>
        </div>

        <div className={row}>
          <label htmlFor="ct-title" className={label}>
            {t("fieldTitle")}
          </label>
          <EditField locked={locked} mobile={mobile} id="ct-title">
            <textarea
              id="ct-title"
              rows={1}
              maxLength={100}
              disabled={locked}
              value={a.title || autoT}
              placeholder={t("titlePlaceholder")}
              onChange={(e) => ct.update({ title: e.target.value.replace(/\n/g, " ") })}
              className={text}
            />
          </EditField>
        </div>

        <div className={row}>
          <label htmlFor="ct-module" className={label}>
            {t("module")}
          </label>
          <div className={selectBox}>
            <select id="ct-module" disabled={locked} value={a.moduleId ?? ""} onChange={(e) => ct.update({ moduleId: Number(e.target.value) || null, detectedModule: false })} className={select}>
              {a.moduleId == null && <option value="">{t("pickModule")}</option>}
              {ct.modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-[10px] size-[14px] shrink-0 text-ink-3" />
          </div>
        </div>

        <div className={row}>
          <label htmlFor="ct-type" className={label}>
            {t("type")}
          </label>
          <div className={selectBox}>
            <select
              id="ct-type"
              disabled={locked || !!ct.replace}
              value={a.type ?? ""}
              onChange={(e) => ct.update({ type: (e.target.value || null) as RequestType | null, detectedType: false })}
              className={select}
            >
              {!a.type && <option value="">{t("pickType")}</option>}
              {REQUEST_TYPES.map((r) => (
                <option key={r} value={r}>
                  {L.requestType(r)}
                </option>
              ))}
            </select>
            {!ct.replace && <ChevronDownIcon className="pointer-events-none absolute right-[10px] size-[14px] shrink-0 text-ink-3" />}
          </div>
        </div>

        <div className={row}>
          <label htmlFor="ct-desc" className={label}>
            {t("problem")}
          </label>
          <EditField locked={locked} mobile={mobile} id="ct-desc">
            <textarea id="ct-desc" rows={1} maxLength={5000} disabled={locked} value={a.description} placeholder={t("problemPlaceholder")} onChange={(e) => ct.update({ description: e.target.value })} className={text} />
          </EditField>
        </div>

        <div className={row}>
          <label htmlFor="ct-expected" className={label}>
            {t("expected")}
          </label>
          <EditField locked={locked} mobile={mobile} id="ct-expected">
            <textarea
              id="ct-expected"
              rows={1}
              maxLength={5000}
              disabled={locked}
              value={a.expected}
              placeholder={a.type === "QUESTION" ? t("optional") : t("expectedPlaceholder")}
              onChange={(e) => ct.update({ expected: e.target.value })}
              className={text}
            />
          </EditField>
        </div>

        <div className={row}>
          <label htmlFor="ct-urgency" className={label}>
            {t("urgency")}
          </label>
          <div className={selectBox}>
            <select id="ct-urgency" disabled={locked} value={a.urgency} onChange={(e) => ct.update({ urgency: e.target.value as Urgency })} className={select}>
              {URGENCIES.map((u) => (
                <option key={u} value={u}>
                  {L.urgency(u)}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-[10px] size-[14px] shrink-0 text-ink-3" />
          </div>
        </div>

        <div className="w-full h-fit shrink-0 flex gap-[12px] py-[10px] items-center">
          <div className={label}>{t("attachments")}</div>
          <div className="flex-1 h-fit flex gap-[8px] items-center rounded-[8px] min-w-0">
            {a.attachments.length ? (
              <AttachmentChips files={a.attachments} onRemove={locked ? undefined : ct.removeFile} />
            ) : (
              <div className="text-[14px] leading-[20px] flex-1 text-ink font-medium">—</div>
            )}
          </div>
          {!locked && (
            <>
              <input ref={fileRef} type="file" multiple hidden onChange={(e) => ct.addFiles(e.target.files).then(() => (e.target.value = ""))} />
              <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()} loading={ct.uploading} icon={PaperclipIcon} className="disabled:opacity-60">
                {t("attach")}
              </Button>
            </>
          )}
        </div>

        {!ct.done && (
          <div className={`w-full h-fit shrink-0 flex ${mobile ? "flex-col" : ""} gap-[10px] pt-[12px] items-start`}>
            <Button
              size="lg"
              onClick={submit}
              disabled={ct.submitting || ct.uploading || a.moduleId == null || !a.type}
              className={`${mobile ? "w-full" : "flex-1"} px-[24px] text-[16px] disabled:opacity-50`}
            >
              {t("submit")}
              {ct.submitting ? <LoaderCircleIcon className="size-[16px] shrink-0 animate-spin" /> : <CheckIcon className="size-[16px] shrink-0" />}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
