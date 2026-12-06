import { asc, eq } from "drizzle-orm";
import { db, schema, type Tx } from "@/server/db";
import { getSetting } from "@/server/settings";
import type { RequestType } from "@/server/db/schema";

/**
 * Deteksi modul & jenis permintaan tanpa AI (PRD §8.2 opsi B, §8.6):
 * normalisasi (huruf kecil, buang tanda baca, sinonim rubah→ubah) lalu cocokkan kata kunci.
 * Frasa dicocokkan per batas kata agar "slp" tidak cocok di dalam "help".
 */

export function normalize(text: string, synonyms: Record<string, string>): string {
  const words = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s/-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => synonyms[w] ?? w);
  return ` ${words.join(" ")} `;
}

function hits(normalized: string, keywords: string[], synonyms: Record<string, string>): number {
  let score = 0;
  for (const k of keywords) {
    const nk = normalize(k, synonyms).trim();
    if (nk && normalized.includes(` ${nk} `)) score += nk.split(" ").length; // frasa lebih panjang = lebih yakin
  }
  return score;
}

export type Detection = {
  module: { id: number; name: string } | null;
  type: RequestType | null;
  /** Kandidat lain bila skor seri - UI menampilkan chips. */
  moduleCandidates: { id: number; name: string }[];
};

export async function detectRequest(text: string, tx: Tx = db): Promise<Detection> {
  const cfg = await getSetting("ticket", tx);
  const mods = await tx
    .select({ id: schema.modules.id, name: schema.modules.name, keywords: schema.modules.keywords })
    .from(schema.modules)
    .where(eq(schema.modules.isActive, true))
    .orderBy(asc(schema.modules.position));
  const n = normalize(text, cfg.synonyms);

  const scored = mods
    .map((m) => ({ id: m.id, name: m.name, score: hits(n, [m.name, ...m.keywords], cfg.synonyms) }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score);
  const top = scored[0];
  const tied = top ? scored.filter((s) => s.score === top.score) : [];

  const typeScores = (Object.keys(cfg.typeKeywords) as RequestType[])
    .map((t) => ({ t, score: hits(n, cfg.typeKeywords[t], cfg.synonyms) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  // Seri antar jenis → biarkan customer memilih lewat chips.
  const type = typeScores.length && (typeScores.length === 1 || typeScores[0].score > typeScores[1].score) ? typeScores[0].t : null;

  return {
    module: tied.length === 1 ? { id: top.id, name: top.name } : null,
    type,
    moduleCandidates: tied.length > 1 ? tied.map(({ id, name }) => ({ id, name })) : [],
  };
}

/** Judul otomatis `[Modul] – kalimat pertama` maks 100 karakter (PRD §8.3). */
export function autoTitle(moduleName: string, description: string): string {
  const first = description.trim().split(/(?<=[.!?])\s|\n/)[0]?.trim() ?? "";
  const sentence = first.charAt(0).toUpperCase() + first.slice(1);
  const t = `${moduleName} – ${sentence}`;
  return t.length > 100 ? `${t.slice(0, 99).trimEnd()}…` : t;
}
