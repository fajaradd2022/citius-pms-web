"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckIcon, RefreshCwIcon, SendIcon } from "lucide-react";
import { saveTemplateAction, sendWaTestAction } from "@/app/actions/admin";
import { useAction } from "@/components/app/use-action";
import { Toggle } from "@/components/admin/settings-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Editor Template WA (T-D10c, PRD §10.2–10.3): template per event × bahasa (ID/EN), saklar aktif,
 * chip variabel `{no_tiket}` dkk. (klik = sisipkan), pratinjau gelembung WA dengan nilai contoh.
 */
export type TemplateChannel = "group" | "dm" | "both";
export type TemplateItem = {
  event: string;
  /** Nama event bawaan (cadangan bila belum ada di katalog `admin.events`). */
  name: string;
  channel: TemplateChannel;
  vars: string[];
  id: { body: string; isActive: boolean };
  en: { body: string; isActive: boolean };
  /** true bila belum pernah diubah (memakai teks bawaan). */
  isDefault: { id: boolean; en: boolean };
};

/** Nama event notifikasi dalam bahasa aktif (katalog `admin.events.<event>`), cadangan nama bawaan. */
export function useEventName() {
  const t = useTranslations("admin.events");
  return (event: string, fallback?: string) => (t.has(event) ? t(event) : (fallback ?? event));
}

/** Nilai contoh untuk pratinjau saja (tidak disimpan). */
const SAMPLE: Record<string, string> = {
  no_tiket: "C-2612/0014",
  judul: "Ubah flow approval SLP",
  modul: "SLP",
  pelapor: "Budi",
  organisasi: "HRGA DSSP",
  urgensi: "Normal",
  nama: "Budi",
  link: "pms.citius.id/t/C-2612-0014",
  batas: "12-12-2026 17:00",
  klasifikasi: "Change Request",
  pertanyaan: "Mohon lampirkan tangkapan layar",
  pengirim: "Reza",
  batas_hari: "3",
  catatan: "Perlu analisis vs Baseline",
  daftar_item: "• Ubah urutan approval SLP\n• Tambah notifikasi WA ke atasan",
  keputusan: "DISETUJUI",
  oleh: "Andi",
  alasan: "",
  tgl_diajukan: "01-12-2026",
  lama: "1 minggu",
  tindakan: "\nMohon tinjau & setujui versi terbaru.",
  detail_cr: "\nMandays (developer): 2 md · Jadwal: 08-12-2026 – 12-12-2026",
  cuplikan: "Tolong cek bagian approval ya",
  judul_kartu: "Ubah flow approval SLP",
  due: "10-12-2026",
  komentar: "Sudah saya cek",
  keterangan: "jatuh tempo besok",
  catatan_uat: "Tombol Submit sudah aktif",
  jenis_sla: "Respon awal",
  daftar: "• C-2612/0014 – Ubah flow approval SLP",
  versi: "v1.4",
  jumlah_tiket: "3",
  jumlah: "12",
  pengimport: "Rina",
};

/** Nilai contoh untuk template bahasa Inggris (selain ini sama dengan SAMPLE). */
const SAMPLE_EN: Record<string, string> = {
  judul: "Change SLP approval flow",
  urgensi: "Normal",
  klasifikasi: "Change Request",
  pertanyaan: "Please attach a screenshot",
  catatan: "Needs analysis vs Baseline",
  daftar_item: "• Change SLP approval order\n• Add WA notification to the supervisor",
  keputusan: "APPROVED",
  lama: "1 week",
  tindakan: "\nPlease review & approve the latest version.",
  detail_cr: "\nMandays (developer): 2 md · Schedule: 08-12-2026 – 12-12-2026",
  cuplikan: "Please check the approval part",
  judul_kartu: "Change SLP approval flow",
  komentar: "I've checked it",
  keterangan: "due tomorrow",
  catatan_uat: "Submit button is now active",
  jenis_sla: "First response",
  daftar: "• C-2612/0014 – Change SLP approval flow",
};

const render = (body: string, lang: "id" | "en") => body.replace(/\{(\w+)\}/g, (m, k: string) => (lang === "en" ? SAMPLE_EN[k] : undefined) ?? SAMPLE[k] ?? m);
/** Tebal WA: *teks* → <b>. */
function WaLine({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith("*") && p.endsWith("*") && p.length > 2 ? <b key={i}>{p.slice(1, -1)}</b> : <span key={i}>{p}</span>))}
    </>
  );
}

export function TemplateEditor({ items, canUpdate }: { items: TemplateItem[]; canUpdate: boolean }) {
  const t = useTranslations("admin.templates");
  const tu = useTranslations("admin.ui");
  const eventName = useEventName();
  const [selected, setSelected] = useState(items[0]?.event ?? "");
  const [lang, setLang] = useState<"id" | "en">("id");
  const [drafts, setDrafts] = useState<Record<string, { body: string; isActive: boolean }>>({});
  const area = useRef<HTMLTextAreaElement>(null);
  const item = items.find((i) => i.event === selected) ?? items[0];
  const key = `${item?.event}.${lang}`;
  const saved = item?.[lang];
  const cur = drafts[key] ?? saved;
  const dirty = !!drafts[key] && (drafts[key].body !== saved?.body || drafts[key].isActive !== saved?.isActive);
  const save = useAction(saveTemplateAction, { success: t("savedToast"), description: t("savedToastDesc") });
  const test = useAction(sendWaTestAction, { success: t("testToast"), description: t("testToastDesc"), refresh: false });
  if (!item || !cur) return <div className="text-[13px] text-ink-3">{t("empty")}</div>;

  const set = (p: Partial<{ body: string; isActive: boolean }>) => setDrafts((d) => ({ ...d, [key]: { ...cur, ...p } }));
  const insertVar = (v: string) => {
    const el = area.current;
    const token = `{${v}}`;
    if (!el) return set({ body: cur.body + token });
    const s = el.selectionStart ?? cur.body.length;
    const e = el.selectionEnd ?? s;
    set({ body: cur.body.slice(0, s) + token + cur.body.slice(e) });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + token.length, s + token.length);
    });
  };
  const unknown = [...cur.body.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).filter((v) => !item.vars.includes(v));
  const lines = render(cur.body, lang).split("\n");
  const langLabel = (l: "id" | "en") => (l === "id" ? tu("langId") : tu("langEn"));

  return (
    <>
      <div role="listbox" aria-label={t("eventsLabel")} className="w-full max-w-[300px] shrink-0 h-fit max-h-[640px] overflow-y-auto flex flex-col gap-[4px] items-start max-xl:w-full">
        {items.map((it) => {
          const on = it.event === item.event;
          const off = !it.id.isActive;
          return (
            <button
              key={it.event}
              type="button"
              role="option"
              aria-selected={on}
              onClick={() => setSelected(it.event)}
              className={`w-full h-fit shrink-0 flex gap-[8px] py-[10px] px-[12px] items-center rounded-[8px] text-left ${on ? "bg-surface outline outline-line outline-offset-[-0.5px]" : "hover:bg-surface/70"}`}
            >
              <div className={`min-w-0 flex-1 truncate text-[13px] ${on ? "font-bold" : "font-medium"} ${off ? "text-ink-3 line-through" : "text-ink"}`}>{eventName(it.event, it.name)}</div>
              <Badge size="sm" className={it.channel !== "dm" ? "bg-[#CCFBF1] text-[#115E59]" : undefined}>
                {t(`channel.${it.channel}`)}
              </Badge>
            </button>
          );
        })}
      </div>
      <div className="flex-1 min-w-[420px] max-xl:min-w-0 h-fit flex flex-col gap-[16px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] max-xl:w-full min-w-0">
        <div className="w-full h-fit shrink-0 flex gap-[12px] items-center flex-wrap">
          <div className="text-[16px] text-ink font-bold">
            {t("heading", { name: eventName(item.event, item.name), channel: t(`channel.${item.channel}`) })}
          </div>
          <div className="flex-1 h-[1px] flex items-start" />
          <div role="group" aria-label={t("language")} className="w-fit shrink-0 h-fit flex gap-[2px] p-[3px] items-start bg-line-2 rounded-[8px]">
            {(["id", "en"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`w-fit shrink-0 h-fit flex py-[5px] px-[10px] items-start rounded-[6px] ${lang === l ? "bg-surface" : ""}`}>
                <span className={`text-[12px] font-semibold whitespace-nowrap ${lang === l ? "text-ink" : "text-ink-3"}`}>{langLabel(l)}</span>
              </button>
            ))}
          </div>
          <div className="w-fit shrink-0 h-fit flex gap-[8px] items-center">
            <Toggle label={t("activeLabel", { lang: langLabel(lang) })} checked={cur.isActive} disabled={!canUpdate} onChange={(v) => set({ isActive: v })} />
            <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{cur.isActive ? tu("active") : tu("inactive")}</div>
          </div>
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start max-2xl:flex-col">
          <div className="flex-1 h-fit flex flex-col gap-[8px] items-start max-2xl:w-full min-w-0">
            <div className="w-full flex items-center gap-[8px]">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{t("body")}</div>
              {item.isDefault[lang] && !dirty && <span className="text-[11px] text-ink-3">· {t("defaultText")}</span>}
            </div>
            <textarea
              ref={area}
              aria-label={t("bodyLabel")}
              value={cur.body}
              readOnly={!canUpdate}
              rows={Math.max(7, cur.body.split("\n").length + 1)}
              onChange={(e) => set({ body: e.target.value })}
              className="w-full h-fit shrink-0 p-[14px] bg-canvas outline outline-line outline-offset-[-0.5px] rounded-[10px] text-[13px] leading-[20px] text-ink font-['JetBrains_Mono',system-ui,sans-serif] resize-y focus:outline-primary focus:outline-[1.5px]"
            />
            <div className="text-[12px] text-ink-2">{canUpdate ? t("varsClick") : t("vars")}</div>
            <div className="w-full h-fit shrink-0 flex flex-wrap gap-[6px] items-start">
              {item.vars.map((v) => (
                <button key={v} type="button" disabled={!canUpdate} onClick={() => insertVar(v)} className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full hover:brightness-95 disabled:cursor-default">
                  <span className="text-[11px] text-info-dark font-semibold whitespace-nowrap">{`{${v}}`}</span>
                </button>
              ))}
            </div>
            {unknown.length > 0 && <div className="text-[12px] text-warning-dark">{t("unknownVars", { vars: unknown.map((u) => `{${u}}`).join(", ") })}</div>}
            {cur.body.trim().length < 10 && <div className="text-[12px] text-primary">{t("minLength")}</div>}
          </div>
          <div className="w-full max-w-[300px] shrink-0 h-fit flex flex-col gap-[8px] items-start max-2xl:w-full">
            <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{t("preview")}</div>
            <div className="w-full h-fit shrink-0 flex flex-col p-[14px] items-start bg-[#E7DDD3] rounded-[12px]">
              <div className="w-full h-fit shrink-0 flex flex-col gap-[3px] py-[8px] px-[10px] items-start bg-surface rounded-[0px_10px_10px_10px]">
                <div className="text-[12px] text-[#0F766E] font-bold whitespace-nowrap">Citius PMS</div>
                {lines.map((l, i) => (
                  <div key={i} className={`min-h-[16px] w-full break-words text-[12px] font-normal ${l.includes(SAMPLE.link) ? "text-[#2563EB]" : "text-ink"}`}>
                    <WaLine text={l} />
                  </div>
                ))}
                <div className="w-full text-right text-[10px] text-ink-2 font-normal whitespace-nowrap">14:30 ✓✓</div>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full h-fit shrink-0 flex flex-wrap gap-[10px] justify-end items-center">
          {dirty && <span className="mr-auto text-[12px] text-warning-dark font-medium">{tu("unsaved")}</span>}
          {dirty && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setDrafts((d) => {
                  const n = { ...d };
                  delete n[key];
                  return n;
                })
              }
            >
              {t("discard")}
            </Button>
          )}
          <Button variant="secondary" size="sm" icon={SendIcon} disabled={test.pending} onClick={() => test.call()} className="disabled:opacity-50">
            {t("sendTest")}
          </Button>
          {canUpdate && (
            <Button
              size="sm"
              icon={CheckIcon}
              disabled={!dirty || save.pending || cur.body.trim().length < 10}
              onClick={async () => {
                const k = key;
                const res = await save.call({ event: item.event as never, lang, body: cur.body, isActive: cur.isActive });
                // Draf dibiarkan sampai data server baru tiba (dibandingkan via `dirty`), cukup hapus bila sukses.
                if (res.ok)
                  setDrafts((d) => {
                    const n = { ...d };
                    delete n[k];
                    return n;
                  });
              }}
              className="disabled:opacity-50"
            >
              {t("save")}
            </Button>
          )}
        </div>
      </div>
    </>
  );
}

/** Muat ulang status WAHA & outbox (data dibaca ulang di server). */
export function RefreshButton({ label, className }: { label?: string; className?: string }) {
  const t = useTranslations("admin.templates");
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(() => router.refresh())} className={className}>
      <RefreshCwIcon className={`size-[14px] shrink-0 ${pending ? "animate-spin" : ""}`} />
      {label ?? t("refreshStatus")}
    </button>
  );
}
