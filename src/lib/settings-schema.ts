import { z } from "zod";

/**
 * Skema & nilai default halaman Pengaturan (PRD §11.7). Semua angka aturan bisnis dibaca dari sini,
 * tidak di-hardcode di service. Aman diimpor dari client (untuk form Pengaturan).
 */

const duration = z.object({ value: z.number().positive(), unit: z.enum(["hours", "days"]) });
export type Duration = z.infer<typeof duration>;

export const settingsSchema = {
  sla: z.object({
    /** Respon awal - menit kerja. */
    responseMinutes: z.number().int().positive(),
    /** Reminder respon awal ke L1 (menit kerja sejak NEW). */
    responseReminderMinutes: z.number().int().positive(),
    classifyDays: z.number().positive(),
    /** Target perbaikan Bug per prioritas - wajib diisi sebelum go-live (`configured`). */
    bugFix: z.object({ CRITICAL: duration, HIGH: duration, NORMAL: duration, configured: z.boolean() }),
    mouDraftDays: z.number().positive(),
    mouSignDays: z.number().positive(),
    mouSignAction: z.enum(["close"]),
    uatDays: z.number().positive(),
    uatAction: z.enum(["accept"]),
    confirmDays: z.number().positive(),
    mouSignReminders: z.array(z.number().int().positive()),
    uatReminders: z.array(z.number().int().positive()),
  }),
  workHours: z.object({
    /** 1 = Senin … 7 = Minggu (ISO). */
    days: z.array(z.number().int().min(1).max(7)),
    start: z.string().regex(/^\d{2}:\d{2}$/),
    end: z.string().regex(/^\d{2}:\d{2}$/),
    timezone: z.literal("Asia/Jakarta"),
  }),
  mou: z.object({
    picMaxMandays: z.number().positive(),
    terms: z.string(),
  }),
  credit: z.object({
    initialMandays: z.number().min(0),
    period: z.enum(["monthly", "yearly"]),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    remainder: z.enum(["carry", "expire"]),
    carryMax: z.number().min(0),
  }),
  ticket: z.object({
    /** Kata kunci jenis permintaan (PRD §8.2 opsi B). */
    typeKeywords: z.object({ BUG: z.array(z.string()), CR: z.array(z.string()), QUESTION: z.array(z.string()) }),
    /** Sinonim normalisasi, mis. rubah → ubah (PRD §8.6). */
    synonyms: z.record(z.string(), z.string()),
    draftExpiryDays: z.number().int().positive(),
  }),
  whatsapp: z.object({
    groupChatId: z.string(),
    reminderStart: z.string().regex(/^\d{2}:\d{2}$/),
    reminderEnd: z.string().regex(/^\d{2}:\d{2}$/),
    rateSeconds: z.number().positive(),
    replyDigestMinutes: z.number().int().positive(),
  }),
  general: z.object({
    defaultLanguage: z.enum(["id", "en"]),
    apkUrl: z.string(),
    apkVersion: z.string(),
  }),
  ai: z.object({
    enabled: z.boolean(),
    model: z.string(),
  }),
  api: z.object({
    rateLimitPerMinute: z.number().int().positive(),
  }),
} as const;

export type SettingsKey = keyof typeof settingsSchema;
export type Settings = { [K in SettingsKey]: z.infer<(typeof settingsSchema)[K]> };

export const DEFAULT_SETTINGS: Settings = {
  sla: {
    responseMinutes: 60,
    responseReminderMinutes: 45,
    classifyDays: 1,
    bugFix: {
      CRITICAL: { value: 4, unit: "hours" },
      HIGH: { value: 2, unit: "days" },
      NORMAL: { value: 5, unit: "days" },
      configured: false,
    },
    mouDraftDays: 3,
    mouSignDays: 5,
    mouSignAction: "close",
    uatDays: 5,
    uatAction: "accept",
    confirmDays: 3,
    mouSignReminders: [3, 4],
    uatReminders: [3],
  },
  workHours: { days: [1, 2, 3, 4, 5], start: "08:00", end: "17:00", timezone: "Asia/Jakarta" },
  mou: {
    picMaxMandays: 5,
    terms:
      "1. UAT dilakukan maks. 5 hari kerja sejak status Siap Dicek; tidak ada respon dianggap sesuai.\n" +
      "2. Bug yang ditemukan pada hasil CR ini diperbaiki tanpa memotong kredit.\n" +
      "3. Perubahan di luar ruang lingkup diajukan sebagai CR baru.",
  },
  credit: { initialMandays: 60, period: "yearly", startDate: "2026-12-01", remainder: "carry", carryMax: 10 },
  ticket: {
    typeKeywords: {
      BUG: ["error", "gagal", "tidak bisa", "gak bisa", "nggak bisa", "tidak jalan", "tidak muncul", "tidak terkirim", "macet", "rusak", "bug", "500", "hang", "lambat"],
      CR: ["ubah", "tambah", "ganti", "hapus", "perbarui", "update", "minta", "buat", "tampilkan", "pindah", "urutan"],
      QUESTION: ["bagaimana", "gimana", "cara", "tanya", "panduan", "apakah", "dimana", "di mana", "kenapa"],
    },
    synonyms: { rubah: "ubah", robah: "ubah", tdk: "tidak", gk: "tidak", ga: "tidak", gak: "tidak", gabisa: "tidak bisa", nambah: "tambah", hilangkan: "hapus" },
    draftExpiryDays: 7,
  },
  whatsapp: { groupChatId: "", reminderStart: "08:00", reminderEnd: "17:00", rateSeconds: 3, replyDigestMinutes: 15 },
  general: { defaultLanguage: "id", apkUrl: "/download/pms.apk", apkVersion: "1.0.0" },
  ai: { enabled: false, model: "claude-haiku-5-5" },
  api: { rateLimitPerMinute: 60 },
};

export const SETTINGS_KEYS = Object.keys(settingsSchema) as SettingsKey[];
