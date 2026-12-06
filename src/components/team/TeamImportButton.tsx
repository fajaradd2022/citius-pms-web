"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, DownloadIcon, FileSpreadsheetIcon, LoaderCircleIcon, PencilIcon, Trash2Icon, UploadIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { Button, buttonClass } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VALIDATION_KEYS } from "@/components/customer/ImportWizard";

/**
 * Import tiket massal versi tim (PRD §7.8) - ringkas: unduh template → pilih file → pratinjau hasil validasi
 * (baris bisa diedit / dihapus lalu divalidasi ulang, PRD §16) → import baris valid.
 * Memakai endpoint yang sama dengan C-D10 (`/api/import`), audiens ditentukan server dari sesi.
 */
type Validated = { index: number; values: Record<string, string>; errors: Record<string, string>; warnings: Record<string, string>; state: "valid" | "warning" | "error" };
type Row = Validated & { rowNo: number };
type Col = { key: string; header: string; required?: boolean };
type Preview = { fileName: string; columns: Col[]; rows: Row[] };
const STATE_TONE = { valid: "green", warning: "yellow", error: "red" } as const;

export function TeamImportButton() {
  const t = useTranslations("team.import");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" size="sm" icon={UploadIcon} onClick={() => setOpen(true)}>
        {t("button")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} label={t("dialog")}>
        {open && <ImportPanel onDone={() => setOpen(false)} />}
      </Dialog>
    </>
  );
}

function ImportPanel({ onDone }: { onDone: () => void }) {
  const t = useTranslations("team.import");
  const ti = useTranslations("customer.import");
  const tc = useTranslations("common");
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [createCards, setCreateCards] = useState(true);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const colLabel = (c: Col) => (ti.has(`col.${c.key}`) ? ti(`col.${c.key}`) : c.header);
  const valMsg = (m: string) => (VALIDATION_KEYS[m] ? ti(`val.${VALIDATION_KEYS[m]}`) : m);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch("/api/import", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? t("unreadable"));
      setEditing(null);
      setPreview({ fileName: json.fileName, columns: json.columns ?? [], rows: (json.rows as Validated[]).map((r) => ({ ...r, rowNo: r.index + 2 })) });
    } catch (e) {
      toast((e as Error).message, { tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  /** Validasi ulang semua baris setelah edit / hapus - hasil dipetakan kembali per posisi (nomor baris Excel tetap). */
  const revalidate = async (rows: Row[]) => {
    if (!preview) return false;
    setPreview({ ...preview, rows });
    if (!rows.length) return true;
    setBusy(true);
    try {
      const res = await fetch("/api/import", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "validate", rows: rows.map((r) => r.values) }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? t("failed"));
      setPreview({ ...preview, rows: rows.map((r, i) => ({ ...r, ...(json.rows as Validated[])[i], rowNo: r.rowNo })) });
      return true;
    } catch (e) {
      toast((e as Error).message, { tone: "error" });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveEdit = async (row: Row) => {
    if (!preview) return;
    const values = { ...row.values, ...Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, v.trim()])) };
    if (await revalidate(preview.rows.map((r) => (r.rowNo === row.rowNo ? { ...r, values } : r)))) {
      setEditing(null);
      toast(ti("rowRevalidated", { row: row.rowNo }), { tone: "info", duration: 2000 });
    }
  };

  const removeRow = async (row: Row) => {
    if (!preview) return;
    if (editing === row.rowNo) setEditing(null);
    if (await revalidate(preview.rows.filter((r) => r.rowNo !== row.rowNo))) toast(ti("rowRemoved", { row: row.rowNo }), { tone: "info", duration: 2000 });
  };

  const commit = async () => {
    if (!preview) return;
    setBusy(true);
    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "commit", rows: preview.rows.map((r) => r.values), fileName: preview.fileName, createCards, notifyGroup: false }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? t("failed"));
      toast(t("done", { count: json.success }), { tone: "success", description: json.failed?.length ? t("skipped", { count: json.failed.length }) : undefined });
      onDone();
      router.refresh();
    } catch (e) {
      toast((e as Error).message, { tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  const ok = preview?.rows.filter((r) => r.state !== "error").length ?? 0;
  const bad = preview?.rows.filter((r) => r.state === "error") ?? [];
  const ICON_BTN = "flex size-[28px] shrink-0 items-center justify-center rounded-[6px] hover:brightness-95 disabled:opacity-50";

  return (
    <div className="flex w-full max-w-[640px] flex-col gap-[16px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]">
      <div className="flex items-start gap-[14px]">
        <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-success-tint text-success-dark">
          <FileSpreadsheetIcon className="size-[22px]" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
          <h2 className="text-[17px] font-bold text-ink">{t("title")}</h2>
          <p className="text-[14px] leading-[21px] text-ink-2">{t("intro")}</p>
        </div>
        <DialogClose aria-label={t("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
          <XIcon className="size-[18px]" />
        </DialogClose>
      </div>
      <div className="flex flex-wrap gap-[10px]">
        <a href="/api/import" download className={buttonClass("secondary", "sm", "px-[14px] py-[9px]")}>
          <DownloadIcon className="size-[14px]" /> {t("template")}
        </a>
        <input ref={fileRef} type="file" accept=".xlsx" hidden onChange={(e) => upload(e.target.files?.[0]).then(() => (e.target.value = ""))} />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="flex items-center gap-[8px] rounded-[10px] bg-ink px-[14px] py-[9px] text-[13px] font-semibold text-white disabled:opacity-60">
          {busy && !preview ? <LoaderCircleIcon className="size-[14px] animate-spin" /> : <UploadIcon className="size-[14px]" />}
          {preview ? t("replace") : t("choose")}
        </button>
      </div>
      {preview && (
        <div className="flex flex-col gap-[10px] rounded-[12px] bg-canvas p-[14px]">
          <div className="text-[13px] font-semibold text-ink">{preview.fileName}</div>
          <div className="flex gap-[16px] text-[13px]">
            <span className="text-success-dark">
              <b>{ok}</b> {t("ready")}
            </span>
            <span className={bad.length ? "text-primary" : "text-ink-2"}>
              <b>{bad.length}</b> {t("errors")}
            </span>
          </div>
          <div role="list" aria-label={t("previewLabel")} className="flex max-h-[300px] flex-col gap-[6px] overflow-y-auto">
            {preview.rows.map((r) => {
              const errs = Object.entries(r.errors);
              const open = editing === r.rowNo;
              return (
                <div key={r.rowNo} role="listitem" className="flex flex-col gap-[8px] rounded-[10px] bg-surface px-[12px] py-[10px] outline outline-offset-[-0.5px] outline-line">
                  <div className="flex items-center gap-[8px]">
                    <span className="shrink-0 text-[12px] font-semibold text-ink-2">{ti("row", { row: r.rowNo })}</span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">{r.values.title || ti("untitled")}</span>
                    <Badge tone={STATE_TONE[r.state]} size="sm">
                      {ti(`state.${r.state}`)}
                    </Badge>
                    <button
                      type="button"
                      aria-label={ti("editRow", { row: r.rowNo })}
                      title={tc("edit")}
                      disabled={busy}
                      onClick={() => {
                        setEditing(open ? null : r.rowNo);
                        setDraft({ ...r.values });
                      }}
                      className={`${ICON_BTN} bg-info-tint text-[#1D4ED8]`}
                    >
                      <PencilIcon className="size-[14px]" />
                    </button>
                    <button type="button" aria-label={t("deleteRow", { row: r.rowNo })} title={t("deleteRow", { row: r.rowNo })} disabled={busy} onClick={() => removeRow(r)} className={`${ICON_BTN} bg-primary-tint text-primary-hover`}>
                      <Trash2Icon className="size-[14px]" />
                    </button>
                  </div>
                  {errs.length > 0 && !open && (
                    <div className="text-[12px] leading-[17px] text-primary">
                      {errs.map(([k, m]) => `${colLabel(preview.columns.find((c) => c.key === k) ?? { key: k, header: k })} – ${valMsg(m)}`).join("; ")}
                    </div>
                  )}
                  {open && (
                    <form
                      className="grid grid-cols-2 gap-[8px] max-sm:grid-cols-1"
                      onSubmit={(e) => {
                        e.preventDefault();
                        saveEdit(r);
                      }}
                    >
                      {preview.columns.map((c) => (
                        <label key={c.key} className="flex flex-col gap-[4px] text-[12px] font-semibold text-ink-2">
                          <span>
                            {colLabel(c)}
                            {c.required && <span className="text-primary"> *</span>}
                          </span>
                          <input
                            value={draft[c.key] ?? ""}
                            onChange={(e) => setDraft({ ...draft, [c.key]: e.target.value })}
                            aria-invalid={!!r.errors[c.key]}
                            className="h-[36px] rounded-[8px] bg-surface px-[10px] text-[13px] font-normal text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary aria-invalid:outline-primary"
                          />
                          {r.errors[c.key] && <span className="text-[11px] font-normal text-primary">{valMsg(r.errors[c.key])}</span>}
                        </label>
                      ))}
                      <div className="col-span-full flex justify-end gap-[8px]">
                        <button type="button" onClick={() => setEditing(null)} className={buttonClass("secondary", "sm")}>
                          {t("cancel")}
                        </button>
                        <Button type="submit" size="sm" disabled={busy} loading={busy}>
                          {ti("saveRevalidate")}
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
          <button type="button" role="checkbox" aria-checked={createCards} onClick={() => setCreateCards((v) => !v)} className="flex items-center gap-[10px] text-left text-[13px] text-ink">
            <span className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] ${createCards ? "bg-primary" : "outline-[1.5px] outline-offset-[-0.75px] outline-line-strong"}`}>
              {createCards && <CheckIcon className="size-[12px] text-white" strokeWidth={3} />}
            </span>
            {t("createCards")}
          </button>
        </div>
      )}
      <div className="flex justify-end gap-[10px]">
        <DialogClose className={buttonClass("secondary", "md")}>{t("cancel")}</DialogClose>
        <Button disabled={!preview || ok === 0 || busy} loading={busy && !!preview} onClick={commit}>
          {ok ? t("submit", { count: ok }) : t("submitNone")}
        </Button>
      </div>
    </div>
  );
}
