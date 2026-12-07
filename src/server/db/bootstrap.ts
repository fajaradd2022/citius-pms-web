/**
 * Inisialisasi database PRODUKSI yang masih kosong: data dasar + SATU akun Super Admin, tanpa data demo.
 *
 *   docker compose run --rm -it migrate npx tsx src/server/db/bootstrap.ts      (server, setelah migrasi)
 *   npx tsx --env-file=.env src/server/db/bootstrap.ts                          (lokal)
 *
 * - Menolak berjalan bila sudah ada user (tidak pernah menimpa/menghapus data).
 * - Username, nama & password diketik langsung di terminal; password tidak ditampilkan dan tidak disimpan
 *   di mana pun selain hash Better Auth. User lain dibuat Super Admin lewat Master Data → User.
 */
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { hashPassword } from "better-auth/crypto";
import { sql } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { currentPeriod } from "@/server/services/credit";
import { createMasterData } from "@/server/db/seed";

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });

async function ask(question: string, fallback = ""): Promise<string> {
  const a = (await rl.question(fallback ? `${question} [${fallback}]: ` : `${question}: `)).trim();
  return a || fallback;
}

/**
 * Input tersembunyi: stdin mode raw, tiap karakter ditampilkan sebagai `*` (tidak pernah teks aslinya).
 * Dipanggil SETELAH readline ditutup agar readline tidak ikut membaca & menampilkan ketikan.
 */
function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    process.stdout.write(`${question}: `);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (ch === "\u0003") {
          stdin.setRawMode(false);
          process.stdout.write("\n✗ Dibatalkan\n");
          process.exit(130);
        }
        if (ch === "\u007f" || ch === "\b") {
          if (value) {
            value = value.slice(0, -1);
            process.stdout.write("\b \b");
          }
          continue;
        }
        if (ch >= " ") {
          value += ch;
          process.stdout.write("*");
        }
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  const [{ n }] = (await db.execute(sql`select count(*)::int as n from ${schema.users}`)) as unknown as { n: number }[];
  if (n > 0) throw new Error(`Database sudah berisi ${n} user - bootstrap hanya untuk database kosong. Kelola user lewat Master Data → User.`);
  if (!process.stdin.isTTY) throw new Error("Jalankan secara interaktif (docker compose run --rm -it …) agar password bisa diketik.");

  console.log("Inisialisasi Citius PMS - data dasar + akun Super Admin pertama\n");
  const custName = await ask("Nama organisasi customer", "PT DSSP Power Sumsel");
  const custShort = await ask("Singkatan customer", "DSSP");
  const name = await ask("Nama lengkap Super Admin", "Super Admin Citius");
  const username = (await ask("Username Super Admin")).toLowerCase();
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) throw new Error("Username 3–32 karakter: huruf kecil, angka, titik, - atau _.");
  rl.close(); // pertanyaan teks selesai - password dibaca langsung dari stdin (mode raw)
  const password = await askHidden("Password (min. 10 karakter)");
  if (password.length < 10) throw new Error("Password minimal 10 karakter.");
  if ((await askHidden("Ulangi password")) !== password) throw new Error("Password tidak sama.");

  console.log("\n• Data dasar (organisasi, role, modul, hari libur, template WA, board)");
  const { customer, vendor, roles } = await createMasterData({ name: custName, shortName: custShort });
  await db.transaction((tx) => currentPeriod(tx, customer.id));

  console.log("• Akun Super Admin");
  const id = randomUUID();
  await db.insert(schema.users).values({ id, name, email: `${username}@pms.local`, username, displayUsername: username, orgId: vendor.id, roleId: roles.super_admin, jobTitle: "Super Admin" });
  await db.insert(schema.accounts).values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: await hashPassword(password) });

  console.log(`\n✓ Selesai. Login sebagai "${username}" lalu lengkapi nomor WhatsApp di halaman Akun.`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    rl.close();
    console.error(`✗ ${(e as Error).message}`);
    process.exit(1);
  });
