# 11 · Pengujian & verifikasi

Citius PMS punya tiga lapis pemeriksaan:

| Lapis | Alat | Yang dijamin |
| --- | --- | --- |
| Tipe | `npx tsc --noEmit` | Kontrak antar-lapisan (service ↔ page ↔ komponen) tetap konsisten |
| Integrasi backend | `npm test` (`node:test` lewat `tsx`) terhadap PostgreSQL sungguhan | Aturan bisnis PRD §16 di lapisan service, Route Handler, dan job worker |
| UI end-to-end | Playwright (`playwright-core`) + Edge headless - **praktik yang dianjurkan, belum ada di repo** | Layar tampil tanpa galat, tidak meluap, sudah diterjemahkan, tidak berubah secara visual |

Dokumen terkait: setup lokal [02-setup-dan-menjalankan.md](02-setup-dan-menjalankan.md) · database & seed
[04-database.md](04-database.md) · alur bisnis yang diuji [06-alur-bisnis.md](06-alur-bisnis.md) · worker
[07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md) · konvensi PR
[14-konvensi-dan-kontribusi.md](14-konvensi-dan-kontribusi.md).

---

## 1. Menjalankan tes

```powershell
docker compose up -d postgres   # PostgreSQL 17 (lihat 02-setup-dan-menjalankan.md)
npm test
```

`package.json`:

```json
"test": "tsx --env-file=.env --test tests/*.test.ts"
```

- `--env-file=.env` - **wajib ada file `.env`** dengan `DATABASE_URL` (salin dari `.env.example`). Node
  menolak berjalan bila file tidak ditemukan.
- `--test` - runner bawaan Node (`node:test`); setiap file tes berjalan di **proses terpisah secara paralel**.
- User database harus boleh `CREATE DATABASE` (user `pms` di container `postgres` sudah superuser).

Menjalankan satu file / satu tes:

```powershell
npx tsx --env-file=.env --test tests/flows.test.ts
npx tsx --env-file=.env --test --test-name-pattern="multi" tests/flows.test.ts
npx tsx --test tests/i18n.test.ts            # tanpa database, tanpa .env
```

## 2. Tiga suite

| File | Database | Cara memanggil kode aplikasi | Isi |
| --- | --- | --- | --- |
| [`tests/flows.test.ts`](../tests/flows.test.ts) | `<db>_test` (mis. `pms_test`) | Service langsung (`@/server/services/*`) | Alur bisnis inti: Buat Tiket & pembatalan tiket, visibilitas customer, pencarian, ruang lingkup CR di tiket & kredit, Kanban & UAT, Release, RBAC, bahasa notifikasi, mention, notifikasi dibaca |
| [`tests/acceptance.test.ts`](../tests/acceptance.test.ts) | `<db>_acceptance_test` (lihat §2.2) | Service + **Route Handler** + job worker, sesi lewat `setTestViewer()` | Kriteria PRD §16 yang bisa diverifikasi di backend: WA outbox, SLA otomatis, Release, Import, API key & webhook, export, Pengaturan, Audit Log |
| [`tests/i18n.test.ts`](../tests/i18n.test.ts) | – | Membaca `messages/` dan `src/i18n/system-text.ts` | Paritas katalog `id` ↔ `en` - lihat [10-i18n.md](10-i18n.md) §11 |

### 2.1 Database tes sendiri per suite

Kedua suite database membentuk URL tes dari `DATABASE_URL` dengan menambah akhiran pada nama database:

```ts
const baseUrl = process.env.DATABASE_URL!;
const testUrl = baseUrl.replace(/\/([^/?]+)(\?|$)/, "/$1_test$2");   // acceptance: "/$1_acceptance_test$2"
process.env.DATABASE_URL = testUrl;
```

Lalu di `before()`:

1. Konek ke database dasar, `create database "<db>_test"` bila belum ada.
2. Jalankan migrasi Drizzle dari folder `./drizzle` ke database tes.
3. `seed()` dari `src/server/db/seed.ts` - **menghapus semua data** lalu mengisi data contoh (akun demo, tiket
   `C-2612/00xx` di berbagai tahap ruang lingkup CR, …; lihat [04-database.md](04-database.md)).
4. Muat modul aplikasi secara **dinamis** (`await import("@/server/...")`) - harus setelah `DATABASE_URL`
   diarahkan, karena `src/server/db/index.ts` membaca `process.env.DATABASE_URL` saat modul pertama kali dimuat.

`after()` memanggil `setTimeout(() => process.exit(0), 100).unref()` agar pool koneksi tidak menahan proses.

Nama database berbeda (`_test` vs `_acceptance_test`) supaya kedua file bisa berjalan paralel tanpa saling
mengganggu. Di dalam satu file, tes berjalan **berurutan dan berbagi data** - tes belakangan bisa terpengaruh
mutasi tes sebelumnya (mis. helper `openTicket()` di flows mencari tiket yang masih terbuka karena "tes lain bisa
menutup tiket contoh").

### 2.2 Urutan import & pengaman database tes

Import statis ESM dievaluasi **sebelum** kode file tes. Karena `tests/support/dal.ts` mengimpor
`@/server/access` → `@/server/db` (klien database dibuat saat modul pertama dimuat), `DATABASE_URL` tes harus
sudah disetel sebelum import itu. Karena itu:

- [`tests/support/acceptance-env.ts`](../tests/support/acceptance-env.ts) **wajib menjadi import pertama**
  `acceptance.test.ts`: menyimpan URL asli di `PMS_BASE_DATABASE_URL`, mengarahkan `DATABASE_URL` ke
  `<db>_acceptance_test`, dan mengosongkan `WAHA_URL`.
- Kedua suite memeriksa `select current_database()` sebelum `seed()` dan **menolak berjalan** bila namanya tidak
  berakhiran `_test` - `seed()` menghapus seluruh data, jadi kesalahan urutan import tidak akan pernah lagi
  mengenai database dev.

Terverifikasi: jumlah baris `audit_logs`, `max(tickets.id)`, dan `sessions` di database dev sama sebelum dan
sesudah `npm test`. (Sebelum perbaikan ini, tes acceptance sempat berjalan di database dev dan me-reset datanya.)

File tes baru yang mengimpor modul aplikasi secara statis harus mengikuti pola yang sama: modul env lebih dulu.

### 2.3 Stub untuk memanggil Route Handler langsung

Route Handler memakai modul yang hanya ada di runtime Next.js. [`tests/support/`](../tests/support/) menggantinya
lewat `registerHooks` (`node:module`):

| File | Mengganti | Perilaku |
| --- | --- | --- |
| [`register-stubs.ts`](../tests/support/register-stubs.ts) | – (pemasang hook) | **Wajib diimpor paling awal** di file tes. `server-only` → `node_modules/server-only/empty.js`; `next-intl/server` → `next-intl-server.ts`; `src/server/dal.ts` → `dal.ts` (hanya untuk import dari kode aplikasi, bukan dari `node_modules`/`tests/support`) |
| [`dal.ts`](../tests/support/dal.ts) | `@/server/dal` | `setTestViewer(v \| null)` menyimpan viewer di `globalThis.__pmsTestViewer`; `getViewer`, `requireViewer` (lempar `UnauthorizedError`), `requireViewerPage`, `requireAccess(feature, perm)` |
| [`next-intl-server.ts`](../tests/support/next-intl-server.ts) | `next-intl/server` | `getLocale()` = `language` viewer tes (default `id`); `getTranslations(ns \| { locale, namespace })` dari `loadMessages(locale)` |

Dengan stub ini, handler dipanggil seperti fungsi biasa:

```ts
const ctxParams = <T extends object>(p: T) => ({ params: Promise.resolve(p) });

setTestViewer(await viewer("sari"));
const res = await m.exportRoute.GET(new Request("http://test/api/export/ledger?format=xlsx"), ctxParams({ table: "ledger" }));
assert.equal(res.status, 200);
const rows = await readXlsx(res);
setTestViewer(null);
```

Galat dari `handle()` diterjemahkan sesuai `getLocale()` stub; untuk menguji teks Inggris, set viewer dengan
`{ ...v, language: "en" }`.

## 3. Menulis tes integrasi baru

**Utamakan menambah `describe`/`test` di suite yang ada** - setup (migrasi + seed) mahal. Pilih:
`flows.test.ts` bila cukup memanggil service; `acceptance.test.ts` bila butuh Route Handler, job worker, atau
WA outbox.

### 3.1 Helper yang tersedia

| Helper | Ada di | Fungsi |
| --- | --- | --- |
| `viewer(username)` | keduanya | `loadViewer()` untuk akun seed (`budi.s`, `andi.w`, `rina.o`, `dewi.l`, `reza`, `maya`, `sari`, `dimas`, `fajar`, `hendra`, `admin`) |
| `ticket(number)` | keduanya | Baris `tickets` terbaru dari DB |
| `lastOutboxId()`, `outboxAfter(id)` | acceptance | Pesan `wa_outbox` yang dibuat setelah titik tertentu |
| `cardOf(ticketId)` | acceptance | Kartu Kanban + `systemKey` kolom + `terminated` |
| `ageTimer(ticketId, kind, daysAgo, dueInMinutes)` | acceptance | **"Mesin waktu"**: menulis ulang `startedAt`/`dueAt` timer aktif (`response`, `classify`, `fix`, `scope_approval`, `uat`) |
| `recipients(event, link)` | acceptance | Username penerima notifikasi in-app suatu event |
| `newTicketInAnalysis(by, input, priority)` | acceptance | Tiket baru → respon L1 → eskalasi (status ANALYSIS) |
| `readXlsx(res)`, `xlsxFile(headers, rows)` | acceptance | Baca hasil export / buat file import |
| `ctxParams(p)` | acceptance | Argumen `{ params: Promise }` untuk Route Handler dinamis |

### 3.2 Pola

```ts
describe("Fitur X (PRD §a.b, §16)", () => {
  test("aturan yang diuji, ditulis sebagai kalimat", async () => {
    // 1. Aktor dari data seed
    const sari = await viewer("sari");
    const t = await ticket("C-2612/0014");

    // 2. Aksi lewat service (sama dengan yang dipanggil Server Action)
    await m.tickets.updateTeamFields(sari, t.id, { developerAnalysis: "…" });

    // 3. Assert keadaan DB / hasil query dari sudut pandang aktor lain
    const budi = await viewer("budi.s");
    const detail = await m.query.getTicketDetail(budi, "C-2612/0014");
    assert.equal(detail.team, null);

    // 4. Aturan yang ditolak → assert.rejects dengan potongan pesan galat Indonesia
    await assert.rejects(() => m.board.getBoard(budi), /akses/);
  });
});
```

### 3.3 Waktu & job worker

Job tidak menunggu jam sungguhan. Ada dua cara memajukan waktu:

1. **Tulis ulang timestamp** di database lalu jalankan job sekali:
   ```ts
   await ageTimer(t25.id, "uat", 14, 60);   // sudah berjalan 14 hari, jatuh tempo 60 menit lagi → reminder
   await m.jobs.slaTick();
   await ageTimer(t25.id, "uat", 14, -1);   // lewat batas
   await m.jobs.slaTick();
   assert.equal((await ticket("C-2612/0025")).status, "READY_RELEASE");
   ```
   Pola yang sama dipakai untuk batch import (`importBatches.createdAt` digeser 25 jam untuk menguji batas
   pembatalan 24 jam).
2. **Parameter waktu** - beberapa job menerima "sekarang": `slaTick(now = new Date())`,
   `cardDueReminders(today = new Date())` ([`src/server/jobs.ts`](../src/server/jobs.ts)).

WhatsApp diuji sampai antrean `wa_outbox`: acceptance menyetel `WAHA_URL = ""` (worker **dry-run**) dan
`rateSeconds: 0.01` di Pengaturan → WhatsApp, lalu `await m.jobs.processOutbox()` menandai pesan `sent`.
Pengiriman ke WAHA sungguhan tidak diuji otomatis. Webhook diuji dengan server HTTP lokal
(`node:http` `createServer`) dan verifikasi header `X-PMS-Signature`.

### 3.4 Membuat file tes baru (bila benar-benar perlu)

1. Pakai akhiran database **unik** (mis. `_reports_test`) agar tidak bentrok dengan suite lain yang berjalan paralel.
2. Setel `process.env.DATABASE_URL` **sebelum** modul aplikasi mana pun dimuat; muat modul aplikasi hanya dengan
   `await import()` di `before()` (lihat §2.2).
3. Bila memanggil Route Handler: buat modul env seperti `tests/support/acceptance-env.ts` dan jadikan import
   **pertama**, lalu `import "./support/register-stubs"`; setelah itu `./support/dal` boleh diimpor statis.
4. Salin blok `before()`/`after()` dari `flows.test.ts`, termasuk pengaman `current_database()` sebelum `seed()`.

## 4. Cakupan terhadap PRD §16

| Kelompok PRD §16 | Diuji di | `describe` |
| --- | --- | --- |
| Halaman Buat Tiket | flows | "Halaman Buat Tiket (PRD §8, §16)" - deteksi tanpa AI, chips bila tak terdeteksi, nomor `C-YYMM/NNNN`, Hasil yang Diharapkan wajib, batal selama *Diterima*, Bug sedang ditinjau bisa dibatalkan dengan alasan oleh pelapor/Approver (§11.5a), Bug Under Development/UAT tidak bisa dibatalkan, CR diarahkan ke Batalkan CR |
| Tiketing | acceptance, flows | "Tiketing → WA grup", "L2 tetapkan Bug → Kanban To Do", "SLA & tindakan otomatis" (pengingat ruang lingkup berkala tanpa tutup otomatis, UAT tidak dijawab), "Visibilitas customer" |
| Ruang lingkup CR | flows | "Ruang lingkup CR di tiket & kredit (PRD v1.7 §11.1–11.5, §16)" - lihat rincian di bawah |
| Aturan CR | flows | "Ruang lingkup CR di tiket & kredit" - Tutup CR (kredit dipotong penuh), Batalkan sebelum Under Development tanpa potongan, Ubah Permintaan |
| Release | flows, acceptance | "Release multi-tiket", "Publish Release" (+ PDF Release Doc via route) |
| Import Tiket | acceptance | "Import Tiket (PRD §7.8, §16)" |
| Kanban | flows, acceptance | "Kanban & UAT", "Kanban: assign kartu → WA japri developer" |
| Tabel Data | flows, acceptance | "Pencarian tabel" (min. 3 karakter, multi `;`, paste Excel), "Export customer & Laporan Bulanan", "Excel/PDF di semua tabel" |
| Pengaturan & Bahasa | acceptance, flows | "Pengaturan" (batas UAT & `scopeDraftDays` hanya untuk tahap baru; `scopeReminderDays` dipakai timer pengingat; mandays developer → Under Development tanpa persetujuan customer), "Tab API" (key sekali tampil, 401/403, webhook), "Bahasa notifikasi in-app" |
| Role & Hak Akses | flows | "Role & Hak Akses", "Visibilitas customer" (Board tertutup untuk customer) |
| Audit Log | acceptance | "Audit Log" (nilai sebelum → sesudah; hanya-baca diperiksa dengan memindai `src/` untuk `update/delete` `audit_logs`) |
| Kredit & SLA | flows, acceptance | "Ruang lingkup CR di tiket & kredit", "Publish Release", "Export customer…" (tanpa SLA/Status Respon) |
| Di luar §16 | flows, acceptance | "Mention di diskusi tiket", "Notifikasi dibaca", "Hapus tiket - soft delete" (PRD §12.6c; tiket yang sudah punya kartu / ruang lingkup CR / Release ditolak) |
| Sesi & Mobile, Navigasi & Akun, Sidebar/Responsif/Interaksi | **manual / E2E** (§5–§6) | Login 90 hari, App Links, bottom nav, sidebar Ctrl+B/drawer, lebar 800/1024/1280, `?view=desktop`, dialog alasan ≥ 10, toast 4 detik, Ctrl K |

### 4.1 Tes ruang lingkup CR (PRD v1.7)

`describe("Ruang lingkup CR di tiket & kredit …")` di `flows.test.ts` berjalan berurutan di atas data seed (tes belakangan memakai hasil tes sebelumnya):

| Tes | Yang dibuktikan |
| --- | --- |
| draft tidak terlihat customer; Ajukan → kartu Ruang Lingkup | C-2612/0033 (`SCOPE_DRAFTING`): versi `draft` hanya tampil ke tim; `inScope` kosong ditolak; `submitScope` → `SCOPE_WAITING_APPROVAL`, pesan `kind: "scope"` ber-`scopeId` di Diskusi, `actions.approveScope` untuk Approver |
| hanya PIC tiket / Approver DSSP yang menyetujui | C-2612/0018: PIC lain & tim ditolak; PIC pelapor menyetujui → `SCOPE_APPROVED`; Tersedia & alokasi tidak berubah, belum ada kartu; baris `scope_decisions` (`approve`, versi 1, nama); customer tidak bisa `setMandays` |
| Batalkan Persetujuan / Minta Revisi; sengketa L4 | Alasan < 10 ditolak; `cancel_approval` → `SCOPE_WAITING_APPROVAL`; `request_revision` → `SCOPE_DRAFTING`; `team.actions.escalateDispute` muncul; `escalateScopeDispute` → `DISPUTE`; L2 tidak bisa memutuskan, L4 `approve` → `SCOPE_APPROVED` |
| edit tim atas ruang lingkup yang sudah disetujui | Catatan perubahan < 10 ditolak; `editScope` → `reapprove: true`, `SCOPE_WAITING_APPROVAL`, versi `superseded` + `submitted` dengan `editNote` |
| mandays dari developer, saldo cukup | C-2612/0022: tanggal selesai < mulai ditolak; `setMandays` → `started`, Tersedia tetap, alokasi +3, `IN_DEVELOPMENT`, 1 kartu; `scope.locked`, tombol customer hilang; `decideScope` & `setMandays` ditolak "terkunci"; edit tim tetap boleh tanpa persetujuan ulang (`reapprove: false`) |
| saldo kurang → Menunggu Kredit | C-2612/0026: mandays > `free` → `waiting_credit`; `topUp` + `processWaitingCredit` → `IN_DEVELOPMENT` |
| Tutup CR tahap developer | `closePreview` (mandays 3, dipotong 3, dikembalikan 0); `closeCR` memotong Tersedia 3 md, `TERMINATED`, kartu `terminated` |
| Batalkan sebelum Under Development | C-2612/0035: `closeCR` ditolak, `cancelCR` tanpa potongan → `CANCELLED` |
| Ubah Permintaan | C-2612/0014: CR baru `ANALYSIS` + `replacesTicketId`; CR lama `TERMINATED` "Diganti dengan …" |

Di `acceptance.test.ts`: "SLA & tindakan otomatis" memajukan timer `scope_approval` 21 hari lewat jatuh tempo, menjalankan `slaTick()` dua kali, lalu memastikan `scope_reminder` terkirim tepat sekali ke PIC + kedua Approver + L2 (berisi link tiket) dan tiket **tidak** ditutup; "Pengaturan" memastikan `scopeDraftDays`/`scopeReminderDays` baru dipakai untuk timer yang dimulai setelahnya dan alur ajukan → setujui → `setMandays(1.5)` berakhir `IN_DEVELOPMENT`; "Audit Log" memeriksa jejak ruang lingkup CR; "Hapus tiket" menolak tiket yang sudah punya ruang lingkup.

## 5. Type-check

```powershell
npx tsc --noEmit                      # sama dengan: npm run typecheck
npx tsc --noEmit --noUnusedLocals     # tambahan: import/variabel tak terpakai (tidak diaktifkan di tsconfig)
```

[`tsconfig.json`](../tsconfig.json) memakai `strict: true`, `moduleResolution: "bundler"`, alias `@/*` → `src/*`,
dan menyertakan `next-env.d.ts` serta `.next/types/**/*.ts` / `.next/dev/types/**/*.ts` (tipe rute yang dibuat
Next.js). Keduanya **tidak di-commit** (`.gitignore`) dan baru ada setelah `next dev`/`next build` - atau
`npx next typegen` (Next 16, membuat definisi tipe rute tanpa build penuh; lihat
`node_modules/next/dist/docs/app/api-reference/cli/next.md`). Di checkout bersih jalankan
`npx next typegen && npx tsc --noEmit`.

`--noUnusedLocals` berguna setelah refactor besar untuk menemukan sisa kode mockup; belum menjadi bagian dari
`typecheck`.

## 6. Verifikasi UI (E2E) - praktik yang dianjurkan

Repo belum punya tes UI otomatis. Selama pengembangan, layar diverifikasi dengan skrip
**`playwright-core` + Microsoft Edge headless** terhadap server yang sedang berjalan:

| Target | Perintah | Catatan |
| --- | --- | --- |
| Build produksi | `npm run build` lalu `npm run start` (port 3000) | `DEVICE_FRAME` mati (tampilan produksi); `/layar` & `p-0x` 404 |
| Dev server di Docker | `docker compose --profile dev up -d` (port `DEV_PORT`, default 3005) | Hot reload; `NEXT_PUBLIC_DEVICE_FRAME` default `false` di container |

`playwright-core` **bukan** dependensi proyek. Pasang tanpa mengubah `package.json`
(`npm i --no-save playwright-core`) atau di folder terpisah. Dengan `channel: "msedge"` tidak perlu mengunduh
browser - Edge yang terpasang di Windows dipakai (`"chrome"` untuk Google Chrome).

### 6.1 Route sweep

Membuka setiap layar dan memeriksa tiga hal:

1. **Galat konsol** - event `console` bertipe `error` dan `pageerror`.
2. **Luapan horizontal** - halaman tidak boleh lebih lebar dari jendela (PRD §12.7: tidak terpotong di 800, 1024,
   1280px; tabel lebar menggulir di dalam kartu).
3. **Teks belum diterjemahkan** - di bahasa Inggris: kunci mentah `namespace.key` (hasil `getMessageFallback`
   bila kunci tidak ada di kedua bahasa) dan kata Indonesia di elemen *chrome* UI (judul, tombol, header kolom).
   Data contoh dari seed memang berbahasa Indonesia, jadi jangan periksa isi sel/teks bebas.

Contoh minimal (`e2e/sweep.mts` - folder ini belum ada; ekstensi `.mts` agar *top-level await* jalan karena
`package.json` tidak memakai `"type": "module"`; jalankan dengan `npx tsx e2e/sweep.mts`):

```ts
import { chromium, type Browser, type Page } from "playwright-core";
import { SCREENS, type ScreenInfo } from "../src/lib/screens";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const LANG = (process.env.SWEEP_LANG ?? "id") as "id" | "en";
const RAW_KEY = /\b(?:[A-Z]{1,3}\d{2}[a-z]?|common|nav|topbar|table|dialog|time|enums|tickets|customer|team|admin|sa|docs|board)\.[a-zA-Z][\w.]*\b/;
const ID_WORDS = /\b(Simpan|Batal|Cari|Tampilkan|Menampilkan|Kembali|Keluar|Diperbarui|Hapus|Tutup)\b/;

async function session(browser: Browser, username: string, mobile: boolean) {
  const ctx = await browser.newContext(
    mobile
      ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android 14) Mobile" }
      : { viewport: { width: 1280, height: 900 } },
  );
  const page = await ctx.newPage();
  await page.goto(`${BASE}/login`);
  await page.fill('input[name="username"]', username);
  await page.fill('input[name="password"]', "citius123");
  await Promise.all([page.waitForURL((u) => !u.pathname.startsWith("/login")), page.click('button[type="submit"]')]);
  // Bahasa akun ikut berubah (disimpan di users.language) - kembalikan ke ID setelah sweep EN.
  if (LANG === "en") {
    const en = page.locator('button[lang="en"]').first();
    if (await en.count()) await en.click();
    await page.waitForLoadState("networkidle");
  }
  return page;
}

async function check(page: Page, s: ScreenInfo) {
  const errors: string[] = [];
  const onConsole = (m: { type(): string; text(): string }) => m.type() === "error" && errors.push(m.text());
  const onError = (e: Error) => errors.push(e.message);
  page.on("console", onConsole);
  page.on("pageerror", onError);
  await page.goto(`${BASE}${s.href}`, { waitUntil: "networkidle" });
  const overflow = await page.evaluate(() => {
    const roots = [document.documentElement, ...document.querySelectorAll<HTMLElement>("[data-scroll-root]")];
    return roots.some((el) => el.scrollWidth > el.clientWidth + 1);
  });
  const chrome = await page.locator("h1, h2, header, nav, button, label, [role=columnheader]").allInnerTexts();
  const text = chrome.join("\n");
  const untranslated = RAW_KEY.test(text) || (LANG === "en" && ID_WORDS.test(text));
  page.off("console", onConsole);
  page.off("pageerror", onError);
  return { code: s.code, url: new URL(page.url()).pathname, errors, overflow, untranslated };
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
const plan: [string, boolean, ScreenInfo["group"][]][] = [
  ["budi.s", false, ["cd"]],
  ["budi.s", true, ["cm"]],
  ["admin", false, ["td"]],
  ["admin", true, ["tm", "sa"]],
];
let failed = 0;
for (const [user, mobile, groups] of plan) {
  const page = await session(browser, user, mobile);
  for (const s of SCREENS.filter((x) => groups.includes(x.group) && x.code !== "C-D00" && x.code !== "C-M01")) {
    const r = await check(page, s);
    if (r.errors.length || r.overflow || r.untranslated) {
      failed++;
      console.log("✗", r);
    }
  }
  await page.context().close();
}
await browser.close();
console.log(failed ? `${failed} layar bermasalah` : "Semua layar bersih");
process.exit(failed ? 1 : 0);
```

Catatan:

- `requireScreen` mengalihkan layar yang tidak cocok dengan peran ke beranda - karena itu sweep dipisah per akun
  (customer `budi.s`, tim & Super Admin `admin`). Layar detail tanpa `?no=` dialihkan ke daftarnya; `url` di
  hasil menunjukkan halaman akhir.
- `isMobileRequest()` membaca user-agent, jadi konteks mobile perlu UA ponsel; `DeviceSwitch` mengalihkan layar
  desktop di viewport < 768px - pakai `?view=desktop` bila sengaja menguji desktop sempit.
- Ulangi konteks desktop dengan lebar 1024 dan 800 untuk aturan PRD §12.7.
- Sweep bahasa Inggris mengubah bahasa akun demo; setelahnya klik `button[lang="id"]` atau `npm run db:seed`.

### 6.2 Pixel-diff untuk refactor visual

Untuk refactor yang **tidak boleh** mengubah tampilan (memindah markup ke primitif `ui/*`, mengganti hex dengan
token), ambil tangkapan layar sebelum dan sesudah lalu bandingkan:

```ts
// npm i --no-save pngjs pixelmatch
import { readFileSync, writeFileSync } from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

// Tangkapan: await page.screenshot({ path: `shots/${phase}/${s.code}.png`, fullPage: true, animations: "disabled" });
const a = PNG.sync.read(readFileSync("shots/before/C-D03.png"));
const b = PNG.sync.read(readFileSync("shots/after/C-D03.png"));
const diff = new PNG({ width: a.width, height: a.height });
const changed = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
writeFileSync("shots/diff-C-D03.png", PNG.sync.write(diff));
console.log(`C-D03: ${changed} piksel berbeda`);
```

Agar hasil stabil: seed ulang database sebelum kedua tangkapan, ukuran viewport sama, `animations: "disabled"`,
dan tunggu `networkidle`. Waktu relatif ("2 jam lalu") dan stempel "Diperbarui HH:MM" akan selalu berbeda - tutup
dengan opsi `mask` di `page.screenshot` atau abaikan area tersebut. Ukuran gambar harus sama (`fullPage` bisa
berbeda tinggi bila konten berubah).

### 6.3 Checklist manual (bagian PRD §16 yang tidak diotomasi)

- Sidebar ≥ 1024px: tombol & **Ctrl+B** menciutkan, pilihan bertahan setelah refresh; < 1024px: drawer dari ☰,
  tutup lewat ✕/latar/Esc/pindah halaman.
- HP < 768px membuka layar desktop → pindah ke padanan mobile; `?view=desktop` tetap desktop.
- Dialog Tutup CR / Batalkan / Hapus / Tidak Setuju / UAT Belum Sesuai: tombol nonaktif sampai alasan ≥ 10
  karakter; Esc & klik latar menutup. Publish Rilis butuh centang deploy.
- Toast hilang dalam 4 detik; **Ctrl K** memfokuskan pencarian global.
- *Reduce motion* di OS mematikan animasi.
- Link WA di Android dengan/tanpa APK ([12-android.md](12-android.md)).

## 7. Saran CI

Belum ada pipeline di repo. Rancangan minimal (GitHub Actions) yang cocok dengan skrip yang ada:

```yaml
name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:17-alpine
        env: { POSTGRES_USER: pms, POSTGRES_PASSWORD: pms, POSTGRES_DB: pms }
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U pms -d pms" --health-interval 5s --health-timeout 3s --health-retries 20
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: cp .env.example .env    # npm test memakai --env-file=.env; DATABASE_URL cocok dengan service di atas
      - run: npx next typegen && npx tsc --noEmit
      - run: npx tsx --test tests/i18n.test.ts
      - run: npm test
      - run: npm run build
```

Catatan: di CI database dibuat baru setiap run. Tambahkan job E2E (§6) setelah ada folder `e2e/` dan akun/seed khusus tes.
