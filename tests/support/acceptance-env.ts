/**
 * Arahkan DATABASE_URL ke `<db>_acceptance_test` SEBELUM modul aplikasi mana pun dimuat.
 * Wajib menjadi import PERTAMA di tests/acceptance.test.ts: import statis ESM dievaluasi lebih dulu daripada
 * kode file tes, dan `@/server/db` membuat koneksi saat pertama diimpor (mis. lewat ./dal → @/server/access).
 * Tanpa ini seed() & seluruh tes berjalan di database dev.
 */
const base = process.env.PMS_BASE_DATABASE_URL ?? process.env.DATABASE_URL;
if (!base) throw new Error("DATABASE_URL belum diisi (.env)");
process.env.PMS_BASE_DATABASE_URL = base;
process.env.DATABASE_URL = base.replace(/\/([^/?]+)(\?|$)/, "/$1_acceptance_test$2");
process.env.WAHA_URL = ""; // worker WA selalu dry-run di tes

export {};
