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
    /** Penyusunan ruang lingkup CR (HK sejak SCOPE_DRAFTING) - PRD §7.5. */
    scopeDraftDays: z.number().positive(),
    /** Pengingat ruang lingkup belum disepakati: interval HK (default mingguan = 5 HK), bisa dimatikan - PRD §11.7. */
    scopeReminderEnabled: z.boolean(),
    scopeReminderDays: z.number().int().positive(),
    uatDays: z.number().positive(),
    uatAction: z.enum(["accept"]),
    confirmDays: z.number().positive(),
    uatReminders: z.array(z.number().int().positive()),
  }),
  workHours: z.object({
    /** 1 = Senin … 7 = Minggu (ISO). */
    days: z.array(z.number().int().min(1).max(7)),
    start: z.string().regex(/^\d{2}:\d{2}$/),
    end: z.string().regex(/^\d{2}:\d{2}$/),
    timezone: z.literal("Asia/Jakarta"),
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
    scopeDraftDays: 3,
    scopeReminderEnabled: true,
    scopeReminderDays: 5,
    uatDays: 5,
    uatAction: "accept",
    confirmDays: 3,
    uatReminders: [3],
  },
  workHours: { days: [1, 2, 3, 4, 5], start: "08:00", end: "17:00", timezone: "Asia/Jakarta" },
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
