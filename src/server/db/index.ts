import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Koneksi PostgreSQL bersama. Dipakai oleh Next.js (server) dan worker.
 * Di dev, simpan di globalThis agar hot reload tidak membuka koneksi baru terus-menerus.
 */
const globalForDb = globalThis as unknown as { pmsSql?: ReturnType<typeof postgres> };

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL belum diisi (lihat .env.example)");

const client = globalForDb.pmsSql ?? postgres(url, { max: 10 });
if (process.env.NODE_ENV !== "production") globalForDb.pmsSql = client;

export const db = drizzle(client, { schema, casing: "snake_case" });
export type DB = typeof db;
/** Transaksi atau koneksi biasa - service menerima keduanya. */
export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0] | DB;
export { schema };

/**
 * Referensi kolom tabel luar di dalam subquery: selalu `"tabel"."kolom"`.
 * Drizzle menulis `${schema.x.id}` sebagai `"id"` saja pada select satu tabel, sehingga di dalam
 * subquery nama itu malah merujuk ke tabel subquery (hasil salah tanpa error).
 */
export const outer = (table: string, column = "id") => sql.raw(`"${table}"."${column}"`);
