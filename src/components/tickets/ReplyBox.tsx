"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { CameraIcon, FileTextIcon, ImageIcon, LoaderCircleIcon, LockIcon, PaperclipIcon, SendIcon, XIcon } from "lucide-react";
import { replyAction } from "@/app/actions/tickets";
import { useAction } from "@/components/app/use-action";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useMentions } from "./mentions";
import { isNativeApp } from "@/components/app/NativeBridge";

/** Unggah lampiran ke `/api/files` - dipakai kotak balas & halaman Buat Tiket. */
export async function uploadFile(file: File, owner: "ticket" | "message" | "card" = "message") {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("owner", owner);
  const res = await fetch("/api/files", { method: "POST", body: fd });
  const json = await res.json();
  // Pesan galat API sudah diterjemahkan server; pesan kosong → teks bawaan pemanggil (sesuai bahasa).
  if (!res.ok) throw new Error(json.error ?? "");
  return json as { id: number; fileName: string; size: number; mime: string };
}

export type Uploaded = { id: number; fileName: string; size: number; mime: string };

/** Hook lampiran: pilih file / kamera → unggah → daftar chip yang bisa dihapus. */
export function useAttachments(owner: "ticket" | "message" | "card" = "message") {
  const [files, setFiles] = useState<Uploaded[]>([]);
  const [busy, setBusy] = useState(false);
  const t = useTranslations("tickets.reply");
  const add = async (list: FileList | File[] | null) => {
    if (!list?.length) return;
    setBusy(true);
    try {
      for (const f of Array.from(list)) {
        const up = await uploadFile(f, owner);
        setFiles((x) => [...x, up]);
      }
    } catch (e) {
      toast((e as Error).message || t("uploadFailed"), { tone: "error" });
    } finally {
      setBusy(false);
    }
  };
  /** Aplikasi Android: kamera native (@capacitor/camera, PRD §13.2); browser: input file `capture`. */
  const takePhoto = async (fallback: () => void) => {
    if (!isNativeApp()) return fallback();
    try {
      const { Camera, CameraResultType, CameraSource } = await import("@capacitor/camera");
      const photo = await Camera.getPhoto({ source: CameraSource.Camera, resultType: CameraResultType.Uri, quality: 80, width: 2000, correctOrientation: true });
      if (!photo.webPath) return;
      const blob = await (await fetch(photo.webPath)).blob();
      await add([new File([blob], `foto-${Date.now()}.${photo.format || "jpeg"}`, { type: blob.type || "image/jpeg" })]);
    } catch {
      /* dibatalkan user / izin kamera ditolak */
    }
  };
  return { files, busy, add, takePhoto, remove: (id: number) => setFiles((x) => x.filter((f) => f.id !== id)), clear: () => setFiles([]) };
}

export function AttachmentChips({ files, onRemove }: { files: Uploaded[]; onRemove?: (id: number) => void }) {
  const t = useTranslations("tickets.reply");
  if (!files.length) return null;
  return (
    <div className="flex flex-wrap gap-[8px]">
      {files.map((f) => (
        <span key={f.id} className="flex items-center gap-[8px] rounded-[8px] bg-surface py-[6px] pl-[10px] pr-[6px] outline outline-offset-[-0.5px] outline-line">
          {f.mime.startsWith("image/") ? <ImageIcon className="size-[14px] text-ink-2" /> : <FileTextIcon className="size-[14px] text-ink-2" />}
          <span className="max-w-[180px] truncate text-[12px] font-semibold text-ink">{f.fileName}</span>
          <span className="text-[11px] text-ink-3">{Math.max(1, Math.round(f.size / 1024))} KB</span>
          {onRemove && (
            <button type="button" aria-label={t("removeFile", { name: f.fileName })} onClick={() => onRemove(f.id)} className="rounded-full p-[2px] text-ink-3 hover:bg-canvas hover:text-ink">
              <XIcon className="size-[12px]" />
            </button>
          )}
        </span>
      ))}
    </div>
  );
}

/**
 * Kotak balas thread (PRD §4.1 no. 5). Tim bisa menandai komentar Internal (tidak terlihat customer).
 * Balasan customer saat "Butuh Info" otomatis mengembalikan status tiket (diproses server).
 */
export function ReplyBox({ ticketId, team = false, placeholder, compact = false }: { ticketId: number; team?: boolean; placeholder?: string; compact?: boolean }) {
  const t = useTranslations("tickets.reply");
  const [text, setText] = useState("");
  const [internal, setInternal] = useState(false);
  const att = useAttachments("message");
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const mention = useMentions({ ticketId, internal, textareaRef: areaRef, text, setText });
  const { call, pending } = useAction(replyAction, {
    success: internal ? t("sentInternal") : t("sent"),
    onSuccess: () => {
      setText("");
      att.clear();
      mention.reset();
    },
  });
  const canSend = (text.trim().length > 0 || att.files.length > 0) && !pending && !att.busy;
  const send = () => canSend && call(ticketId, text, { internal, attachmentIds: att.files.map((f) => f.id), mentionIds: mention.mentionIds() });

  return (
    <div className={`relative flex w-full flex-col items-start rounded-[12px] bg-surface outline outline-offset-[-0.5px] ${internal ? "outline-warning-dark" : "outline-line"}`}>
      {mention.popup}
      <div className="flex w-full flex-col gap-[8px] p-[14px]">
        <textarea
          ref={areaRef}
          data-reply
          rows={compact ? 2 : 2}
          value={text}
          {...mention.textareaProps}
          onChange={(e) => mention.onChange(e.target.value, e.target.selectionStart)}
          onKeyDown={(e) => {
            if (mention.onKeyDown(e)) return;
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={internal ? t("placeholderInternal") : (placeholder ?? t("placeholder"))}
          aria-label={t("label")}
          className="min-h-[42px] w-full resize-none bg-transparent text-[14px] leading-[21px] text-ink outline-none placeholder:text-ink-3"
        />
        <AttachmentChips files={att.files} onRemove={att.remove} />
      </div>
      <div className="-mt-[0.5px] flex w-full items-center gap-[6px] border-t border-line-2 px-[10px] py-[8px]">
        <input ref={fileRef} type="file" multiple hidden onChange={(e) => att.add(e.target.files).then(() => (e.target.value = ""))} />
        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => att.add(e.target.files).then(() => (e.target.value = ""))} />
        <button type="button" aria-label={t("attach")} onClick={() => fileRef.current?.click()} className="flex size-[32px] shrink-0 items-center justify-center rounded-[8px] hover:bg-canvas">
          {att.busy ? <LoaderCircleIcon className="size-[18px] animate-spin text-ink-2" /> : <PaperclipIcon className="size-[18px] text-ink-2" />}
        </button>
        <button type="button" aria-label={t("camera")} onClick={() => att.takePhoto(() => camRef.current?.click())} className="flex size-[32px] shrink-0 items-center justify-center rounded-[8px] hover:bg-canvas">
          <CameraIcon className="size-[18px] text-ink-2" />
        </button>
        {team && (
          <button
            type="button"
            aria-pressed={internal}
            onClick={() => setInternal((v) => !v)}
            className={`flex items-center gap-[6px] rounded-[8px] px-[10px] py-[6px] text-[12px] font-semibold ${internal ? "bg-warning-tint text-warning-dark" : "text-ink-2 hover:bg-canvas"}`}
          >
            <LockIcon className="size-[13px]" /> {t("internal")}
          </button>
        )}
        <div className="flex-1" />
        <span className="hidden text-[11px] text-ink-3 md:block">{t("mentionHint")} · Ctrl + Enter</span>
        <Button size="sm" disabled={!canSend} onClick={send}>
          {t("send")}
          {pending ? <LoaderCircleIcon className="size-[16px] animate-spin" /> : <SendIcon className="size-[16px]" />}
        </Button>
      </div>
    </div>
  );
}
