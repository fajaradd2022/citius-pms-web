# 13 · Deploy & Operasional

Cara men-deploy Citius PMS di server Citius dengan Docker Compose (PRD §13.1), lalu merawatnya: HTTPS, backup,
upgrade, log, WAHA, rotasi secret, health check, publikasi APK, dan runbook.

## Daftar isi

1. [Image & layanan](#1-image--layanan)
2. [Profil Compose](#2-profil-compose)
3. [Env produksi](#3-env-produksi)
4. [Deploy pertama](#4-deploy-pertama)
5. [Reverse proxy & HTTPS](#5-reverse-proxy--https)
6. [Backup & restore](#6-backup--restore)
7. [Upgrade & migrasi](#7-upgrade--migrasi)
8. [WAHA (WhatsApp)](#8-waha-whatsapp)
9. [Publikasi APK](#9-publikasi-apk)
10. [Log & health check](#10-log--health-check)
11. [Rotasi secret](#11-rotasi-secret)
12. [Runbook](#12-runbook)

---

## 1. Image & layanan

[Dockerfile](../Dockerfile) membangun **satu image** (`citius-pms-web:latest`) yang dipakai `migrate`, `app`, dan `worker`:

| Stage | Isi |
|---|---|
| `deps` | `node:24-alpine`, `npm ci` (termasuk devDependencies - `tsx` dibutuhkan worker & migrasi) |
| `build` | `npm run build` dengan `DATABASE_URL`/`BETTER_AUTH_SECRET`/`BETTER_AUTH_URL` **dummy** (modul DB/auth membaca env saat diimpor; tidak ada koneksi). `NEXT_TELEMETRY_DISABLED=1` |
| `runtime` | `NODE_ENV=production`, `TZ=Asia/Jakarta` (+ `tzdata`), seluruh `/app` disalin, `EXPOSE 3000`, `CMD npx next start -p 3000` |

[.dockerignore](../.dockerignore) mengecualikan `node_modules`, `.next`, `.git`, `storage`, `.env`, `tests`,
`tools/pen-export/html`, `*.md` (kecuali `README.md`), `android`, `capacitor`, `scripts`. Artinya:

- `.env` **tidak** masuk image - env datang dari `env_file` saat container jalan.
- `public/` **masuk** image, termasuk `public/download/pms.apk` → APK harus sudah ada sebelum `--build` (bagian 9).
- `NEXT_PUBLIC_DEVICE_FRAME` di-inline saat build; image tidak mengisinya sehingga default produksi = **tanpa** bingkai mockup.

## 2. Profil Compose

[docker-compose.yml](../docker-compose.yml):

| Layanan | Profil | Image | Port host | Volume | Perintah |
|---|---|---|---|---|---|
| `postgres` | (selalu) | `postgres:17-alpine` | `5432:5432` | `pgdata:/var/lib/postgresql/data` | healthcheck `pg_isready -U pms -d pms` |
| `dev` | `dev` | `node:24-alpine` | `${DEV_PORT:-3005}:3005` | `.:/app`, `dev_node_modules`, `dev_next` | `npm install && npx next dev -H 0.0.0.0 -p 3005` |
| `migrate` | `prod` | `citius-pms-web:latest` | - | - | `npx tsx src/server/db/migrate.ts` (sekali jalan) |
| `app` | `prod` | `citius-pms-web:latest` | `${APP_PORT:-3000}:3000` | `storage:/data/storage` | `next start` - menunggu `migrate` selesai sukses |
| `worker` | `prod` | `citius-pms-web:latest` | - | `storage:/data/storage` | `npx tsx src/worker/index.ts` - menunggu `migrate` |
| `waha` | `wa` | `devlikeapro/waha:latest` | `3100:3000` | `waha:/app/.sessions` | env `WHATSAPP_API_KEY=${WAHA_API_KEY:-change-me}`, `WHATSAPP_DEFAULT_ENGINE=WEBJS` |

`app`, `worker`, `waha`, `postgres` memakai `restart: unless-stopped`.

```powershell
docker compose up -d postgres                                 # dev: database saja
docker compose --profile dev up -d                            # dev server di container (lihat 02)
docker compose --profile prod up -d --build                   # produksi: migrate + app + worker
docker compose --profile prod --profile wa up -d --build      # produksi + WAHA
```

> Nama volume sebenarnya diberi awalan nama *project* Compose (default: nama folder, mis. `citius-pms-web_pgdata`).
> Cek dengan `docker volume ls`.

## 3. Env produksi

Semua layanan `prod` membaca `.env` (`env_file`) lalu **ditimpa** oleh `environment:` di compose:

| Variabel | Sumber di produksi | Catatan |
|---|---|---|
| `DATABASE_URL` | dipaksa `postgres://pms:${POSTGRES_PASSWORD}@postgres:5432/pms` | Nilai di `.env` diabaikan di container |
| `BETTER_AUTH_URL`, `APP_URL` | dipaksa `${PUBLIC_URL}` | **Atur `PUBLIC_URL`**, bukan dua variabel ini |
| `STORAGE_DIR` | dipaksa `/data/storage` (volume `storage`) | |
| `BETTER_AUTH_SECRET` | `.env` | Wajib, acak ≥ 32 karakter, **berbeda** dari dev |
| `WAHA_URL` | `.env` | Kosong = dry-run. Dengan profil `wa`: `http://waha:3000` |
| `WAHA_API_KEY`, `WAHA_SESSION` | `.env` | `WAHA_API_KEY` juga menjadi API key container `waha` |
| `ANDROID_APP_ID`, `ANDROID_CERT_SHA256` | `.env` | App Links (lihat [12-android.md](12-android.md#7-app-links--assetlinksjson)) |
| `POSTGRES_PASSWORD`, `APP_PORT`, `PUBLIC_URL` | `.env` (interpolasi compose) | |

Contoh `.env` server:

```dotenv
BETTER_AUTH_SECRET=<openssl rand -base64 32>
POSTGRES_PASSWORD=<password kuat>
APP_PORT=3000
PUBLIC_URL=https://pms.citius.id
WAHA_URL=http://waha:3000
WAHA_API_KEY=<acak>
WAHA_SESSION=default
ANDROID_APP_ID=id.citius.pms
ANDROID_CERT_SHA256=AA:BB:…
```

Daftar lengkap variabel: [02-setup-dan-menjalankan.md](02-setup-dan-menjalankan.md#2-variabel-lingkungan).

## 4. Deploy pertama

```bash
git clone <repo> citius-pms-web && cd citius-pms-web
cp .env.example .env            # isi seperti bagian 3
# letakkan APK rilis di public/download/pms.apk (lihat bagian 9)
docker compose --profile prod --profile wa up -d --build
docker compose --profile prod logs migrate     # "✓ Migrasi selesai"
docker compose --profile prod logs -f app worker
```

Database baru hasil migrasi **kosong** (tanpa organisasi, role, maupun user). Data awal saat ini hanya dibuat oleh
`src/server/db/seed.ts`, yang juga mengisi data contoh dan **menghapus seluruh isi database** - jangan dijalankan di
database produksi yang sudah berisi data. Siapkan data awal produksi (organisasi, role bawaan via `ensureSystemRoles`,
Super Admin pertama) dengan prosedur yang disepakati tim sebelum go-live (PRD §19).

## 5. Reverse proxy & HTTPS

HTTPS **wajib** di produksi:

- `NODE_ENV=production` → cookie sesi Better Auth bertanda `secure` ([auth.ts](../src/server/auth.ts)); browser tidak
  menyimpannya dari origin `http://` selain `localhost`, sehingga login gagal tanpa HTTPS.
- App Links Android hanya diverifikasi lewat HTTPS ([12-android.md](12-android.md)).

Pasang Nginx/Caddy di depan `app` (port `APP_PORT`). Kebutuhan dari kode:

| Kebutuhan | Alasan |
|---|---|
| Teruskan `Host` / `X-Forwarded-Host` | `intent://` di C-M12 dibentuk dari `x-forwarded-host` atau `host` |
| Teruskan `X-Forwarded-For` | IP di Audit Log & sesi (`getViewer` mengambil IP pertama `x-forwarded-for`, lalu `x-real-ip`) |
| Batas body ≥ 12 MB | Server Action `bodySizeLimit: "12mb"`; lampiran maks. 10 MB |
| `PUBLIC_URL` = `https://<domain>` | Dipakai sebagai `BETTER_AUTH_URL` & `APP_URL` (link WA) |

Contoh Caddy (sertifikat otomatis):

```caddyfile
pms.citius.id {
    request_body {
        max_size 12MB
    }
    reverse_proxy 127.0.0.1:3000
}
```

Contoh Nginx:

```nginx
server {
    listen 443 ssl http2;
    server_name pms.citius.id;
    # ssl_certificate / ssl_certificate_key ...
    client_max_body_size 12m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Keamanan port: compose mempublikasikan `5432` (postgres) dan `3100` (WAHA) ke semua interface host. Di server
produksi batasi lewat firewall (atau ubah mapping menjadi `127.0.0.1:5432:5432` di override compose lokal server).

## 6. Backup & restore

PRD §15 meminta backup PostgreSQL harian dengan retensi 30 hari. Compose **tidak** menyertakan layanan backup - jadwalkan
sendiri (cron / Task Scheduler). Ada dua data yang perlu dicadangkan:

| Data | Lokasi | Cara |
|---|---|---|
| Database (termasuk antrean pg-boss di schema `pgboss`) | volume `pgdata` | `pg_dump` format custom |
| Lampiran | volume `storage` (`/data/storage`) | arsip tar |

Backup (dump ditulis di dalam container lalu disalin, aman di PowerShell maupun bash - jangan me-redirect output biner
`pg_dump` dengan `>` di Windows PowerShell 5.1 karena akan di-encode ulang):

```bash
TS=$(date +%F_%H%M)
docker compose exec -T postgres pg_dump -U pms -d pms -Fc -f /tmp/pms_$TS.dump
docker compose cp postgres:/tmp/pms_$TS.dump ./backup/
docker compose exec -T postgres rm /tmp/pms_$TS.dump

docker run --rm -v citius-pms-web_storage:/data:ro -v "$PWD/backup":/backup alpine \
  tar czf /backup/storage_$TS.tgz -C /data .
```

Restore (hentikan `app` & `worker` dulu agar tidak ada penulisan):

```bash
docker compose --profile prod stop app worker
docker compose cp ./backup/pms_<TS>.dump postgres:/tmp/restore.dump
docker compose exec -T postgres pg_restore -U pms -d pms --clean --if-exists /tmp/restore.dump
docker run --rm -v citius-pms-web_storage:/data -v "$PWD/backup":/backup alpine \
  sh -c "rm -rf /data/* && tar xzf /backup/storage_<TS>.tgz -C /data"
docker compose --profile prod start app worker
```

Uji restore secara berkala ke database terpisah. Simpan juga cadangan `.env` server dan keystore Android
([12-android.md](12-android.md#9-keystore--keamanan)) di tempat aman.

## 7. Upgrade & migrasi

```bash
# 1. backup (bagian 6)
git pull
# 2. bila APK berubah: npm run apk:build → public/download/pms.apk
docker compose --profile prod --profile wa up -d --build
docker compose --profile prod logs migrate
```

- `migrate` selalu dijalankan ulang saat `up` dan menerapkan file baru di `drizzle/`; `app` & `worker` baru start setelah
  `migrate` keluar dengan sukses (`service_completed_successfully`). Bila migrasi gagal, `up` berhenti dengan error dan
  `app`/`worker` tidak dibuat ulang (container lama, bila ada, masih menjalankan kode lama terhadap skema yang mungkin
  sudah berubah sebagian) - perbaiki lalu `up` lagi, atau restore backup.
- Migrasi Drizzle **hanya maju** (tidak ada *down migration*). Rollback = restore backup + checkout versi lama.
- Migrasi dibuat developer dengan `npm run db:generate` dan di-commit bersama perubahan skema - lihat
  [14-konvensi-dan-kontribusi.md](14-konvensi-dan-kontribusi.md#menambah-kolom-database) dan [04-database.md](04-database.md).
- Perubahan default izin role (`DEFAULTS` di `src/lib/rbac.ts`) **tidak** otomatis diterapkan ke role yang sudah ada di
  database - Super Admin memakai **Reset ke default** di Role & Hak Akses, atau mengatur manual.
- Upgrade WAHA: image memakai tag `latest`; pertimbangkan mem-pin versi yang sudah diuji, lalu
  `docker compose --profile wa pull waha && docker compose --profile wa up -d waha`.

## 8. WAHA (WhatsApp)

1. Isi `WAHA_API_KEY` (acak) dan `WAHA_URL=http://waha:3000` (alamat dari dalam jaringan compose) di `.env`, lalu
   `docker compose --profile prod --profile wa up -d`.
2. **Pairing**: buka WAHA di `http://<server>:3100` (sebaiknya lewat tunnel SSH / jaringan internal, bukan publik), jalankan
   sesi bernama `WAHA_SESSION` (default `default`) dan scan QR dari HP nomor WA Citius. Sesi tersimpan di volume `waha`.
3. Cek di aplikasi: **Pengaturan → WhatsApp** (T-D11f / SA-M12) menampilkan status dari `wahaStatus()`:
   `connected` (`WORKING`), `scan_qr` (`SCAN_QR_CODE`), `disconnected`, `error`, atau `dry-run` (bila `WAHA_URL` kosong).
   Halaman yang sama menampilkan log 100 pesan terakhir dari `wa_outbox`.
4. Isi **ID grup WA Support** (`whatsapp.groupChatId`) dan jam kirim reminder di Pengaturan → WhatsApp.
5. Uji: tombol kirim tes nomor WA di halaman Akun (event `wa_test`; bila terkirim, nomor ditandai terverifikasi).

Variabel env aplikasi dibaca saat start - setelah mengubah `WAHA_*`, recreate `app` & `worker`
(`docker compose --profile prod up -d`). Detail outbox & template: [07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md).

## 9. Publikasi APK

1. Build APK rilis: `npm run apk:build` (detail & checklist di [12-android.md](12-android.md#11-checklist-rilis-apk)) →
   `public/download/pms.apk` (file ini di-ignore git).
2. Deploy ulang image agar file ikut: `docker compose --profile prod up -d --build`.
   (`public/` disalin ke image saat build; tidak ada volume untuk `public/download`.)
3. Pastikan `https://<domain>/download/pms.apk` terunduh tanpa login (path publik di proxy dan dilewati matcher `.apk`).
4. Perbarui **Pengaturan → Umum → versi APK** (`general.apkVersion`); `general.apkUrl` default `/download/pms.apk`.
5. Pastikan `ANDROID_CERT_SHA256` di `.env` server cocok dengan keystore penandatangan.

## 10. Log & health check

```bash
docker compose --profile prod ps
docker compose --profile prod logs -f app
docker compose --profile prod logs -f worker
docker compose --profile prod logs --since 1h worker | grep "WA gagal"
```

Prefix log yang dipakai kode:

| Prefix | Sumber | Arti |
|---|---|---|
| `✓ Worker jalan (WA: <url>\|dry-run)` | worker start | Worker siap |
| `[job] <nama> selesai <ms>ms` | worker | Job cron selesai (kecuali `sla-tick`, tidak dicatat) |
| `[WA dry-run] <chatId> <baris pertama>` | `jobs.ts` | `WAHA_URL` kosong |
| `[WA gagal] <id> <error>` | `jobs.ts` | Kirim gagal; akan dicoba ulang (maks. 3x) |
| `[SLA] …`, `[Kredit] periode baru …` | `jobs.ts` | Tindakan otomatis SLA / rollover kredit |
| `[pg-boss]`, `[outbox]` | worker | Error antrean |
| `[action]`, `[route]` | `action.ts`, `http.ts` | Error tak terduga di Server Action / Route Handler (user melihat pesan generik) |

Health check - **tidak ada endpoint health khusus**. Yang tersedia:

| Komponen | Cek |
|---|---|
| PostgreSQL | healthcheck compose (`pg_isready`) → `docker compose ps` status `healthy` |
| App (proses hidup) | `curl -fsS https://<domain>/api/docs` (publik, tidak menyentuh DB) |
| App + DB | Buka `/login` dan masuk; atau `GET /api/v1/tickets` dengan API key |
| Worker | Log `[job] …` muncul tiap hari kerja; baris `wa_outbox` berstatus `queued` tidak menumpuk lama (lihat runbook) |
| WAHA | Status di Pengaturan → WhatsApp |
| App Links | `https://<domain>/.well-known/assetlinks.json` berisi sidik jari |

## 11. Rotasi secret

| Secret | Dampak rotasi | Langkah |
|---|---|---|
| `BETTER_AUTH_SECRET` | Semua sesi login tidak valid (semua user login ulang). Signing secret webhook yang tersimpan (`webhooks.secret_enc`, dienkripsi dengan kunci turunan secret ini) **tidak bisa didekripsi** → pengiriman webhook gagal | Ubah `.env` → `docker compose --profile prod up -d` → Super Admin **buat ulang signing secret** webhook di Pengaturan → API dan berikan ke penerima. API key **tidak** terpengaruh (hash SHA-256 tanpa secret) |
| API key (per integrasi) | Key lama langsung tidak berlaku | Pengaturan → API → **Putar ulang** (key baru tampil sekali) atau cabut key |
| Signing secret webhook | Penerima harus memakai secret baru | Pengaturan → API → buat ulang signing secret |
| `WAHA_API_KEY` | `app`/`worker` & container `waha` harus memakai nilai sama | Ubah `.env` → `docker compose --profile prod --profile wa up -d` (recreate `waha`, `app`, `worker`) |
| `POSTGRES_PASSWORD` | Env hanya dipakai saat volume dibuat | `docker compose exec postgres psql -U pms -d pms -c "ALTER USER pms PASSWORD '<baru>'"` lalu ubah `.env` dan `up -d` |
| Password user aplikasi | - | Super Admin: Master Data → User → reset password / cabut semua sesi user |
| Keystore Android | Sidik jari App Links berubah, APK baru tidak bisa update APK lama | Hindari; bila terpaksa lihat [12-android.md](12-android.md#9-keystore--keamanan) |

## 12. Runbook

Hanya tindakan yang didukung kode/skema saat ini. Perintah SQL dijalankan lewat
`docker compose exec postgres psql -U pms -d pms`.

### Isi ulang data contoh (dev/staging saja)

```powershell
npm run db:seed        # TRUNCATE semua tabel public lalu isi data contoh - JANGAN di produksi
```

`seed.ts` tidak memeriksa lingkungan; pastikan `DATABASE_URL` mengarah ke database yang benar.

### Pesan WA menumpuk / gagal

```sql
-- Ringkasan antrean
select status, count(*), min(created_at) from wa_outbox group by status;
-- Gagal terakhir
select id, event, chat_id, attempts, last_error, not_before from wa_outbox where status = 'failed' order by id desc limit 20;
```

- `queued` menumpuk: cek worker hidup, `WAHA_URL`, status sesi WAHA. Pesan *reminder* sengaja ditunda ke jam kirim
  (`whatsapp.reminderStart`–`reminderEnd`).
- Kirim ulang pesan `failed` (manual, tidak ada UI): `update wa_outbox set status = 'queued', attempts = 0, not_before = now() where id in (…);`
- Batalkan pesan yang tidak boleh terkirim: `update wa_outbox set status = 'failed', last_error = 'dibatalkan manual' where id in (…);`
- Notifikasi in-app tetap tersimpan walau WA gagal.

### Webhook gagal

```sql
select id, event, status, attempts, response_code, last_error from webhook_deliveries order by id desc limit 20;
-- kirim ulang (manual)
update webhook_deliveries set status = 'queued', attempts = 0 where id in (…);
```

20 pengiriman terakhir juga tampil di Pengaturan → API.

### Job cron tidak jalan

Restart worker: `docker compose --profile prod restart worker`. Jadwal disimpan pg-boss di schema `pgboss`
(`boss.schedule` dipanggil ulang setiap start), dan semua job idempoten, jadi restart aman. Jangan menjalankan dua
proses worker dengan versi kode berbeda.

### User tidak bisa login

- User nonaktif ditolak saat membuat sesi (hook `databaseHooks.session.create.before` di `auth.ts`).
- Rate limit login: 10 percobaan / 60 detik untuk `/sign-in/username`.
- Super Admin dapat reset password dan mencabut sesi user dari Master Data → User.

### Batalkan batch import

Batch import tiket bisa dibatalkan dari UI dalam **24 jam** (`cancelImportBatchAction`); lewat dari itu ditolak service.

### Retensi otomatis

Job `housekeeping` (02.30 WIB) menghapus: draft tiket kedaluwarsa, audit log > 2 tahun, notifikasi dibaca > 90 hari,
`wa_outbox` berstatus `sent` > 30 hari, dan sesi kedaluwarsa. Tidak perlu pembersihan manual.
