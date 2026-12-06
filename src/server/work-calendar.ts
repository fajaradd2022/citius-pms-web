import { db, schema, type Tx } from "@/server/db";
import { getSetting } from "@/server/settings";
import type { Duration } from "@/lib/settings-schema";

/**
 * Kalender kerja untuk SLA (PRD §4.3 & §11.7 tab Jam Kerja): hari & jam kerja WIB, minus hari libur.
 * WIB = UTC+7 tanpa DST, jadi konversi cukup dengan offset tetap.
 */
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type WorkCalendar = {
  days: number[];
  startMin: number;
  endMin: number;
  holidays: Set<string>;
};

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export async function loadCalendar(tx: Tx = db): Promise<WorkCalendar> {
  const wh = await getSetting("workHours", tx);
  const hol = await tx.select({ date: schema.holidays.date }).from(schema.holidays);
  return { days: wh.days, startMin: toMinutes(wh.start), endMin: toMinutes(wh.end), holidays: new Set(hol.map((h) => h.date)) };
}

/** Panjang satu hari kerja (menit) - dasar konversi "HK" ke menit kerja. */
export const dayMinutes = (cal: WorkCalendar) => cal.endMin - cal.startMin;

export function durationToMinutes(d: Duration, cal: WorkCalendar): number {
  return Math.round(d.unit === "hours" ? d.value * 60 : d.value * dayMinutes(cal));
}

/** Tanggal WIB `YYYY-MM-DD` dari sebuah instant. */
export function wibDate(d: Date): string {
  return new Date(d.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

/** Awal hari (00:00 WIB) sebagai epoch ms. */
function wibDayStart(ms: number): number {
  const local = ms + WIB_OFFSET_MS;
  return local - (local % DAY_MS) - WIB_OFFSET_MS;
}

function isWorkDay(dayStartMs: number, cal: WorkCalendar): boolean {
  const local = new Date(dayStartMs + WIB_OFFSET_MS);
  const iso = local.getUTCDay() === 0 ? 7 : local.getUTCDay();
  return cal.days.includes(iso) && !cal.holidays.has(local.toISOString().slice(0, 10));
}

/** Tambah N menit kerja ke sebuah waktu. */
export function addWorkMinutes(from: Date, minutes: number, cal: WorkCalendar): Date {
  let remaining = Math.max(0, minutes);
  let day = wibDayStart(from.getTime());
  let cursor = from.getTime();
  for (let guard = 0; guard < 3660; guard++) {
    if (isWorkDay(day, cal)) {
      const open = day + cal.startMin * 60_000;
      const close = day + cal.endMin * 60_000;
      const start = Math.max(cursor, open);
      if (start < close) {
        const avail = (close - start) / 60_000;
        if (remaining <= avail) return new Date(start + remaining * 60_000);
        remaining -= avail;
      }
    }
    day += DAY_MS;
    cursor = day;
  }
  throw new Error("addWorkMinutes: kalender kerja tidak punya hari kerja");
}

/** Jumlah menit kerja di antara dua waktu (a ≤ b). */
export function workMinutesBetween(a: Date, b: Date, cal: WorkCalendar): number {
  if (b <= a) return 0;
  let total = 0;
  for (let day = wibDayStart(a.getTime()); day <= b.getTime(); day += DAY_MS) {
    if (!isWorkDay(day, cal)) continue;
    const open = Math.max(day + cal.startMin * 60_000, a.getTime());
    const close = Math.min(day + cal.endMin * 60_000, b.getTime());
    if (close > open) total += (close - open) / 60_000;
  }
  return Math.round(total);
}

/** Apakah sekarang dalam jam kerja (untuk jam kirim reminder WA, PRD §10.1). */
export function isWithinWorkHours(at: Date, cal: WorkCalendar, startMin = cal.startMin, endMin = cal.endMin): boolean {
  const day = wibDayStart(at.getTime());
  if (!isWorkDay(day, cal)) return false;
  const min = (at.getTime() - day) / 60_000;
  return min >= startMin && min < endMin;
}

export { toMinutes as hhmmToMinutes };
