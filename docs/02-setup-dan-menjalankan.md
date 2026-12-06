# 02 · Setup & Menjalankan

Cara menyiapkan mesin developer, mengisi `.env`, mengisi database, dan menjalankan web app + worker - di host
maupun di Docker. Untuk deploy produksi lihat [13-deploy-operasional.md](13-deploy-operasional.md); untuk APK lihat
[12-android.md](12-android.md).

## Daftar isi

1. [Prasyarat](#1-prasyarat)
2. [Variabel lingkungan](#2-variabel-lingkungan)
3. [Jalankan pertama kali](#3-jalankan-pertama-kali)
4. [Akun demo](#4-akun-demo)
5. [Mode menjalankan: host vs Docker `dev`](#5-mode-menjalankan-host-vs-docker-dev)
6. [Worker](#6-worker)
7. [Skrip npm](#7-skrip-npm)
8. [Masalah umum](#8-masalah-umum)

---

## 1. Prasyarat

| Kebutuhan | Versi | Catatan |
|---|---|---|
| Node.js | **≥ 20.9** (`engines` Next 16.5); diuji di Node 24 | Image Docker memakai `node:24-alpine`. Skrip memakai `tsx --env-file`, butuh Node modern |
| npm | bawaan Node | `package-lock.json` ada - pakai `npm ci`/`npm install` |
| Docker Desktop / Docker Engine + Compose v2 | - | PostgreSQL 17, opsional WAHA & dev server |
| Git | - | Repo memakai LF (lihat [14-konvensi-dan-kontribusi.md](14-konvensi-dan-kontribusi.md#line-ending-crlf--lf)) |
| VS Code (disarankan) | - | Rekomendasi ekstensi di `.vscode/extensions.json`: Tailwind CSS IntelliSense, ESLint, Prettier |
| Android Studio + JDK 17–21 | hanya untuk APK | Lihat [12-android.md](12-android.md) |

> Jalankan proyek dari **disk lokal**, bukan folder yang disinkron Google Drive. File `desktop.ini` buatan Google Drive
> masuk ke `.git/refs` dan memunculkan `warning: ignoring broken ref refs/.../desktop.ini`, serta watcher file bisa
> terlambat.

## 2. Variabel lingkungan

Salin `.env.example` → `.env` (file `.env` di-ignore git & Docker build). Next.js membaca `.env` otomatis; skrip `tsx`
(`db:*`, `worker`, `test`) membacanya lewat `--env-file=.env`; Docker Compose memakai `.env` untuk `env_file` **dan**
interpolasi `${VAR}` di `docker-compose.yml`.

```powershell
copy .env.example .env
```

> Simpan `.env` sebagai **UTF-8 tanpa BOM**. Windows PowerShell 5.1 (`Set-Content`/`Out-File -Encoding utf8`) menulis
> BOM; bila baris pertama berupa `KEY=...`, nama variabelnya ikut membawa karakter BOM dan tidak terbaca.

### 2.1 Variabel aplikasi (dibaca kode)

| Variabel | Wajib | Default di kode | Dipakai di | Fungsi |
|---|---|---|---|---|
| `DATABASE_URL` | **Ya** | - (error `DATABASE_URL belum diisi`) | [db/index.ts](../src/server/db/index.ts), [db/migrate.ts](../src/server/db/migrate.ts), [worker](../src/worker/index.ts), [drizzle.config.ts](../drizzle.config.ts), tes | Koneksi PostgreSQL. Contoh: `postgres://pms:pms@localhost:5432/pms` |
| `BETTER_AUTH_SECRET` | **Ya** | - | [auth.ts](../src/server/auth.ts), [integrations.ts](../src/server/services/integrations.ts) | Secret Better Auth (≥ 32 karakter acak, `openssl rand -base64 32`). **Juga** kunci enkripsi signing secret webhook (AES-256-GCM) |
| `BETTER_AUTH_URL` | Ya | - | `auth.ts` (`baseURL`) | URL dasar aplikasi untuk Better Auth. Contoh `http://localhost:3000` |
| `APP_URL` | Disarankan | `http://localhost:3000` | [notify.ts](../src/server/notify.ts) `appUrl()` | URL publik untuk link di pesan WA & notifikasi (PRD §10.5) |
| `WAHA_URL` | Tidak | kosong = **dry-run** | [jobs.ts](../src/server/jobs.ts), `integrations.ts` | Base URL WAHA. Kosong → worker hanya mencatat pesan |
| `WAHA_API_KEY` | Bila WAHA dipakai | `""` | `jobs.ts`, `integrations.ts` | Header `x-api-key` ke WAHA; juga dipakai compose sebagai API key container `waha` |
| `WAHA_SESSION` | Tidak | `default` | `jobs.ts`, `integrations.ts` | Nama sesi WAHA |
| `STORAGE_DIR` | Tidak | `./storage` | [files.ts](../src/server/services/files.ts) | Folder lampiran |
| `ANDROID_APP_ID` | Tidak | `id.citius.pms` | [assetlinks route](<../src/app/.well-known/assetlinks.json/route.ts>), [capacitor.config.ts](../capacitor.config.ts) | Package name untuk `assetlinks.json` & config Capacitor |
| `ANDROID_CERT_SHA256` | Untuk App Links | kosong → `assetlinks.json` = `[]` | assetlinks route | Sidik jari SHA-256 sertifikat penandatangan APK (pisahkan koma bila > 1) |
| `NEXT_PUBLIC_DEVICE_FRAME` | Tidak | `true` di dev, `false` di produksi | [device-frame.ts](../src/lib/device-frame.ts) | Bingkai ponsel mockup untuk layar mobile. Di-inline saat **build** |
| `NEXT_DEV_POLL_MS` | Tidak | kosong = mati | [next.config.ts](../next.config.ts) | `watchOptions.pollIntervalMs` - hanya untuk dev server di Docker Desktop (Windows/macOS) |
| `NODE_ENV` | otomatis | diset Next / `Dockerfile` (`production`) | banyak | `production`: cookie `secure`, `/layar` & `(patterns)` 404, katalog i18n di-cache, bingkai mockup mati |

### 2.2 Variabel Docker Compose (interpolasi `docker-compose.yml`)

| Variabel | Default | Fungsi |
|---|---|---|
| `POSTGRES_PASSWORD` | `pms` | Password user `pms` di container `postgres`; `DATABASE_URL` di container `dev`/`migrate`/`app`/`worker` dibentuk dari nilai ini. Hanya berlaku saat volume `pgdata` **pertama kali** dibuat |
| `APP_PORT` | `3000` | Port host untuk layanan `app` (profil `prod`) |
| `PUBLIC_URL` | `http://localhost:3000` | Di profil `prod`, **menimpa** `BETTER_AUTH_URL` dan `APP_URL` untuk `app` & `worker` |
| `DEV_PORT` | `3005` | Port host layanan `dev`; `BETTER_AUTH_URL`/`APP_URL` di container dev = `http://localhost:${DEV_PORT}` |
| `DEV_DEVICE_FRAME` | `false` | Diteruskan sebagai `NEXT_PUBLIC_DEVICE_FRAME` di container `dev` |
| `NEXT_DEV_POLL_MS` | kosong | Diteruskan ke container `dev` (lihat 2.1) |

Nilai yang dipaksa compose (menimpa `.env`): `DATABASE_URL` (host `postgres`), `STORAGE_DIR` (`/data/storage` di prod,
`/app/storage` di dev), `TZ=Asia/Jakarta`, `NEXT_TELEMETRY_DISABLED=1`, dan `NODE_OPTIONS=--max-old-space-size=4096`
(container `dev`).

### 2.3 Variabel build Android (shell, bukan `.env`)

| Variabel | Default | Dipakai di | Fungsi |
|---|---|---|---|
| `CAP_SERVER_URL` | `https://pms.citius.id` | `capacitor.config.ts`, `scripts/cap-sync.mjs`, `scripts/apk-build.mjs` | URL web app yang dimuat APK |
| `CAP_SKIP_SYNC` | kosong | `scripts/cap-sync.mjs` | Diisi apa saja → hanya menulis `capacitor/www`, tanpa `npx cap sync android` |
| `PMS_VERSION` / `PMS_BUILD` | `1.0.0` / `1` | `scripts/apk-build.mjs` → Gradle | `versionName` / `versionCode` APK |
| `JAVA_HOME` | dicari otomatis | `scripts/apk-build.mjs` | JDK 17–21 untuk Gradle |

> `.env.example` belum memuat `NEXT_PUBLIC_DEVICE_FRAME`, `NEXT_DEV_POLL_MS`, `DEV_PORT`, `DEV_DEVICE_FRAME` - tambahkan
> manual ke `.env` bila perlu.

## 3. Jalankan pertama kali

```powershell
copy .env.example .env          # isi BETTER_AUTH_SECRET (acak ≥ 32 karakter)
npm install
docker compose up -d postgres   # PostgreSQL 17 di localhost:5432 (user/db: pms, password: POSTGRES_PASSWORD atau "pms")
npm run db:reset                # = db:migrate + db:seed
npm run dev                     # http://localhost:3000
npm run worker                  # terminal kedua
```

Yang terjadi:

1. `docker compose up -d postgres` - hanya layanan tanpa profil yang naik (postgres). Data di volume `pgdata`.
   Healthcheck `pg_isready -U pms -d pms`.
2. `npm run db:migrate` - [migrate.ts](../src/server/db/migrate.ts) menerapkan SQL di `drizzle/` (tabel riwayat
   `__drizzle_migrations`).
3. `npm run db:seed` - [seed.ts](../src/server/db/seed.ts) **TRUNCATE semua tabel schema `public`** (kecuali
   `__drizzle_migrations`) lalu mengisi: organisasi DSSP (customer) & Citius (vendor), role bawaan, 11 modul + kata kunci,
   hari libur, template WA (ID/EN), board + 5 kolom, 11 user, kredit periode berjalan, tiket/MoU/release contoh yang dibuat
   **lewat service sungguhan** sebagai persona masing-masing. Outbox WA hasil seed dihapus agar tidak terkirim.
4. Buka `http://localhost:3000` → diarahkan ke `/login`. Galeri semua layar: `http://localhost:3000/layar` (dev saja).

Struktur & isi tabel: [04-database.md](04-database.md).

## 4. Akun demo

Semua password: **`citius123`** (konstanta `PASSWORD` di `seed.ts`).

| Username | Nama | Organisasi | Role | Level |
|---|---|---|---|---|
| `admin` | Super Admin Citius | Citius (vendor) | Super Admin (terkunci, semua izin) | - |
| `reza`, `maya` | Reza Pratama, Maya Anggraini | Citius | L1 – Operation | L1 |
| `sari` | Sari Wulandari | Citius | L2 – Project Supervisor | L2 |
| `dimas`, `fajar` | Dimas Saputra, Fajar Nugroho | Citius | L3 – Developer | L3 |
| `hendra` | Hendra Gunawan | Citius | L4 – Management | L4 |
| `budi.s`, `andi.w` | Budi Santoso, Andi Wijaya | PT DSSP Power Sumsel (customer) | Approver DSSP | - |
| `rina.o`, `dewi.l` | Rina Oktavia, Dewi Lestari | PT DSSP Power Sumsel | PIC DSSP | - |

Semua nomor WA demo ditandai terverifikasi. Untuk menguji tampilan mobile di browser desktop, kecilkan jendela < 768px
(layar desktop otomatis pindah ke padanan mobile) atau buka rute `/c-m…`/`/t-m…` langsung.

## 5. Mode menjalankan: host vs Docker `dev`

| | Host (`npm run dev`) | Docker profil `dev` |
|---|---|---|
| Perintah | `npm run dev` | `docker compose --profile dev up -d` |
| URL | `http://localhost:3000` | `http://localhost:${DEV_PORT:-3005}` |
| Node / `node_modules` | milik host | `node:24-alpine`, volume `dev_node_modules` (biner Linux) |
| `.next` | folder proyek (`.next/dev` untuk dev) | volume `dev_next` |
| DB | `DATABASE_URL` dari `.env` (localhost) | dipaksa `postgres://pms:…@postgres:5432/pms` |
| Hot reload | native | lewat bind mount `.:/app`; di Docker Desktop Windows/macOS sering perlu **polling** |
| Worker | jalankan `npm run worker` sendiri | **tidak** ada worker di profil `dev` - jalankan `npm run worker` di host bila perlu |

Layanan `dev` menjalankan `npm install --no-audit --no-fund && npx next dev -H 0.0.0.0 -p 3005` setiap start, jadi
start pertama lambat.

**Polling.** Event perubahan file dari Windows tidak selalu sampai ke container. Isi di `.env`:

```dotenv
NEXT_DEV_POLL_MS=1000
```

`next.config.ts` hanya memasang `watchOptions.pollIntervalMs` bila variabel ini terisi, jadi tidak berpengaruh ke dev
di host maupun build produksi.

```powershell
docker compose --profile dev up -d
docker compose --profile dev logs -f dev
docker compose --profile dev down        # volume dev_node_modules & dev_next tetap ada
```

Migrasi & seed tetap dijalankan dari host (`npm run db:reset`) karena port 5432 dipublikasikan ke host.

## 6. Worker

```powershell
npm run worker
# ✓ Worker jalan (WA: dry-run)
```

- Tanpa worker: aplikasi tetap berfungsi, tetapi pesan WA & webhook hanya menumpuk di `wa_outbox`/`webhook_deliveries`,
  dan SLA reminder / auto-close / ringkasan harian / rollover kredit tidak berjalan.
- Dry-run (`WAHA_URL` kosong): pesan dicatat sebagai `[WA dry-run] <chatId> <baris pertama>` lalu ditandai `sent`.
- Kirim WA sungguhan saat dev:
  ```powershell
  docker compose --profile wa up -d        # WAHA di http://localhost:3100
  ```
  lalu isi `WAHA_URL=http://localhost:3100`, `WAHA_API_KEY` (sama dengan yang dipakai container), scan QR sesi WAHA,
  dan isi ID grup WA Support di **Pengaturan → WhatsApp**. Restart worker setelah mengubah `.env`.
- Hentikan dengan Ctrl+C (SIGINT → `boss.stop()`).

Detail job & event: [07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md).

## 7. Skrip npm

| Skrip | Perintah sebenarnya | Fungsi |
|---|---|---|
| `dev` | `next dev` | Dev server + hot reload (Turbopack), output ke `.next/dev` |
| `build` | `next build` | Build produksi |
| `start` | `next start` | Jalankan hasil build (port 3000) |
| `typecheck` | `tsc --noEmit` | Cek TypeScript seluruh proyek |
| `db:generate` | `drizzle-kit generate` | Buat file migrasi SQL baru di `drizzle/` dari perubahan `src/server/db/schema/*` |
| `db:migrate` | `tsx --env-file=.env src/server/db/migrate.ts` | Terapkan migrasi |
| `db:seed` | `tsx --env-file=.env src/server/db/seed.ts` | **Hapus semua data** lalu isi data contoh |
| `db:reset` | `npm run db:migrate && npm run db:seed` | Migrasi + seed |
| `worker` | `tsx --env-file=.env src/worker/index.ts` | Worker pg-boss + outbox |
| `test` | `tsx --env-file=.env --test tests/*.test.ts` | Tes integrasi & penerimaan (DB terpisah `<db>_test` & `<db>_acceptance_test`, dibuat otomatis) + paritas i18n - lihat [11-testing.md](11-testing.md) |
| `cap:sync` | `node scripts/cap-sync.mjs` | Tulis `capacitor/www` + `npx cap sync android` |
| `apk:build` | `node scripts/apk-build.mjs release` | Sync + Gradle `assembleRelease` + salin ke `public/download/pms.apk` |
| `apk:debug` | `node scripts/apk-build.mjs debug` | Sama, varian debug |

Tes tunggal: `npx tsx --env-file=.env --test tests/flows.test.ts`; paritas katalog saja: `npx tsx --test tests/i18n.test.ts`.
Tidak ada skrip lint - ESLint/Prettier hanya direkomendasikan sebagai ekstensi VS Code, belum ada konfigurasinya di repo.

## 8. Masalah umum

| Gejala | Penyebab | Solusi |
|---|---|---|
| `EADDRINUSE :3000` / `Port 3000 is in use` | Proses lain (sering `next start` lama) memakai port | Cari & hentikan: `Get-NetTCPConnection -LocalPort 3000 \| Select OwningProcess` lalu `Stop-Process -Id <pid>`; atau `netstat -ano \| findstr :3000` + `taskkill /PID <pid> /F`. Untuk profil `prod`, pindahkan `APP_PORT` (mis. `3080`) dan `PUBLIC_URL` |
| Perubahan kode tidak terlihat di `localhost:3000` | Yang menjawab adalah `next start` lama (build produksi lama), bukan `next dev` | Hentikan proses lama (baris di atas). `next dev` menulis ke `.next/dev`, terpisah dari build `.next` |
| Kelas Tailwind baru tidak muncul setelah file diubah dari luar editor | Cache dev | Hentikan `npm run dev`, hapus `.next`, jalankan lagi |
| Dev server Docker tidak hot reload | Event file Windows tidak sampai ke container | `NEXT_DEV_POLL_MS=1000` di `.env`, lalu `docker compose --profile dev up -d --force-recreate dev` |
| `JavaScript heap out of memory` saat `next build`/`dev` | Batas heap Node default | Host: `$env:NODE_OPTIONS="--max-old-space-size=4096"; npm run build`. Container `dev` sudah memakai nilai ini |
| `DATABASE_URL belum diisi` | `.env` tidak ada / tidak terbaca (BOM, salah folder) | Pastikan `.env` di root proyek, UTF-8 tanpa BOM |
| `ECONNREFUSED 127.0.0.1:5432` | Postgres belum jalan / belum sehat | `docker compose up -d postgres`, cek `docker compose ps` (status `healthy`) |
| Login gagal / auth error setelah ganti port | `BETTER_AUTH_URL` tidak sama dengan URL yang dibuka | Samakan `BETTER_AUTH_URL` & `APP_URL` dengan URL di browser (di profil `prod`: atur `PUBLIC_URL`) |
| `password authentication failed for user "pms"` setelah mengubah `POSTGRES_PASSWORD` | Password hanya dipakai saat volume `pgdata` dibuat | Ubah password di dalam DB (`ALTER USER pms PASSWORD '…'`) atau, **di dev saja**, hapus volume (`docker compose down -v` - semua data hilang) |
| `warning: in the working copy of '…', LF will be replaced by CRLF` | `core.autocrlf=true` di Windows, repo memakai LF | Lihat [konvensi CRLF/LF](14-konvensi-dan-kontribusi.md#line-ending-crlf--lf) |
| `warning: ignoring broken ref refs/.../desktop.ini` | Proyek berada di folder Google Drive | Pindahkan ke disk lokal, hapus `desktop.ini` di `.git/` |
| Sync/build Gradle gagal di Android Studio terbaru | Gradle JDK = JDK 25 bawaan Android Studio; Gradle 8.14 belum mendukungnya |  Set Gradle JDK ke 17–21 - lihat [12-android.md](12-android.md#5-build-di-android-studio) |
| `npm test` gagal membuat database | User DB tidak punya hak `CREATE DATABASE` | Di Docker dev user `pms` adalah superuser; di server lain beri `CREATEDB` atau buat `<db>_test`/`<db>_acceptance_test` manual |
