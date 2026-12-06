/** Hasil server action - dipakai bersama server & client. Error berisi pesan bahasa awam (aman ditampilkan). */
export type ActionResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string; code?: string };
