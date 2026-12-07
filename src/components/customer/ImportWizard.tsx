"use client";

import { useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  CheckIcon,
  CircleCheckIcon,
  CircleXIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  ListIcon,
  LoaderCircleIcon,
  PencilIcon,
  SearchIcon,
  Trash2Icon,
  TriangleAlertIcon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { TablePagination } from "@/components/data-table/TablePagination";
import { toast } from "@/components/ui/toast";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFmt } from "@/i18n/format";

/**
 * Wizard Import Tiket (PRD §7.8) - 4 langkah: Unduh template → Upload → Pratinjau & validasi → Hasil.
 * Semua validasi di server (`/api/import`): baris hijau/kuning/merah + pesan per sel, ✎ Edit (validasi ulang),
 * 🗑 Hapus, Ganti file, commit, dan file baris gagal. Dipakai C-D10 (desktop) dan C-M18 (`mobile`).
 */
type State = "valid" | "warning" | "error";
type Col = { key: string; header: string; required?: boolean; note?: string };
type Validated = { index: number; values: Record<string, string>; errors: Record<string, string>; warnings: Record<string, string>; state: State };
type Row = Validated & { id: number; rowNo: number };
type Failed = Record<string, string> & { reason: string };
type Result = { batchId: number; success: number; failed: Failed[] };
type Filter = "all" | "error" | "warning";

const STATE_PILL: Record<State, { pill: string; dot: string }> = {
  valid: { pill: "bg-success-tint text-success-dark", dot: "bg-success-dark" },
  warning: { pill: "bg-warning-tint text-warning-dark", dot: "bg-warning-dark" },
  error: { pill: "bg-primary-tint text-danger-dark", dot: "bg-danger-dark" },
};

/**
 * Pilihan isian kolom template customer (sama dengan catatan di template). `value` adalah teks yang dibaca server
 * (`/api/import`), jadi tetap Bahasa Indonesia; label pilihan diterjemahkan lewat `customer.import.choice.<key>`.
 */
const CHOICES: Record<string, { value: string; key: string }[]> = {
  type: [
    { value: "Ada error", key: "bug" },
    { value: "Minta perubahan", key: "cr" },
    { value: "Tanya", key: "question" },
  ],
  urgency: [
    { value: "Mendesak", key: "urgent" },
    { value: "Normal", key: "normal" },
    { value: "Tidak mendesak", key: "low" },
  ],
};

const DEFAULT_COLS: Col[] = [
  { key: "reporter", header: "Pelapor", required: true },
  { key: "module", header: "Modul", required: true },
  { key: "type", header: "Jenis", required: true },
  { key: "title", header: "Judul Tiket", required: true },
  { key: "description", header: "Deskripsi Masalah", required: true },
  { key: "expected", header: "Hasil yang Diharapkan" },
  { key: "urgency", header: "Urgensi" },
];

/**
 * Pesan validasi per sel dari `validateRows` (src/server/services/import.ts) - teks server Bahasa Indonesia
 * → kunci `customer.import.val.<key>`. Pesan di luar daftar ini tampil apa adanya.
 */
export const VALIDATION_KEYS: Record<string, string> = {
  "Wajib diisi": "required",
  "Modul tidak ada di master": "moduleUnknown",
  "Maks. 100 karakter": "titleMax",
  "Pelapor harus user organisasi Anda": "reporterOrg",
  "Tidak cocok dengan user – disimpan sebagai Pelapor (eksternal)": "reporterExternal",
  "Sudah ada di database": "legacyExists",
  "Duplikat di file": "legacyDuplicate",
  "Format DD-MM-YYYY / HH:mm, tidak boleh di masa depan": "dateFormat",
  "Pertanyaan / Data Master / Bug / CR": "classificationChoice",
  "Status ruang lingkup tidak bisa diimport – ruang lingkup CR wajib diajukan & disetujui di sistem": "statusScope",
  "Status tidak dikenal": "statusUnknown",
  "Isi Klasifikasi Bug/CR agar kartu Kanban dibuat": "statusNeedsClass",
  "Kritis / Tinggi / Normal": "priorityChoice",
  "Wajib (kecuali Pertanyaan)": "expectedTeam",
  "Ada error / Minta perubahan / Tanya": "typeChoice",
  "Mendesak / Normal / Tidak mendesak": "urgencyChoice",
  "Wajib (kecuali Tanya)": "expectedCustomer",
};

/** Galat dari `/api/import` sudah diterjemahkan server (`handle()`); dua pesan sisi klien dikirim dari katalog. */
async function postImport(body: FormData | object, msg: { network: string; failed: string }): Promise<Response> {
  const form = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch("/api/import", { method: "POST", body: form ? body : JSON.stringify(body), headers: form ? undefined : { "content-type": "application/json" } });
  } catch {
    throw new Error(msg.network);
  }
  if (!res.ok) {
    const j = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(j.error ?? msg.failed);
  }
  return res;
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const kb = (n: number) => `${Math.max(1, Math.round(n / 1024))} KB`;

export function ImportWizard({ mobile = false, listHref, canCreate = true }: { mobile?: boolean; listHref: string; canCreate?: boolean }) {
  const t = useTranslations("customer.import");
  const tc = useTranslations("common");
  const tt = useTranslations("table");
  const f = useFmt();
  const errMsg = { network: tc("networkError"), failed: t("processFailed") };
  const fileRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const [file, setFile] = useState<{ name: string; size: number; at: Date } | null>(null);
  const [cols, setCols] = useState<Col[]>(DEFAULT_COLS);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState<null | "upload" | "validate" | "commit" | "failed">(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(mobile ? 20 : 10);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [dragOver, setDragOver] = useState(false);

  const step = result ? 4 : rows.length ? 3 : 2;
  const counts = useMemo(() => ({ valid: rows.filter((r) => r.state === "valid").length, warning: rows.filter((r) => r.state === "warning").length, error: rows.filter((r) => r.state === "error").length }), [rows]);
  const importable = counts.valid + counts.warning;
  /** Judul kolom: dari katalog per kunci kolom, selain itu judul dari server. */
  const header = (key: string) => (t.has(`col.${key}`) ? t(`col.${key}`) : (cols.find((c) => c.key === key)?.header ?? key));
  const note = (c: Col) => (c.note && t.has(`note.${c.key}`) ? t(`note.${c.key}`) : c.note);
  /** Pesan validasi server → katalog (pesan yang tidak dikenal tampil apa adanya). */
  const valMsg = (m: string) => (VALIDATION_KEYS[m] ? t(`val.${VALIDATION_KEYS[m]}`) : m);
  /** Alasan baris gagal dari commit ("kolom: pesan; kolom: pesan") → judul kolom & pesan dalam bahasa aktif. */
  const reasonText = (reason: string) =>
    reason
      .split("; ")
      .map((part) => {
        const i = part.indexOf(": ");
        return i > 0 ? `${header(part.slice(0, i))}: ${valMsg(part.slice(i + 2))}` : valMsg(part);
      })
      .join("; ");
  const stateLabel = (s: State) => t(`state.${s}`);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((r) => filter === "all" || r.state === filter)
      .filter((r) => q.length < 3 || Object.values(r.values).some((v) => v.toLowerCase().includes(q)) || String(r.rowNo) === q)
      .sort((a, b) => (mobile ? ["error", "warning", "valid"].indexOf(a.state) - ["error", "warning", "valid"].indexOf(b.state) || a.rowNo - b.rowNo : a.rowNo - b.rowNo));
  }, [rows, filter, query, mobile]);
  const pageCount = Math.max(1, Math.ceil(shown.length / size));
  const cur = Math.min(page, pageCount);
  const pageRows = shown.slice((cur - 1) * size, cur * size);

  // --- aksi -----------------------------------------------------------------
  const upload = async (f: File | undefined) => {
    if (!f) return;
    if (!/\.xlsx$/i.test(f.name)) {
      setError(t("xlsxOnly"));
      return;
    }
    setBusy("upload");
    setError(null);
    try {
      const fd = new FormData();
      fd.set("file", f);
      const json = (await (await postImport(fd, errMsg)).json()) as { fileName: string; columns: Col[]; rows: Validated[] };
      setCols(json.columns?.length ? json.columns : DEFAULT_COLS);
      setRows(json.rows.map((r) => ({ ...r, id: nextId.current++, rowNo: r.index + 2 })));
      setFile({ name: json.fileName ?? f.name, size: f.size, at: new Date() });
      setResult(null);
      setFilter(json.rows.some((r) => r.state === "error") && mobile ? "error" : "all");
      setPage(1);
      setEditing(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  /** Validasi ulang semua baris (setelah edit / hapus) - hasil dipetakan kembali per posisi. */
  const revalidate = async (next: Row[]) => {
    setRows(next);
    if (!next.length) return true;
    setBusy("validate");
    try {
      const json = (await (await postImport({ action: "validate", rows: next.map((r) => r.values) }, errMsg)).json()) as { rows: Validated[] };
      setRows(next.map((r, i) => ({ ...r, ...json.rows[i], id: r.id, rowNo: r.rowNo })));
      return true;
    } catch (e) {
      toast((e as Error).message, { tone: "error" });
      return false;
    } finally {
      setBusy(null);
    }
  };

  const saveEdit = async (id: number) => {
    const next = rows.map((r) => (r.id === id ? { ...r, values: { ...r.values, ...Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, v.trim()])) } } : r));
    if (await revalidate(next)) {
      setEditing(null);
      const r = next.find((x) => x.id === id);
      toast(t("rowRevalidated", { row: r?.rowNo ?? "" }), { tone: "info", duration: 2000 });
    }
  };

  const remove = async (id: number) => {
    const r = rows.find((x) => x.id === id);
    await revalidate(rows.filter((x) => x.id !== id));
    if (editing === id) setEditing(null);
    toast(t("rowRemoved", { row: r?.rowNo ?? "" }), { tone: "info", duration: 2000 });
    return { ok: true as const, data: null };
  };

  const commit = async () => {
    if (!file || !importable) return;
    setBusy("commit");
    try {
      const json = (await (await postImport({ action: "commit", rows: rows.map((r) => r.values), fileName: file.name, notifyGroup: true }, errMsg)).json()) as Result;
      setResult(json);
      toast(t("imported", { count: json.success }), { tone: "success", description: json.failed.length ? t("importedFailed", { count: json.failed.length }) : t("importedGroup") });
    } catch (e) {
      toast((e as Error).message, { tone: "error" });
    } finally {
      setBusy(null);
    }
  };

  const downloadFailed = async () => {
    if (!result?.failed.length) return;
    setBusy("failed");
    try {
      const res = await postImport({ action: "failed-file", failed: result.failed }, errMsg);
      const name = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "baris-gagal-import.xlsx";
      download(await res.blob(), name);
    } catch (e) {
      toast((e as Error).message, { tone: "error" });
    } finally {
      setBusy(null);
    }
  };

  const reset = () => {
    setRows([]);
    setFile(null);
    setResult(null);
    setError(null);
    setEditing(null);
    setQuery("");
    setPage(1);
  };

  const startEdit = (r: Row) => {
    setEditing(r.id);
    setDraft(Object.fromEntries(cols.map((c) => [c.key, r.values[c.key] ?? ""])));
  };

  // --- potongan UI ----------------------------------------------------------
  const fileInput = <input ref={fileRef} type="file" hidden accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(e) => upload(e.target.files?.[0])} />;

  const messages = (r: Row) => [
    ...Object.entries(r.errors).map(([k, m]) => ({ tone: "error" as const, text: `${header(k)}: ${valMsg(m)}` })),
    ...Object.entries(r.warnings).map(([k, m]) => ({ tone: "warning" as const, text: `${header(k)}: ${valMsg(m)}` })),
  ];

  const cellText = (r: Row, key: string, base = "text-[13px] leading-[18px] flex-1 font-normal") => {
    const v = r.values[key]?.trim();
    const err = r.errors[key];
    const warn = r.warnings[key];
    return (
      <div title={err ? valMsg(err) : warn ? valMsg(warn) : undefined} className={`${base} ${err ? "text-primary font-semibold" : warn ? "text-warning-dark" : "text-ink"} line-clamp-2`}>
        {v || (err ? t("emptyValue") : "—")}
      </div>
    );
  };

  const editForm = (r: Row) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveEdit(r.id);
      }}
      className={`w-full flex flex-col gap-[12px] ${mobile ? "pt-[6px]" : "p-[16px] bg-canvas border-b border-line-2"}`}
    >
      <div className={`grid gap-[10px] ${mobile ? "grid-cols-1" : "grid-cols-4"}`}>
        {cols.map((c) => {
          const long = c.key === "description" || c.key === "expected";
          const err = r.errors[c.key];
          const field = `w-full rounded-[8px] bg-surface px-[10px] text-[13px] text-ink outline outline-offset-[-0.5px] ${err ? "outline-primary" : "outline-line"} focus:outline-primary focus:outline-[1.5px]`;
          return (
            <label key={c.key} className={`flex flex-col gap-[4px] text-[12px] font-semibold text-ink ${long && !mobile ? "col-span-2" : ""}`}>
              <span>
                {header(c.key)}
                {c.required && <span className="text-primary"> *</span>}
              </span>
              {CHOICES[c.key] ? (
                <select value={draft[c.key] ?? ""} onChange={(e) => setDraft((d) => ({ ...d, [c.key]: e.target.value }))} className={`${field} h-[36px]`}>
                  <option value="">—</option>
                  {draft[c.key] && !CHOICES[c.key].some((o) => o.value === draft[c.key]) && <option value={draft[c.key]}>{draft[c.key]}</option>}
                  {CHOICES[c.key].map((o) => (
                    <option key={o.value} value={o.value}>
                      {t(`choice.${o.key}`)}
                    </option>
                  ))}
                </select>
              ) : long ? (
                <textarea rows={2} value={draft[c.key] ?? ""} onChange={(e) => setDraft((d) => ({ ...d, [c.key]: e.target.value }))} className={`${field} resize-none py-[8px]`} />
              ) : (
                <input value={draft[c.key] ?? ""} placeholder={note(c)} onChange={(e) => setDraft((d) => ({ ...d, [c.key]: e.target.value }))} className={`${field} h-[36px]`} />
              )}
              {err && <span className="text-[11px] font-normal text-primary">{valMsg(err)}</span>}
            </label>
          );
        })}
      </div>
      <div className="flex items-center justify-end gap-[8px]">
        <button type="button" onClick={() => setEditing(null)} className="rounded-[8px] px-[12px] py-[7px] text-[13px] font-semibold text-ink outline outline-offset-[-0.5px] outline-line hover:bg-surface">
          {tc("cancel")}
        </button>
        <button type="submit" disabled={busy === "validate"} className="flex items-center gap-[6px] rounded-[8px] bg-primary px-[12px] py-[7px] text-[13px] font-semibold text-white hover:bg-primary-hover disabled:opacity-50">
          {busy === "validate" ? <LoaderCircleIcon className="size-[14px] animate-spin" /> : <CheckIcon className="size-[14px]" />}
          {t("saveRevalidate")}
        </button>
      </div>
    </form>
  );

  const deleteButton = (r: Row, cls: string) => (
    <ConfirmButton
      className={cls}
      disabled={busy !== null}
      spec={{ icon: Trash2Icon, tone: "danger", title: t("deleteTitle", { row: r.rowNo }), description: t("deleteDesc", { title: r.values.title || t("untitled") }), confirm: t("deleteConfirm"), confirmIcon: Trash2Icon }}
      onConfirm={() => remove(r.id)}
    >
      <Trash2Icon className="size-[14px] shrink-0 text-primary-hover" />
    </ConfirmButton>
  );

  const steps = [t("steps.template"), t("steps.upload"), t("steps.preview"), t("steps.result")];
  const stepper = mobile ? (
    <div className="w-full flex items-center gap-[6px]">
      {steps.map((s, i) => (
        <div key={s} className={`h-[4px] flex-1 rounded-full ${i + 1 <= step ? "bg-primary" : "bg-line"}`} title={s} />
      ))}
    </div>
  ) : (
    <div className="w-full h-fit shrink-0 flex gap-[12px] items-center flex-wrap">
      {steps.map((s, i) => {
        const n = i + 1;
        const done = n < step || (n === 4 && step === 4);
        const on = n === step && step !== 4;
        return (
          <div key={s} className="contents">
            {i > 0 && <div className={`flex-1 h-[2px] ${n <= step ? "bg-primary" : "bg-line"}`} />}
            <div className="w-fit shrink-0 h-fit flex gap-[10px] items-center">
              <div className={`size-[30px] shrink-0 flex justify-center items-center outline-[2px] outline-offset-[-1px] rounded-full ${done ? "bg-primary outline-primary" : on ? "bg-surface outline-primary" : "bg-surface outline-line"}`}>
                {done ? <CheckIcon className="size-[14px] shrink-0 text-white" /> : <div className={`text-[13px] font-bold whitespace-nowrap ${on ? "text-primary" : "text-ink-3"}`}>{n}</div>}
              </div>
              <div className={`text-[14px] whitespace-nowrap ${on ? "text-ink font-bold" : done ? "text-ink font-medium" : "text-ink-3 font-medium"}`}>{s}</div>
            </div>
          </div>
        );
      })}
    </div>
  );

  // --- langkah 1–2: unduh template & upload -----------------------------------
  const uploadStep = (
    <div className={`w-full flex flex-col ${mobile ? "gap-[12px]" : "gap-[16px]"}`}>
      <Card as="div" className={`h-fit shrink-0 flex-row items-center ${mobile ? "p-[12px]" : "p-[16px]"}`}>
        <div className={`${mobile ? "size-[36px]" : "size-[44px]"} shrink-0 flex justify-center items-center bg-success-tint rounded-[10px]`}>
          <FileSpreadsheetIcon className={`${mobile ? "size-[18px]" : "size-[22px]"} shrink-0 text-[#15803D]`} />
        </div>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[14px] text-ink font-semibold">{t("step1")}</div>
          <div className="text-[12px] text-ink-2 font-normal">{t("columns", { list: cols.map((c) => header(c.key)).join(", ") })}</div>
        </div>
        <a href="/api/import" download className={buttonClass("secondary", "sm")}>
          <DownloadIcon className="size-[14px] shrink-0" />
          {mobile ? t("templateShort") : t("downloadTemplate")}
        </a>
      </Card>
      <button
        type="button"
        disabled={!canCreate || busy === "upload"}
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          upload(e.dataTransfer.files?.[0]);
        }}
        className={`w-full flex flex-col items-center justify-center gap-[10px] rounded-[12px] border-[1.5px] border-dashed px-[16px] text-center ${mobile ? "py-[28px]" : "py-[44px]"} ${dragOver ? "border-primary bg-primary-tint" : "border-line-strong bg-surface hover:bg-canvas"} disabled:opacity-60`}
      >
        {busy === "upload" ? <LoaderCircleIcon className="size-[28px] animate-spin text-primary" /> : <UploadIcon className="size-[28px] text-ink-2" />}
        <div className="text-[15px] font-semibold text-ink">{busy === "upload" ? t("reading") : mobile ? t("pickFile") : t("dropFile")}</div>
        <div className="text-[12px] text-ink-2">{t("uploadHint")}</div>
      </button>
      {!canCreate && <div className="text-[13px] text-primary">{t("noPermission")}</div>}
      {error && (
        <div role="alert" className="flex items-start gap-[8px] rounded-[10px] bg-primary-tint px-[12px] py-[10px] text-[13px] text-danger-dark">
          <CircleXIcon className="mt-[2px] size-[14px] shrink-0" />
          {error}
        </div>
      )}
    </div>
  );

  // --- langkah 4: hasil --------------------------------------------------------
  const resultStep = result && (
    <Card as="div" className={`gap-[16px] ${mobile ? "p-[16px]" : "p-[24px]"}`}>
      <div className="flex items-center gap-[12px]">
        <div className="size-[44px] shrink-0 flex justify-center items-center bg-success-tint rounded-full">
          <CircleCheckIcon className="size-[22px] text-success-dark" />
        </div>
        <div className="flex flex-col gap-[2px]">
          <div className="text-[18px] font-bold text-ink">
            {t("resultTitle", { success: result.success, failed: result.failed.length })}
          </div>
          <div className="text-[13px] text-ink-2">
            {t("resultDesc", { batch: result.batchId, file: file?.name ?? "" })}
          </div>
        </div>
      </div>
      {result.failed.length > 0 && (
        <div className="w-full flex flex-col gap-[6px] rounded-[10px] bg-primary-tint/60 p-[12px]">
          <div className="text-[13px] font-semibold text-danger-dark">{t("failedRows", { count: result.failed.length })}</div>
          {result.failed.slice(0, 5).map((f, i) => (
            <div key={i} className="text-[12px] text-danger-dark">
              • {f.title || t("untitled")} – {reasonText(f.reason)}
            </div>
          ))}
          {result.failed.length > 5 && <div className="text-[12px] text-danger-dark">{t("moreFailed", { count: result.failed.length - 5 })}</div>}
        </div>
      )}
      <div className={`flex w-full gap-[8px] ${mobile ? "flex-col" : "flex-wrap"}`}>
        <Button href={listHref} icon={ListIcon}>
          {t("viewList")}
        </Button>
        {result.failed.length > 0 && (
          <Button variant="secondary" loading={busy === "failed"} onClick={downloadFailed} icon={DownloadIcon} className="disabled:opacity-50">
            {t("downloadFailed")}
          </Button>
        )}
        <Button variant="ghost" onClick={reset} icon={UploadIcon}>
          {t("importAnother")}
        </Button>
      </div>
    </Card>
  );

  // --- langkah 3: kartu file + ringkasan ----------------------------------------
  const fileCard = file && (
    <Card as="div" className={`h-fit shrink-0 flex-row items-center max-w-full ${mobile ? "gap-[10px] p-[12px]" : "gap-[14px] p-[16px]"}`}>
      <div className={`${mobile ? "size-[36px] rounded-[9px]" : "size-[44px] rounded-[10px]"} shrink-0 flex justify-center items-center bg-success-tint`}>
        <FileSpreadsheetIcon className={`${mobile ? "size-[18px]" : "size-[22px]"} shrink-0 text-[#15803D]`} />
      </div>
      <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
        <div className={`${mobile ? "text-[13px]" : "text-[14px]"} text-ink font-semibold truncate max-w-full`}>{file.name}</div>
        <div className={`${mobile ? "text-[11px] text-ink-3" : "text-[12px] text-ink-2"} font-normal`}>
          {t("fileMeta", { rows: rows.length, valid: counts.valid + counts.warning, errors: counts.error, size: kb(file.size) })}
          {!mobile && ` · ${t("fileUploaded", { time: f.time(file.at) })}`}
        </div>
      </div>
      {step === 3 && (
        <Button variant="secondary" size="sm" disabled={busy !== null} loading={busy === "upload"} onClick={() => fileRef.current?.click()} icon={mobile ? undefined : UploadIcon} className="disabled:opacity-50">
          {mobile ? t("replaceShort") : t("replaceFile")}
        </Button>
      )}
    </Card>
  );

  const chip = (key: Filter, label: string, cls: string) => {
    const on = filter === key;
    return (
      <button
        key={key}
        type="button"
        aria-pressed={on}
        onClick={() => {
          setFilter(key);
          setPage(1);
        }}
        className={`w-fit shrink-0 h-fit flex gap-[6px] items-center outline outline-offset-[-0.5px] rounded-full text-left ${cls} ${on ? "bg-primary-tint outline-primary" : "bg-surface outline-line hover:bg-canvas"}`}
      >
        <div className={`text-[13px] font-medium whitespace-nowrap ${on ? "text-primary-hover" : "text-ink"}`}>{label}</div>
      </button>
    );
  };

  // ==========================================================================
  if (mobile) {
    return (
      <>
        {fileInput}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
          {stepper}
          {step === 2 && uploadStep}
          {step === 4 && resultStep}
          {step >= 3 && fileCard}
          {step === 3 && (
            <>
              {error && <div className="text-[12px] text-primary">{error}</div>}
              {/* Summary */}
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
                <div className="flex-1 h-fit flex flex-col gap-[2px] py-[10px] px-[12px] items-start bg-success-tint rounded-[10px] min-w-0">
                  <div className="text-[20px] text-success-dark font-bold whitespace-nowrap">{counts.valid}</div>
                  <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">{stateLabel("valid")}</div>
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] py-[10px] px-[12px] items-start bg-warning-tint rounded-[10px] min-w-0">
                  <div className="text-[20px] text-warning-dark font-bold whitespace-nowrap">{counts.warning}</div>
                  <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">{stateLabel("warning")}</div>
                </div>
                <div className="flex-1 h-fit flex flex-col gap-[2px] py-[10px] px-[12px] items-start bg-primary-tint rounded-[10px] min-w-0">
                  <div className="text-[20px] text-danger-dark font-bold whitespace-nowrap">{counts.error}</div>
                  <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">{stateLabel("error")}</div>
                </div>
              </div>
              {/* Filter Chips */}
              <div role="group" aria-label={t("filterLabel")} className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
                {chip("error", t("chipError", { count: counts.error }), "py-[6px] px-[12px]")}
                {chip("warning", t("chipWarning", { count: counts.warning }), "py-[6px] px-[12px]")}
                {chip("all", tc("all"), "py-[6px] px-[12px]")}
              </div>
              {shown.length === 0 && <div className="w-full py-[24px] text-center text-[13px] text-ink-2">{t("noRows")}</div>}
              {pageRows.map((r) => {
                const P = STATE_PILL[r.state];
                const msgs = messages(r);
                return (
                  <div key={r.id} className={`w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-surface rounded-[12px] ${r.state === "error" ? "outline-[1.5px] outline-[#FCA5A5] outline-offset-[-0.75px]" : "outline outline-line outline-offset-[-0.5px]"}`}>
                    <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                      <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">{t("row", { row: r.rowNo })}</div>
                      <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${P.pill}`}>
                        <div className={`size-[6px] shrink-0 rounded-[50%] ${P.dot}`} />
                        <div className="text-[11px] font-semibold whitespace-nowrap">{stateLabel(r.state)}</div>
                      </div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <button type="button" aria-label={t("editRow", { row: r.rowNo })} disabled={busy !== null} onClick={() => startEdit(r)} className="size-[30px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px] text-left disabled:opacity-50">
                        <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                      </button>
                      {deleteButton(r, "size-[30px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[8px] text-left disabled:opacity-50")}
                    </div>
                    <div className={`text-[14px] leading-[21px] w-full font-semibold ${r.errors.title ? "text-primary" : "text-ink"}`}>{r.values.title?.trim() || t("emptyValue")}</div>
                    <div className="text-[12px] text-ink-2 font-normal">{[r.values.reporter, r.values.module, r.values.type].filter(Boolean).join(" · ") || "—"}</div>
                    {msgs.map((m, i) => (
                      <div key={i} className="w-full h-fit shrink-0 flex gap-[6px] items-start">
                        {m.tone === "error" ? <CircleXIcon className="size-[13px] shrink-0 text-primary" /> : <TriangleAlertIcon className="size-[13px] shrink-0 text-warning-dark" />}
                        <div className={`text-[12px] leading-[17px] flex-1 font-normal ${m.tone === "error" ? "text-danger-dark" : "text-warning-dark"}`}>{m.text}</div>
                      </div>
                    ))}
                    {editing === r.id && editForm(r)}
                  </div>
                );
              })}
              {pageCount > 1 && (
                <div className="w-full flex items-center justify-between text-[12px] text-ink-2">
                  <button type="button" disabled={cur === 1} onClick={() => setPage(cur - 1)} className="rounded-[8px] px-[10px] py-[6px] font-semibold outline outline-offset-[-0.5px] outline-line disabled:opacity-40">
                    {t("prev")}
                  </button>
                  <span>
                    {cur} / {pageCount}
                  </span>
                  <button type="button" disabled={cur === pageCount} onClick={() => setPage(cur + 1)} className="rounded-[8px] px-[10px] py-[6px] font-semibold outline outline-offset-[-0.5px] outline-line disabled:opacity-40">
                    {t("next")}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
        <div className="w-full flex-1 flex items-start" />
        {step === 3 && (
          <div className="mt-auto sticky bottom-0 z-20 w-full h-fit shrink-0 flex flex-col gap-[8px] pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px]">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center" title={t("summaryHint")}>
              <span role="checkbox" aria-checked aria-disabled aria-label={t("sendSummaryLabel")} className="flex size-[18px] shrink-0 items-center justify-center rounded-[5px] bg-primary">
                <CheckIcon className="size-[70%] text-white" strokeWidth={3} />
              </span>
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("sendSummaryMobile")}</div>
            </div>
            <Button disabled={!importable || busy !== null || editing !== null} loading={busy === "commit"} onClick={commit} icon={UploadIcon} className="w-full h-[48px] disabled:opacity-50">
              {t("importValid", { count: importable })}
            </Button>
          </div>
        )}
      </>
    );
  }

  // ==========================================================================
  const W = { no: 70, state: 110, reporter: 150, module: 120, type: 140, urgency: 100, msg: 270, act: 96 };
  return (
    <>
      {fileInput}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
        {stepper}
        {step === 2 && uploadStep}
        {step === 4 && resultStep}
        {step === 3 && (
          <>
            {fileCard}
            {error && (
              <div role="alert" className="w-full flex items-start gap-[8px] rounded-[10px] bg-primary-tint px-[12px] py-[10px] text-[13px] text-danger-dark">
                <CircleXIcon className="mt-[2px] size-[14px] shrink-0" />
                {error}
              </div>
            )}
            <div className="w-full h-fit shrink-0 flex gap-[12px] items-start flex-wrap">
              <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-line-2 rounded-[12px]">
                <ListIcon className="size-[20px] shrink-0 text-ink-soft" />
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                  <div className="text-[22px] text-ink-soft font-bold whitespace-nowrap">{rows.length}</div>
                  <div className="text-[12px] text-ink-soft font-semibold whitespace-nowrap">{t("totalRows")}</div>
                </div>
              </div>
              <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-success-tint rounded-[12px]">
                <CircleCheckIcon className="size-[20px] shrink-0 text-success-dark" />
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                  <div className="text-[22px] text-success-dark font-bold whitespace-nowrap">{counts.valid}</div>
                  <div className="text-[12px] text-success-dark font-semibold whitespace-nowrap">{stateLabel("valid")}</div>
                </div>
              </div>
              <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-warning-tint rounded-[12px]">
                <TriangleAlertIcon className="size-[20px] shrink-0 text-warning-dark" />
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                  <div className="text-[22px] text-warning-dark font-bold whitespace-nowrap">{counts.warning}</div>
                  <div className="text-[12px] text-warning-dark font-semibold whitespace-nowrap">{stateLabel("warning")}</div>
                </div>
              </div>
              <div className="flex-1 h-fit flex gap-[12px] p-[16px] items-center bg-primary-tint rounded-[12px]">
                <CircleXIcon className="size-[20px] shrink-0 text-danger-dark" />
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
                  <div className="text-[22px] text-danger-dark font-bold whitespace-nowrap">{counts.error}</div>
                  <div className="text-[12px] text-danger-dark font-semibold whitespace-nowrap">{stateLabel("error")}</div>
                </div>
              </div>
            </div>
            <Card as="div" padded={false} className="h-fit shrink-0">
              {/* Toolbar pratinjau: filter status · baris per halaman · cari */}
              <div className="flex w-full flex-wrap items-center gap-[8px] px-[16px] py-[14px]">
                <span className="text-[12px] font-semibold text-ink-2">
                  {t("toolbarCount", { rows: rows.length, valid: importable, errors: counts.error })}
                </span>
                <select
                  aria-label={t("rowsPerPage")}
                  value={size}
                  onChange={(e) => {
                    setSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-[8px] bg-warning-tint px-[8px] py-[6px] text-[12px] font-semibold text-[#A16207] outline-none"
                >
                  {[10, 25, 50, 100].map((n) => (
                    <option key={n} value={n}>
                      {tt("showRows", { count: n })}
                    </option>
                  ))}
                </select>
                <div className="flex-1" />
                <div role="group" aria-label={t("filterLabel")} className="flex gap-[8px]">
                  {chip("all", tc("all"), "py-[5px] px-[12px]")}
                  {chip("error", t("chipError", { count: counts.error }), "py-[5px] px-[12px]")}
                  {chip("warning", t("chipWarning", { count: counts.warning }), "py-[5px] px-[12px]")}
                </div>
                <label className="group flex h-[36px] w-full max-w-[240px] shrink-0 items-center gap-[8px] rounded-[8px] bg-surface px-[10px] outline outline-offset-[-0.5px] outline-line focus-within:outline-primary">
                  <SearchIcon className="size-[15px] shrink-0 text-ink-3 group-focus-within:text-primary" />
                  <input
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder={tt("searchPlaceholder")}
                    aria-label={t("searchLabel")}
                    className="min-w-0 flex-1 bg-transparent text-[12px] text-ink outline-none placeholder:text-ink-3"
                  />
                  {query && (
                    <button type="button" aria-label={tt("clearSearch")} onClick={() => setQuery("")} className="rounded-full p-[2px] text-ink-3 hover:text-ink">
                      <XIcon className="size-[13px]" />
                    </button>
                  )}
                </label>
              </div>
              <div data-table-scroll className="w-full overflow-x-auto">
                <div role="table" aria-label={t("tableLabel")} className="w-full min-w-[1376px]">
                  <div role="row" className="w-full h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
                    {(
                      [
                        ["row", t("head.row"), W.no],
                        ["state", t("head.state"), W.state],
                        ["reporter", header("reporter"), W.reporter],
                        ["module", header("module"), W.module],
                        ["type", header("type"), W.type],
                        ["title", header("title"), 0],
                        ["urgency", header("urgency"), W.urgency],
                        ["msg", t("head.message"), W.msg],
                        ["act", tt("actions"), W.act],
                      ] as const
                    ).map(([key, label, w]) => (
                      <div key={key} role="columnheader" style={w ? { width: w, flexShrink: 0 } : { flex: 1 }} className={`h-full flex gap-[4px] px-[12px] items-center ${key === "act" ? "sticky right-0 z-[1] bg-canvas shadow-[-1px_0_0_var(--color-line)]" : ""}`}>
                        <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap uppercase">{label}</div>
                      </div>
                    ))}
                  </div>
                  {shown.length === 0 && <div className="px-[16px] py-[40px] text-center text-[13px] text-ink-2">{t("noRows")}</div>}
                  {pageRows.map((r, i) => {
                    const P = STATE_PILL[r.state];
                    const msgs = messages(r);
                    const bg = r.state === "error" ? "bg-[#FFF7F7]" : r.state === "warning" ? "bg-[#FFFBEB]" : i % 2 ? "bg-[#FCFCFD]" : "bg-surface";
                    return (
                      <div key={r.id}>
                        <div role="row" className={`w-full min-h-[60.5px] shrink-0 flex items-stretch border-b border-line-2 -mb-[0.5px] ${bg}`}>
                          <div role="cell" style={{ width: W.no }} className="shrink-0 flex gap-[6px] px-[12px] items-center">
                            <div className="text-[13px] leading-[18px] flex-1 text-ink font-normal">{r.rowNo}</div>
                          </div>
                          <div role="cell" style={{ width: W.state }} className="shrink-0 flex gap-[6px] px-[12px] items-center">
                            <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${P.pill}`}>
                              <div className={`size-[6px] shrink-0 rounded-[50%] ${P.dot}`} />
                              <div className="text-[11px] font-semibold whitespace-nowrap">{stateLabel(r.state)}</div>
                            </div>
                          </div>
                          <div role="cell" style={{ width: W.reporter }} className="shrink-0 flex gap-[6px] px-[12px] items-center min-w-0">
                            {cellText(r, "reporter")}
                          </div>
                          <div role="cell" style={{ width: W.module }} className="shrink-0 flex gap-[6px] px-[12px] items-center min-w-0">
                            {cellText(r, "module")}
                          </div>
                          <div role="cell" style={{ width: W.type }} className="shrink-0 flex gap-[6px] px-[12px] items-center min-w-0">
                            {cellText(r, "type")}
                          </div>
                          <div role="cell" className="flex-1 flex gap-[6px] px-[12px] py-[8px] items-center min-w-0">
                            {cellText(r, "title")}
                          </div>
                          <div role="cell" style={{ width: W.urgency }} className="shrink-0 flex gap-[6px] px-[12px] items-center min-w-0">
                            {cellText(r, "urgency")}
                          </div>
                          <div role="cell" style={{ width: W.msg }} className="shrink-0 flex flex-col gap-[2px] px-[12px] py-[8px] justify-center min-w-0">
                            {msgs.length === 0 && <div className="text-[13px] leading-[18px] text-ink-3 font-normal">—</div>}
                            {msgs.map((m, k) => (
                              <div key={k} className={`text-[12px] leading-[17px] font-normal ${m.tone === "error" ? "text-danger-dark" : "text-warning-dark"}`}>
                                {m.text}
                              </div>
                            ))}
                          </div>
                          <div role="cell" style={{ width: W.act }} className={`shrink-0 flex gap-[4px] px-[12px] items-center sticky right-0 z-[1] shadow-[-1px_0_0_var(--color-line)] ${bg}`}>
                            <button type="button" aria-label={t("editRow", { row: r.rowNo })} title={tc("edit")} disabled={busy !== null} onClick={() => (editing === r.id ? setEditing(null) : startEdit(r))} className="size-[28px] shrink-0 flex justify-center items-center bg-info-tint rounded-[6px] text-left hover:brightness-95 disabled:opacity-50">
                              <PencilIcon className="size-[14px] shrink-0 text-[#1D4ED8]" />
                            </button>
                            {deleteButton(r, "size-[28px] shrink-0 flex justify-center items-center bg-primary-tint rounded-[6px] text-left hover:brightness-95 disabled:opacity-50")}
                          </div>
                        </div>
                        {editing === r.id && editForm(r)}
                      </div>
                    );
                  })}
                </div>
              </div>
              <TablePagination summary={t("pageSummary", { from: shown.length ? (cur - 1) * size + 1 : 0, to: Math.min(cur * size, shown.length), total: shown.length, filter: filter === "all" ? tc("all") : stateLabel(filter) })} pageCount={pageCount} page={cur} onPageChange={setPage} />
            </Card>
          </>
        )}
      </div>
      {/* Sticky Action Bar */}
      {step === 3 && (
        <div className="sticky bottom-0 z-20 w-full h-[78.5px] shrink-0 flex gap-[12px] py-[16px] px-[32px] items-center bg-surface border-t border-line -mt-[0.5px] max-w-full">
          <div className="w-fit h-fit flex gap-[20px] items-center min-w-0">
            <div className="w-fit h-fit flex gap-[8px] items-center min-w-0" title={t("summaryHint")}>
              <span role="checkbox" aria-checked aria-disabled aria-label={t("sendSummaryLabelDesktop")} className="flex size-[18px] shrink-0 items-center justify-center rounded-[5px] bg-primary">
                <CheckIcon className="size-[70%] text-white" strokeWidth={3} />
              </span>
              <div className="text-[13px] text-ink font-normal">{t("sendSummaryDesktop")}</div>
            </div>
          </div>
          <div className="flex-1 h-[1px] flex items-start" />
          <Button variant="ghost" onClick={reset} disabled={busy !== null} className="disabled:opacity-50">
            {tc("cancel")}
          </Button>
          <Button disabled={!importable || busy !== null || editing !== null} loading={busy === "commit"} onClick={commit} icon={UploadIcon} className="h-[46px] disabled:opacity-50">
            {t("importValid", { count: importable })}
          </Button>
        </div>
      )}
    </>
  );
}
