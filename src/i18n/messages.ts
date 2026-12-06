import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Locale } from "./config";

/**
 * Katalog pesan per namespace: `messages/<locale>/<namespace>.json` → `{ [namespace]: {...} }`.
 * Satu file per layar/komponen agar beberapa orang bisa menerjemahkan tanpa konflik.
 * Di produksi dibaca sekali lalu di-cache; di dev dibaca ulang agar perubahan langsung terlihat.
 */
type Catalog = Record<string, unknown>;
const cache = new Map<Locale, Catalog>();

export function loadMessages(locale: Locale): Catalog {
  const hit = cache.get(locale);
  if (hit && process.env.NODE_ENV === "production") return hit;
  const dir = path.join(process.cwd(), "messages", locale);
  const out: Catalog = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    out[file.slice(0, -5)] = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
  }
  cache.set(locale, out);
  return out;
}
