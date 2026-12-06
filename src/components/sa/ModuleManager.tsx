"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { LayersIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react";
import { deleteModuleAction, saveModuleAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { SAHeader } from "./SAHeader";
import { BTN_PRIMARY, FieldLabel, Row, SheetPanel, TextBox, Toggle } from "./ui";

export type ModuleItem = { id: number; name: string; keywords: string[]; isActive: boolean; tickets: number };

type Draft = { id?: number; name: string; keywords: string; isActive: boolean; tickets: number };

/**
 * SA-M04 · daftar modul + kata kunci (deteksi modul di Buat Tiket) dengan tambah / ubah / hapus.
 * Modul yang sudah dipakai tiket hanya dinonaktifkan oleh service agar riwayat tetap utuh.
 */
export function ModuleManager({ modules, canCreate, canUpdate, canDelete }: { modules: ModuleItem[]; canCreate: boolean; canUpdate: boolean; canDelete: boolean }) {
  const t = useTranslations("SAM04");
  const ts = useTranslations("sa");
  const tc = useTranslations("common");
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const save = useAction(saveModuleAction, { success: (id) => (draft?.id ? t("toast.updated") : t("toast.added", { id })), onSuccess: () => setDraft(null) });
  const remove = useAction(deleteModuleAction, { success: t("toast.removed"), onSuccess: () => setDraft(null) });

  const term = q.trim().toLowerCase();
  const shown = term ? modules.filter((m) => m.name.toLowerCase().includes(term) || m.keywords.some((k) => k.includes(term))) : modules;

  return (
    <>
      <SAHeader
        title={t("title")}
        subtitle={t("subtitle", { count: modules.filter((m) => m.isActive).length })}
        back="/sa-m01"
        actions={
          canCreate && (
            <button
              type="button"
              aria-label={t("add")}
              onClick={() => setDraft({ name: "", keywords: "", isActive: true, tickets: 0 })}
              className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full"
            >
              <PlusIcon className="size-[18px] text-ink" />
            </button>
          )
        }
      />
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        <label className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
          <SearchIcon className="size-[16px] shrink-0 text-ink-3" />
          <input type="search" placeholder={t("search")} aria-label={t("searchLabel")} value={q} onChange={(e) => setQ(e.target.value)} className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
        </label>
        {shown.length === 0 && (
          <div className="w-full flex flex-col items-center gap-[8px] py-[40px] text-center">
            <LayersIcon className="size-[28px] text-ink-3" />
            <div className="text-[14px] font-semibold text-ink">{term ? t("noMatch") : t("empty")}</div>
          </div>
        )}
        {shown.map((m) => (
          <button
            type="button"
            key={m.id}
            disabled={!canUpdate && !canDelete}
            onClick={() => setDraft({ id: m.id, name: m.name, keywords: m.keywords.join(", "), isActive: m.isActive, tickets: m.tickets })}
            className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] text-left hover:bg-canvas disabled:cursor-default"
          >
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <div className="text-[14px] text-ink font-bold truncate min-w-0">{m.name}</div>
              <div className="flex-1 h-[1px] flex items-start" />
              {m.isActive ? (
                <Badge tone="green" size="sm" dot>
                  {ts("active")}
                </Badge>
              ) : (
                <Badge tone="gray" size="sm" dot>
                  {ts("inactive")}
                </Badge>
              )}
            </div>
            <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">{t("keywordsLine", { keywords: m.keywords.length ? m.keywords.join(", ") : "—" })}</div>
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{t("tickets", { count: m.tickets })}</div>
          </button>
        ))}
      </div>
      <Dialog open={!!draft} onClose={() => setDraft(null)} variant="sheet" label={draft?.id ? t("edit") : t("add")}>
        {draft && (
          <SheetPanel
            title={draft.id ? t("edit") : t("add")}
            subtitle={draft.id ? t("usedBy", { count: draft.tickets }) : undefined}
            footer={
              <>
                {draft.id && canDelete && (
                  <ConfirmButton
                    className={buttonClass("secondary", "md", "h-[48px] px-[14px] gap-[6px] text-primary")}
                    spec={{
                      icon: Trash2Icon,
                      tone: "danger",
                      title: t("delete.title", { name: draft.name }),
                      description: draft.tickets > 0 ? t("delete.used", { count: draft.tickets }) : t("delete.unused"),
                      confirm: draft.tickets > 0 ? t("delete.deactivate") : tc("delete"),
                    }}
                    onConfirm={() => remove.call(draft.id!)}
                  >
                    <Trash2Icon className="size-[15px]" /> {tc("delete")}
                  </ConfirmButton>
                )}
                {(draft.id ? canUpdate : canCreate) && (
                  <button
                    type="button"
                    className={BTN_PRIMARY}
                    disabled={draft.name.trim().length < 2 || save.pending}
                    onClick={() => save.call({ id: draft.id, name: draft.name, keywords: draft.keywords.split(/[,;\n]/), isActive: draft.isActive })}
                  >
                    {tc("save")}
                  </button>
                )}
              </>
            }
          >
            <div className="flex flex-col gap-[6px]">
              <FieldLabel required>{t("name")}</FieldLabel>
              <TextBox label={t("name")} value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} className="w-full" maxLength={60} />
            </div>
            <div className="flex flex-col gap-[6px]">
              <FieldLabel>{t("keywords")}</FieldLabel>
              <textarea
                aria-label={t("keywords")}
                rows={3}
                value={draft.keywords}
                onChange={(e) => setDraft({ ...draft, keywords: e.target.value })}
                placeholder={t("keywordsPlaceholder")}
                className="w-full resize-none rounded-[10px] bg-surface p-[12px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line placeholder:text-ink-3 focus:outline-primary"
              />
              <div className="text-[12px] text-ink-2">{t("keywordsHint")}</div>
            </div>
            <div className="rounded-[12px] outline outline-line outline-offset-[-0.5px]">
              <Row title={ts("active")} hint={t("activeHint")} end={<Toggle label={ts("active")} checked={draft.isActive} onChange={(v) => setDraft({ ...draft, isActive: v })} />} />
            </div>
          </SheetPanel>
        )}
      </Dialog>
    </>
  );
}
