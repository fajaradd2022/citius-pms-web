"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { changeRequestAction, createTicketAction, deleteDraftAction, detectAction, saveDraftAction } from "@/app/actions/tickets";
import { useAction } from "@/components/app/use-action";
import { uploadFile, type Uploaded } from "@/components/tickets/ReplyBox";
import { toast } from "@/components/ui/toast";
import { useLabels } from "@/i18n/labels";
import { REQUEST_TYPE_LABEL, URGENCY_LABEL } from "@/lib/labels";
import type { CreateTicketSetup, ReplaceInfo } from "@/server/services/create-ticket-extra";
import { setDraftStatus } from "./draft-status";

/**
 * State machine halaman Buat Tiket (PRD §8) - dipakai C-D02 (desktop) serta C-M03 → C-M04 → C-M05 (mobile).
 *
 * Langkah: describe → (module) → (type) → (expected, kecuali Tanya) → attach → summary.
 * Langkah berikutnya selalu diturunkan dari jawaban (`nextStep`), sehingga yang sudah terdeteksi tidak ditanyakan lagi.
 * `history` = urutan langkah yang sudah dijawab customer → transkrip chat & tombol Kembali.
 * Jawaban disimpan otomatis: sessionStorage (antar-layar mobile) + draft server `saveDraftAction` (PRD §8.5 no. 5).
 */

export type RequestType = keyof typeof REQUEST_TYPE_LABEL;
export type Urgency = keyof typeof URGENCY_LABEL;
export type Step = "describe" | "module" | "type" | "expected" | "attach" | "summary";
export type ModuleOption = { id: number; name: string };

const STEPS: Step[] = ["describe", "module", "type", "expected", "attach", "summary"];
export const REQUEST_TYPES = Object.keys(REQUEST_TYPE_LABEL) as RequestType[];
export const URGENCIES = Object.keys(URGENCY_LABEL) as Urgency[];

export type Answers = {
  description: string;
  moduleId: number | null;
  type: RequestType | null;
  /** Terisi otomatis dari deteksi kata kunci (bukan dipilih lewat chips). */
  detectedModule: boolean;
  detectedType: boolean;
  /** Modul dengan skor seri - ditampilkan sebagai chips. */
  candidates: ModuleOption[];
  expected: string;
  attachments: Uploaded[];
  attachDone: boolean;
  /** "" = judul otomatis `[Modul] – kalimat pertama`. */
  title: string;
  urgency: Urgency;
  /** Sudah sampai Kartu Ringkasan - edit di kartu tidak memunculkan pertanyaan lagi. */
  reviewing: boolean;
  history: Step[];
};

export const EMPTY_ANSWERS: Answers = {
  description: "",
  moduleId: null,
  type: null,
  detectedModule: false,
  detectedType: false,
  candidates: [],
  expected: "",
  attachments: [],
  attachDone: false,
  title: "",
  urgency: "NORMAL",
  reviewing: false,
  history: [],
};

function rawNext(a: Answers): Step {
  if (!a.description.trim()) return "describe";
  if (a.moduleId == null) return "module";
  if (!a.type) return "type";
  if (a.type !== "QUESTION" && !a.expected.trim()) return "expected";
  if (!a.attachDone) return "attach";
  return "summary";
}

export function nextStep(a: Answers): Step {
  return a.reviewing ? "summary" : rawNext(a);
}

/** Nomor langkah untuk indikator "Langkah X dari 4"; nama langkah = katalog `createTicket.steps.<step>`. */
export const STEP_INFO: Record<Step, { n: number }> = {
  describe: { n: 1 },
  module: { n: 1 },
  type: { n: 1 },
  expected: { n: 2 },
  attach: { n: 3 },
  summary: { n: 4 },
};

/** Sama dengan `autoTitle` di server (`services/detect.ts`) - judul otomatis maks 100 karakter (PRD §8.3). */
export function autoTitle(moduleName: string, description: string): string {
  if (!moduleName || !description.trim()) return "";
  const first = description.trim().split(/(?<=[.!?])\s|\n/)[0]?.trim() ?? "";
  const sentence = first.charAt(0).toUpperCase() + first.slice(1);
  const t = `${moduleName} – ${sentence}`;
  return t.length > 100 ? `${t.slice(0, 99).trimEnd()}…` : t;
}

/** Draft dari server/sessionStorage adalah JSON bebas → validasi ulang sebelum dipakai. */
function sanitize(raw: unknown, modules: ModuleOption[]): Answers | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const ids = new Set(modules.map((m) => m.id));
  const description = str(r.description);
  if (!description.trim()) return null;
  const moduleId = typeof r.moduleId === "number" && ids.has(r.moduleId) ? r.moduleId : null;
  const type = typeof r.type === "string" && r.type in REQUEST_TYPE_LABEL ? (r.type as RequestType) : null;
  const urgency = typeof r.urgency === "string" && r.urgency in URGENCY_LABEL ? (r.urgency as Urgency) : "NORMAL";
  const candidates = Array.isArray(r.candidates) ? (r.candidates as ModuleOption[]).filter((c) => c && ids.has(c.id)) : [];
  const attachments = Array.isArray(r.attachments)
    ? (r.attachments as Uploaded[]).filter((f) => f && typeof f.id === "number" && typeof f.fileName === "string")
    : [];
  const history = Array.isArray(r.history) ? (r.history as Step[]).filter((s) => STEPS.includes(s) && s !== "summary") : ["describe" as Step];
  return {
    description,
    moduleId,
    type,
    detectedModule: !!r.detectedModule && moduleId != null,
    detectedType: !!r.detectedType && type != null,
    candidates,
    expected: str(r.expected),
    attachments,
    attachDone: !!r.attachDone,
    title: str(r.title).slice(0, 100),
    urgency,
    reviewing: !!r.reviewing && moduleId != null && type != null,
    history,
  };
}

/** Ubah Permintaan (PRD §11.5): isi CR lama, Jenis = Minta perubahan, langsung ke Kartu Ringkasan. */
function prefillReplace(r: ReplaceInfo): Answers {
  return {
    ...EMPTY_ANSWERS,
    description: r.description,
    moduleId: r.moduleId,
    type: "CR",
    expected: r.expectedResult,
    attachDone: true,
    reviewing: true,
    history: ["describe", "expected", "attach"],
  };
}

const storageKey = (replace: ReplaceInfo | null) => `citius:buat-tiket:${replace ? replace.number : "baru"}`;

function readSession(key: string): { answers: unknown; savedAt: number } | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function writeSession(key: string, answers: Answers | null) {
  try {
    if (answers) window.sessionStorage.setItem(key, JSON.stringify({ answers, savedAt: Date.now() }));
    else window.sessionStorage.removeItem(key);
  } catch {
    /* mode privat / penyimpanan penuh - draft server tetap jalan */
  }
}

export type CreateTicketProps = Pick<CreateTicketSetup, "modules" | "draft" | "replace">;

export function useCreateTicket({ modules, draft, replace, refresh = true }: CreateTicketProps & { refresh?: boolean }) {
  const key = storageKey(replace);
  const t = useTranslations("createTicket");
  const L = useLabels();
  const [answers, setAnswers] = useState<Answers>(() => (replace ? prefillReplace(replace) : (sanitize(draft?.answers, modules) ?? EMPTY_ANSWERS)));
  const [input, setInput] = useState("");
  const [ready, setReady] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState<{ number: string } | null>(null);

  // Lanjutkan dari sessionStorage bila lebih baru dari draft server (mis. pindah C-M03 → C-M04).
  const skipSave = useRef(true);
  useEffect(() => {
    const s = readSession(key);
    const serverAt = draft ? Date.parse(draft.savedAt) : 0;
    if (s && (replace || s.savedAt > serverAt)) {
      const a = sanitize(s.answers, modules);
      if (a) {
        if (replace) a.type = "CR";
        skipSave.current = true;
        setAnswers(a);
      }
    }
    setReady(true);
    setDraftStatus(draft && !replace ? "saved" : "idle");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const step = nextStep(answers);

  // --- simpan otomatis ------------------------------------------------------
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflight = useRef<Promise<unknown> | null>(null);
  const latest = useRef(answers);
  latest.current = answers;
  const doneRef = useRef(false);

  const saveNow = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const a = latest.current;
    if (replace || doneRef.current || !a.description.trim()) return;
    setDraftStatus("saving");
    const p = saveDraftAction(a as unknown as Record<string, unknown>, nextStep(a))
      .then((r) => setDraftStatus(r.ok ? "saved" : "error"))
      .catch(() => setDraftStatus("error"));
    inflight.current = p;
    await p;
  }, [replace]);

  useEffect(() => {
    if (!ready || done) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    writeSession(key, answers.description.trim() ? answers : null);
    if (replace || !answers.description.trim()) return;
    if (timer.current) clearTimeout(timer.current);
    setDraftStatus("saving");
    timer.current = setTimeout(() => void saveNow(), 1000);
  }, [answers, ready, done, key, replace, saveNow]);

  // Keluar halaman sebelum jeda simpan selesai → simpan saat itu juga.
  useEffect(
    () => () => {
      if (timer.current) void saveNow();
    },
    [saveNow],
  );

  /** Simpan segera (dipanggil sebelum pindah layar mobile). */
  const flush = useCallback(async () => {
    writeSession(key, latest.current.description.trim() ? latest.current : null);
    if (inflight.current) await inflight.current.catch(() => undefined);
    await saveNow();
  }, [key, saveNow]);

  // --- transisi -------------------------------------------------------------
  const apply = useCallback((fn: (a: Answers) => Answers) => {
    setAnswers((prev) => {
      const a = fn(prev);
      return !a.reviewing && rawNext(a) === "summary" ? { ...a, reviewing: true } : a;
    });
  }, []);

  const moduleName = modules.find((m) => m.id === answers.moduleId)?.name ?? "";
  const title = answers.title || autoTitle(moduleName, answers.description);

  /** Kirim isi kotak ketik untuk langkah teks (cerita masalah / hasil yang diharapkan). */
  const submitText = useCallback(async () => {
    const text = input.trim();
    if (!text) return;
    if (step === "describe") {
      if (text.length < 5) {
        toast(t("toast.minDescribe"), { tone: "error" });
        return;
      }
      setInput("");
      apply((a) => ({ ...a, description: text, moduleId: null, type: null, detectedModule: false, detectedType: false, candidates: [], history: [...a.history, "describe"] }));
      setDetecting(true);
      try {
        const res = await detectAction(text);
        if (res.ok) {
          const d = res.data;
          const mod = d.module && modules.some((m) => m.id === d.module!.id) ? d.module.id : null;
          apply((a) => ({
            ...a,
            moduleId: a.moduleId ?? mod,
            type: a.type ?? d.type,
            detectedModule: mod != null,
            detectedType: d.type != null,
            candidates: d.moduleCandidates,
          }));
        }
      } catch {
        /* deteksi gagal → customer memilih lewat chips */
      } finally {
        setDetecting(false);
      }
    } else if (step === "expected") {
      setInput("");
      apply((a) => ({ ...a, expected: text, history: [...a.history, "expected"] }));
    }
  }, [input, step, apply, modules, t]);

  const pickModule = useCallback(
    (id: number) => apply((a) => ({ ...a, moduleId: id, candidates: [], detectedModule: false, history: [...a.history, "module"] })),
    [apply],
  );
  const pickType = useCallback((t: RequestType) => apply((a) => ({ ...a, type: t, detectedType: false, history: [...a.history, "type"] })), [apply]);
  const finishAttach = useCallback(() => apply((a) => ({ ...a, attachDone: true, history: [...a.history, "attach"] })), [apply]);

  /** "[ubah]" pada hasil deteksi → tampilkan chips modul & jenis. */
  const changeDetection = useCallback(
    () => apply((a) => ({ ...a, moduleId: a.detectedModule ? null : a.moduleId, type: a.detectedType ? null : a.type, detectedModule: false, detectedType: false })),
    [apply],
  );

  /** Ubah langsung dari Kartu Ringkasan. */
  const update = useCallback((patch: Partial<Answers>) => apply((a) => ({ ...a, ...patch })), [apply]);

  /** Kembali satu langkah: jawaban terakhir dibuka lagi untuk diubah (PRD §8.5 no. 6). */
  const back = useCallback(() => {
    const a = latest.current;
    const last = a.history[a.history.length - 1];
    if (!last) return false;
    const history = a.history.slice(0, -1);
    const base = { ...a, history, reviewing: false };
    let next: Answers = base;
    if (last === "describe") {
      next = { ...base, description: "", moduleId: null, type: null, detectedModule: false, detectedType: false, candidates: [] };
      setInput(a.description);
    } else if (last === "module") next = { ...base, moduleId: null };
    else if (last === "type") next = { ...base, type: null };
    else if (last === "expected") {
      next = { ...base, expected: "" };
      setInput(a.expected);
    } else if (last === "attach") next = { ...base, attachDone: false };
    latest.current = next; // agar `flush()` tepat sesudahnya menyimpan state baru
    setAnswers(next);
    return true;
  }, []);

  /** Mulai dari awal (hapus draft). */
  const reset = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    writeSession(key, null);
    doneRef.current = false;
    skipSave.current = true;
    setDone(null);
    setAnswers(EMPTY_ANSWERS);
    setInput("");
    setDraftStatus("idle");
    if (!replace) await deleteDraftAction().catch(() => undefined);
  }, [key, replace]);

  // --- lampiran --------------------------------------------------------------
  const addFiles = useCallback(async (list: FileList | null) => {
    if (!list?.length) return;
    setUploading(true);
    try {
      for (const f of Array.from(list)) {
        const up = await uploadFile(f, "ticket");
        apply((a) => ({ ...a, attachments: [...a.attachments, up] }));
      }
    } catch (e) {
      toast((e as Error).message, { tone: "error" });
    } finally {
      setUploading(false);
    }
  }, [apply]);
  const removeFile = useCallback((id: number) => apply((a) => ({ ...a, attachments: a.attachments.filter((f) => f.id !== id) })), [apply]);

  // --- kirim ----------------------------------------------------------------
  const create = useAction(createTicketAction, { refresh });
  const change = useAction(changeRequestAction, { refresh });
  const submitting = create.pending || change.pending;

  const submit = useCallback(async (): Promise<string | null> => {
    const a = latest.current;
    if (a.moduleId == null) {
      toast(t("toast.pickModule"), { tone: "error" });
      return null;
    }
    if (!a.type) {
      toast(t("toast.pickType"), { tone: "error" });
      return null;
    }
    // Jangan sampai simpan-otomatis yang tertunda membuat draft lagi setelah tiket jadi.
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (inflight.current) await inflight.current.catch(() => undefined);

    const input = {
      moduleId: a.moduleId,
      description: a.description,
      expectedResult: a.expected,
      title: a.title.trim() || undefined,
      urgency: a.urgency,
      attachmentIds: a.attachments.map((f) => f.id),
    };
    let number: string | null = null;
    if (replace) {
      const res = await change.call(replace.ticketId, input);
      if (res.ok) number = res.data.newNumber;
    } else {
      const res = await create.call({ ...input, type: a.type });
      if (res.ok) number = res.data.number;
    }
    if (number) {
      doneRef.current = true;
      writeSession(key, null);
      setDraftStatus("idle");
      setDone({ number });
    }
    return number;
  }, [replace, change, create, key, t]);

  const typeLabel = answers.type ? L.requestType(answers.type) : "";
  return useMemo(
    () => ({
      answers,
      step,
      stepInfo: { n: STEP_INFO[step].n, label: t(`steps.${step}`) },
      ready,
      input,
      setInput,
      detecting,
      uploading,
      submitting,
      done,
      modules,
      moduleName,
      typeLabel,
      title,
      replace,
      submitText,
      pickModule,
      pickType,
      finishAttach,
      changeDetection,
      update,
      back,
      reset,
      addFiles,
      removeFile,
      submit,
      flush,
    }),
    [t, answers, step, ready, input, detecting, uploading, submitting, done, modules, moduleName, typeLabel, title, replace, submitText, pickModule, pickType, finishAttach, changeDetection, update, back, reset, addFiles, removeFile, submit, flush],
  );
}

export type CreateTicketState = ReturnType<typeof useCreateTicket>;
