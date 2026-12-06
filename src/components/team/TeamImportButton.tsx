"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, DownloadIcon, FileSpreadsheetIcon, LoaderCircleIcon, UploadIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { Button, buttonClass } from "@/components/ui/button";

/**
 * Import tiket massal versi tim (PRD §7.8) - ringkas: unduh template → pilih file → pratinjau hasil validasi → import baris valid.
 * Memakai endpoint yang sama dengan C-D10 (`/api/import`), audiens ditentukan server dari sesi.
 */
type Validated = { index: number; values: Record<string, string>; errors: Record<string, string>; warnings: Record<string, string>; state: "valid" | "warning" | "error" };
type Preview = { fileName: string; rows: Validated[] };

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
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [createCards, setCreateCards] = useState(true);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch("/api/import", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? t("unreadable"));
      setPreview({ fileName: json.fileName, rows: json.rows });
    } catch (e) {
      toast((e as Error).message, { tone: "error" });
    } finally {
      setBusy(false);
    }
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

  return (
    <div className="flex w-full max-w-[520px] flex-col gap-[16px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]">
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
          {bad.slice(0, 5).map((r) => (
            <div key={r.index} className="text-[12px] leading-[17px] text-ink-2">
              {t("row", { row: r.index + 2, errors: Object.entries(r.errors).map(([k, m]) => `${k} – ${m}`).join("; ") })}
            </div>
          ))}
          {bad.length > 5 && <div className="text-[12px] text-ink-3">{t("moreErrors", { count: bad.length - 5 })}</div>}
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
