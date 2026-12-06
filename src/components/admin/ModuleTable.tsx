"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { PencilIcon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import { deleteModuleAction, saveModuleAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { ChipEditor, Toggle } from "@/components/admin/settings-ui";

/**
 * Tabel Modul & Kata Kunci (T-D10b): data `listModules` (modul + jumlah tiket). Kata kunci dipakai deteksi modul
 * di halaman Buat Tiket. Chip ×/+ langsung disimpan (`saveModuleAction`); modul yang sudah dipakai tiket hanya dinonaktifkan.
 */
export type ModuleRow = { id: number; name: string; keywords: string[]; isActive: boolean; tickets: number };

const HEAD = "text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap";
const COLS = ["keywords", "status", "tickets"] as const;

export function ModuleTable({ rows, canCreate, canUpdate, canDelete }: { rows: ModuleRow[]; canCreate: boolean; canUpdate: boolean; canDelete: boolean }) {
  const t = useTranslations("admin.modules");
  const tu = useTranslations("admin.ui");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [edit, setEdit] = useState<ModuleRow | "new" | null>(null);
  const save = useAction(saveModuleAction, { success: t("keywordsSavedToast"), description: t("keywordsSavedToastDesc") });
  const del = useAction(deleteModuleAction, { success: t("deletedToast"), description: t("deletedToastDesc") });
  const colLabel = (c: (typeof COLS)[number]) => t(`cols.${c}`);
  const show = (c: (typeof COLS)[number]) => !hidden.has(c);
  const hasActions = canUpdate || canDelete;
  return (
    <>
      <TableToolbar
        exportName={t("exportName")}
        columns={[t("cols.module"), ...COLS.map(colLabel)]}
        exportTable={{ table: "modules", columnKeys: { [t("cols.module")]: "name", [colLabel("keywords")]: "keywords", [colLabel("tickets")]: "tickets", [colLabel("status")]: "status" } }}
        onColumnsChange={(h) => setHidden(new Set(COLS.filter((c) => h.has(colLabel(c)))))}
        actions={
          canCreate && (
            <Button size="sm" icon={PlusIcon} onClick={() => setEdit("new")}>
              {t("add")}
            </Button>
          )
        }
      />
      <div data-table-scroll role="table" aria-label={t("listLabel")} className="w-full overflow-x-auto">
        <div role="row" className="w-full min-w-[960px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px] max-w-full">
          <div role="columnheader" className="w-[200px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{t("head.module")}</div></div>
          {show("keywords") && <div role="columnheader" className="flex-1 h-full flex px-[12px] items-center"><div className="text-[11px] text-ink-2 font-bold tracking-[0.4px]">{t("head.keywords")}</div></div>}
          {show("status") && <div role="columnheader" className="w-[110px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{tu("status")}</div></div>}
          {show("tickets") && <div role="columnheader" className="w-[110px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{t("head.tickets")}</div></div>}
          {hasActions && <div role="columnheader" className="w-[100px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{tu("actions")}</div></div>}
        </div>
        {rows.map((m, i) => (
          <div key={m.id} role="row" className={`w-full min-w-[960px] min-h-[56.5px] shrink-0 flex items-stretch border-b border-line-2 -mb-[0.5px] ${i % 2 ? "bg-[#FCFCFD]" : "bg-surface"}`}>
            <div role="cell" className="w-[200px] shrink-0 flex px-[12px] items-center">
              <div className={`text-[13px] leading-[18px] flex-1 font-semibold ${m.isActive ? "text-ink" : "text-ink-3"}`}>{m.name}</div>
            </div>
            {show("keywords") && (
              <div role="cell" className="flex-1 min-w-0 flex py-[8px] px-[12px] items-center">
                <InlineKeywords module={m} canUpdate={canUpdate} onSave={(keywords) => save.call({ id: m.id, name: m.name, keywords, isActive: m.isActive })} />
              </div>
            )}
            {show("status") && (
              <div role="cell" className="w-[110px] shrink-0 flex px-[12px] items-center">
                <Badge tone={m.isActive ? "green" : "gray"} size="sm" dot>
                  {m.isActive ? tu("active") : tu("inactive")}
                </Badge>
              </div>
            )}
            {show("tickets") && (
              <div role="cell" className="w-[110px] shrink-0 flex px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{m.tickets}</div>
              </div>
            )}
            {hasActions && (
              <div role="cell" className="w-[100px] shrink-0 flex gap-[4px] px-[12px] items-center">
                {canUpdate && (
                  <button type="button" aria-label={tu("edit")} title={tu("edit")} onClick={() => setEdit(m)} className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] hover:brightness-95">
                    <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                  </button>
                )}
                {canDelete && (
                  <ConfirmButton
                    className="size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] hover:brightness-95"
                    spec={{
                      icon: Trash2Icon,
                      tone: "danger",
                      title: m.tickets > 0 ? t("deactivateTitle", { name: m.name }) : t("deleteTitle", { name: m.name }),
                      description: m.tickets > 0 ? t("deactivateDesc", { count: m.tickets }) : t("deleteDesc"),
                      confirm: m.tickets > 0 ? t("deactivate") : tu("delete"),
                      confirmIcon: Trash2Icon,
                    }}
                    onConfirm={() => del.call(m.id)}
                  >
                    <Trash2Icon aria-label={tu("delete")} className="size-[14px] shrink-0 text-primary-hover" />
                  </ConfirmButton>
                )}
              </div>
            )}
          </div>
        ))}
        {rows.length === 0 && <div className="w-full px-[16px] py-[28px] text-center text-[13px] text-ink-3">{t("empty")}</div>}
      </div>
      {edit && <ModuleDialog key={edit === "new" ? "new" : edit.id} module={edit === "new" ? null : edit} onClose={() => setEdit(null)} />}
    </>
  );
}

/** Chip kata kunci di baris tabel: × hapus, "+ tambah" → Enter simpan (langsung ke server). */
function InlineKeywords({ module: m, canUpdate, onSave }: { module: ModuleRow; canUpdate: boolean; onSave: (k: string[]) => Promise<unknown> }) {
  const t = useTranslations("admin.modules");
  const tu = useTranslations("admin.ui");
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const commit = async () => {
    const add = text
      .split(/[,;]/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s && !m.keywords.includes(s));
    setText("");
    setAdding(false);
    if (add.length) await onSave([...m.keywords, ...add]);
  };
  return (
    <div className="flex flex-wrap gap-[6px] items-center">
      {m.keywords.map((k) => (
        <div key={k} className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
          <span className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">{k}</span>
          {canUpdate && (
            <button type="button" aria-label={tu("removeKeyword", { keyword: k })} onClick={() => onSave(m.keywords.filter((x) => x !== k))} className="text-ink-3 hover:text-primary">
              <XIcon className="size-[10px]" />
            </button>
          )}
        </div>
      ))}
      {m.keywords.length === 0 && !adding && <span className="text-[12px] text-ink-3">{t("noKeywords")}</span>}
      {canUpdate &&
        (adding ? (
          <input
            autoFocus
            aria-label={t("addKeywordTo", { name: m.name })}
            value={text}
            placeholder={t("keywordPlaceholder")}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.currentTarget.blur(); // simpan lewat onBlur (sekali saja)
              } else if (e.key === "Escape") {
                setText("");
                setAdding(false);
              }
            }}
            onBlur={commit}
            className="h-[24px] w-[140px] rounded-full bg-surface px-[8px] text-[12px] text-ink outline outline-primary outline-offset-[-0.5px]"
          />
        ) : (
          <button type="button" onClick={() => setAdding(true)} className="text-[12px] text-primary font-semibold whitespace-nowrap hover:underline">
            {t("addInline")}
          </button>
        ))}
    </div>
  );
}

const FIELD = "h-[40px] w-full rounded-[10px] bg-surface px-[12px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary";

function ModuleDialog({ module: m, onClose }: { module: ModuleRow | null; onClose: () => void }) {
  const t = useTranslations("admin.modules");
  const tu = useTranslations("admin.ui");
  const tc = useTranslations("common");
  const [name, setName] = useState(m?.name ?? "");
  const [keywords, setKeywords] = useState<string[]>(m?.keywords ?? []);
  const [isActive, setIsActive] = useState(m?.isActive ?? true);
  const { call, pending } = useAction(saveModuleAction, { success: m ? t("updatedToast") : t("addedToast"), description: tu("auditLogged"), onSuccess: onClose });
  const valid = name.trim().length >= 2;
  return (
    <Dialog open onClose={onClose} label={m ? t("editTitle", { name: m.name }) : t("addTitle")}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) call({ id: m?.id, name: name.trim(), keywords, isActive });
        }}
        className="flex w-full max-w-[520px] flex-col gap-[14px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]"
      >
        <h2 className="text-[17px] font-bold text-ink">{m ? t("editTitle", { name: m.name }) : t("addTitle")}</h2>
        <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
          {t("name")}
          <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder={t("namePlaceholder")} className={FIELD} />
        </label>
        <div className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
          {t("keywords")}
          <span className="text-[12px] font-normal text-ink-2">{t("keywordsHint")}</span>
          <ChipEditor label={t("keywordsLabel")} items={keywords} onChange={setKeywords} />
        </div>
        <div className="flex items-center gap-[12px] rounded-[10px] bg-canvas p-[12px]">
          <Toggle label={t("activeLabel")} checked={isActive} onChange={setIsActive} />
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold text-ink">{isActive ? tu("active") : tu("inactive")}</span>
            <span className="text-[12px] text-ink-2">{t("inactiveHint")}</span>
          </div>
        </div>
        <div className="flex justify-end gap-[10px]">
          <DialogClose className={buttonClass("secondary", "md")}>{tc("cancel")}</DialogClose>
          <Button type="submit" disabled={!valid || pending} className="disabled:opacity-50">
            {tc("save")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
