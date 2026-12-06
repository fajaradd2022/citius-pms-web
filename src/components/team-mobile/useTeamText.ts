import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import type { TaskItem } from "@/server/services/reports";

/**
 * Teks dinamis layar mobile tim dalam bahasa aktif (namespace `teamMobile`): sisa / lewat SLA, umur tiket,
 * tanggal singkat, serta pemetaan teks `myTasks()` (service berbahasa Indonesia) ke katalog.
 * Bisa dipakai di server component (non-async) maupun client component.
 */
const TASK_ACTIONS: Record<string, string> = {
  "Respon awal": "respond",
  "Klasifikasi / jawab": "classify",
  "Analisis vs Baseline": "analyze",
  "Susun ruang lingkup MoU": "mouScope",
  "Isi mandays & jadwal MoU": "mouMandays",
  "Putuskan sengketa": "dispute",
  "Kerjakan kartu": "card",
  "Tinjau MoU": "reviewMou",
};

export function useTeamText() {
  const t = useTranslations("teamMobile");
  const f = useFmt();
  return useMemo(() => {
    /** Durasi singkat: `12 mnt`, `2 jam`, `3 hr`. */
    const dur = (min: number) => {
      const m = Math.abs(Math.round(min));
      const h = Math.floor(m / 60);
      return h >= 24 ? t("dur.days", { n: Math.floor(h / 24) }) : h > 0 ? t("dur.hours", { n: h }) : t("dur.minutes", { n: m });
    };
    /** Tanggal WIB → [hari, bulan singkat, tahun] dalam bahasa aktif. */
    const parts = (d: Date | string) => f.longDate(d).split(" ");
    const column = (name: string) => (name === "Siap UAT" ? t("move.uatColumn") : name);
    return {
      dur,
      /** Sisa / lewat dalam menit kerja: "Sisa 12 mnt" / "12 min left", "Lewat 2 jam" / "2 h overdue". */
      remaining: (min: number) => (min < 0 ? t("late", { d: dur(min) }) : t("left", { d: dur(min) })),
      /** Umur sejak waktu ISO: `5 mnt`, `1 jam`, `3 hr`. */
      age: (iso: string, now = Date.now()) => dur(Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000))),
      /** `Jumat, 5 Des 2026` (WIB). */
      today: (now = new Date()) => {
        const w = new Date(now.getTime() + 7 * 3600_000);
        return `${t(`days.${w.getUTCDay()}`)}, ${f.longDate(now)}`;
      },
      /** `03 Des` (WIB). */
      shortDay: (iso: string | Date) => {
        const [d, m] = parts(iso);
        return `${d.padStart(2, "0")} ${m}`;
      },
      /** `10–11 Des` / `28 Des – 3 Jan 2027`. */
      range: (a: string | null, b: string | null) => {
        if (!a || !b) return null;
        const [da, ma, ya] = parts(a);
        const [db, mb, yb] = parts(b);
        if (ya === yb && ma === mb) return da === db ? `${da} ${ma}` : `${da}–${db} ${ma}`;
        if (ya === yb) return `${da} ${ma} – ${db} ${mb}`;
        return `${da} ${ma} ${ya} – ${db} ${mb} ${yb}`;
      },
      /** Teks tugas dari `myTasks()` → katalog (selain yang dikenal tampil apa adanya). */
      taskAction: (a: string) => (TASK_ACTIONS[a] ? t(`task.${TASK_ACTIONS[a]}`) : a),
      taskTitle: (task: Pick<TaskItem, "kind" | "title">) => {
        const m = task.kind === "mou" ? task.title.match(/^MoU (\S+) tidak disetujui$/) : null;
        return m ? t("task.mouRejected", { number: m[1] }) : task.title;
      },
      taskSubtitle: (s: string) => {
        if (s === "Revisi atau eskalasi ke L4") return t("task.mouRejectedSub");
        const [a, b] = s.split(" · ");
        return b ? `${a} · ${column(b)}` : s;
      },
      /** Nama kolom board bawaan berbahasa Indonesia ("Siap UAT") → katalog; kolom lain (data) apa adanya. */
      column,
      /** Pesan WA pembuka ke pelapor (PRD §7.6 "Tanya via WA"). */
      waText: (name: string, number: string, title: string) => t("waText", { name, number, title }),
    };
  }, [t, f]);
}
