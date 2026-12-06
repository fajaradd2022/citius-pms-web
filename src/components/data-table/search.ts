/**
 * Aturan pencarian tabel (PRD §12.6d).
 * - Mode tunggal: ≥ 3 karakter, "mengandung", tidak peka huruf besar/kecil.
 * - Mode multi (ada `;`): token dipisah `;`, spasi dibuang, duplikat/kosong diabaikan,
 *   tiap token ≥ 3 karakter, maks 100 token, digabung OR.
 */
export type ParsedSearch = { active: boolean; multi: boolean; tokens: string[] };

export function parseSearch(input: string): ParsedSearch {
  const q = input.trim();
  if (q.includes(";")) {
    const tokens = [...new Set(q.split(";").map((t) => t.replace(/\s+/g, "")).filter((t) => t.length >= 3))].slice(0, 100);
    return { active: tokens.length > 0, multi: true, tokens };
  }
  return { active: q.length >= 3, multi: false, tokens: q.length >= 3 ? [q] : [] };
}

/** Cocokkan teks baris terhadap pencarian; kembalikan juga token yang cocok (untuk info "tidak ditemukan"). */
export function rowMatches(text: string, search: ParsedSearch): { ok: boolean; tokens: string[] } {
  if (!search.active) return { ok: true, tokens: [] };
  const hay = text.toLowerCase();
  const tokens = search.tokens.filter((t) => hay.includes(t.toLowerCase()));
  return { ok: tokens.length > 0, tokens };
}
