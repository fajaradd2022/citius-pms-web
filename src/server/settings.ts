import { eq } from "drizzle-orm";
import { db, schema, type Tx } from "@/server/db";
import { DEFAULT_SETTINGS, SETTINGS_KEYS, settingsSchema, type Settings, type SettingsKey } from "@/lib/settings-schema";
import { audit, type Actor } from "@/server/audit";

/** Baca satu grup pengaturan; nilai tersimpan digabung di atas default (kunci baru tetap punya nilai). */
export async function getSetting<K extends SettingsKey>(key: K, tx: Tx = db): Promise<Settings[K]> {
  const [row] = await tx.select({ value: schema.settings.value }).from(schema.settings).where(eq(schema.settings.key, key));
  const merged = { ...DEFAULT_SETTINGS[key], ...((row?.value as object) ?? {}) };
  const parsed = settingsSchema[key].safeParse(merged);
  return (parsed.success ? parsed.data : DEFAULT_SETTINGS[key]) as Settings[K];
}

export async function getAllSettings(tx: Tx = db): Promise<Settings> {
  const rows = await tx.select().from(schema.settings);
  const out = { ...DEFAULT_SETTINGS } as Record<SettingsKey, unknown>;
  for (const r of rows) {
    if (!SETTINGS_KEYS.includes(r.key as SettingsKey)) continue;
    const k = r.key as SettingsKey;
    const parsed = settingsSchema[k].safeParse({ ...DEFAULT_SETTINGS[k], ...(r.value as object) });
    if (parsed.success) out[k] = parsed.data;
  }
  return out as Settings;
}

/** Simpan grup pengaturan + catat di Audit Log (PRD §11.7: nilai lama → baru). */
export async function updateSetting<K extends SettingsKey>(key: K, value: unknown, actor: Actor): Promise<Settings[K]> {
  const parsed = settingsSchema[key].parse(value) as Settings[K];
  return db.transaction(async (tx) => {
    const before = await getSetting(key, tx);
    await tx
      .insert(schema.settings)
      .values({ key, value: parsed, updatedBy: actor.userId, updatedAt: new Date() })
      .onConflictDoUpdate({ target: schema.settings.key, set: { value: parsed, updatedBy: actor.userId, updatedAt: new Date() } });
    await audit(tx, actor, { module: "Pengaturan", entity: `settings.${key}`, entityId: key, action: "update", oldValue: before, newValue: parsed });
    return parsed;
  });
}
