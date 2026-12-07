/**
 * Kesetaraan katalog terjemahan (PRD §15 "Seluruh UI tersedia dalam Bahasa Indonesia dan Inggris"):
 * setiap file & kunci di messages/id wajib ada di messages/en (dan sebaliknya) dengan placeholder `{…}` yang sama.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

type Tree = { [k: string]: string | Tree };
const dir = (l: string) => path.join(process.cwd(), "messages", l);
const load = (l: string, f: string) => JSON.parse(readFileSync(path.join(dir(l), f), "utf8")) as Tree;

function flatten(t: Tree, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(t)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out.set(key, v);
    else for (const [kk, vv] of flatten(v, key)) out.set(kk, vv);
  }
  return out;
}

/** Nama argumen ICU tingkat atas ({name}, {count, plural, …}). */
const args = (s: string) => new Set([...s.matchAll(/\{\s*(\w+)\s*(?:,|\})/g)].map((m) => m[1]));

test("file katalog id & en sama", () => {
  const id = readdirSync(dir("id")).filter((f) => f.endsWith(".json")).sort();
  const en = readdirSync(dir("en")).filter((f) => f.endsWith(".json")).sort();
  assert.deepEqual(en, id);
});

test("kunci & placeholder id = en", () => {
  const problems: string[] = [];
  for (const file of readdirSync(dir("id")).filter((f) => f.endsWith(".json"))) {
    const id = flatten(load("id", file));
    const en = flatten(load("en", file));
    for (const k of id.keys()) if (!en.has(k)) problems.push(`${file}: kunci "${k}" tidak ada di en`);
    for (const k of en.keys()) if (!id.has(k)) problems.push(`${file}: kunci "${k}" tidak ada di id`);
    for (const [k, v] of id) {
      const e = en.get(k);
      if (e === undefined) continue;
      const a = [...args(v)].sort().join(",");
      const b = [...args(e)].filter((x) => x !== "count" || args(v).has("count")).sort().join(",");
      if (a !== b) problems.push(`${file}: placeholder "${k}" beda (id: ${a || "-"} · en: ${b || "-"})`);
      if (!e.trim()) problems.push(`${file}: terjemahan "${k}" kosong`);
    }
  }
  assert.deepEqual(problems, []);
});

test("teks sistem tersimpan diterjemahkan saat tampil, teks manusia apa adanya", async () => {
  const { translateSystemText } = await import("../src/i18n/system-text");
  assert.equal(translateSystemText("Sedang dikerjakan developer", "en"), "Being worked on by the developer");
  assert.equal(translateSystemText("Ruang lingkup v2 disetujui Budi Santoso", "en"), "Scope v2 approved by Budi Santoso");
  assert.equal(translateSystemText("Periode 2026-12-01 s.d. 2027-02-28", "en"), "Period 2026-12-01 to 2027-02-28");
  assert.equal(translateSystemText("C-2612/0035 – CR dibatalkan", "en"), "C-2612/0035 – CR cancelled");
  assert.equal(translateSystemText("Sedang dikerjakan developer", "id"), "Sedang dikerjakan developer");
  assert.equal(translateSystemText("Tolong cek lagi ya", "en"), "Tolong cek lagi ya");
});
