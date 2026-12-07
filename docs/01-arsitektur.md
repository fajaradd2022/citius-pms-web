# 01 · Arsitektur

Gambaran besar Citius PMS: bagaimana sebuah request mengalir dari browser / aplikasi Android sampai ke
PostgreSQL dan kembali, di mana aturan bisnis tinggal, dan kenapa susunannya seperti ini.

> Next.js di proyek ini adalah **16.5** - beberapa konvensi berbeda dari versi lama (mis. `middleware.ts` sudah
> diganti `proxy.ts`, `params`/`searchParams` berupa Promise). Baca [AGENTS.md](../AGENTS.md) dan dokumentasi
> lokal di `node_modules/next/dist/docs/` sebelum menulis kode.

## Daftar isi

1. [Komponen sistem](#1-komponen-sistem)
2. [Diagram arsitektur](#2-diagram-arsitektur)
3. [Lapisan kode](#3-lapisan-kode)
4. [Alur request](#4-alur-request)
5. [Server Action vs Route Handler vs API v1](#5-server-action-vs-route-handler-vs-api-v1)
6. [Worker, outbox & job terjadwal](#6-worker-outbox--job-terjadwal)
7. [Penyimpanan file](#7-penyimpanan-file)
8. [Bahasa (i18n)](#8-bahasa-i18n)
9. [Layar desktop/mobile & route group](#9-layar-desktopmobile--route-group)
10. [Keputusan desain & dasar PRD](#10-keputusan-desain--dasar-prd)

---

## 1. Komponen sistem

| Komponen | Proses | Kode | Keterangan |
|---|---|---|---|
| Web app | `next dev` / `next start` | `src/app`, `src/screens`, `src/components`, `src/server` | UI + Server Action + Route Handler + Better Auth dalam satu proses Next.js |
| Worker | `npm run worker` (`tsx src/worker/index.ts`) | [src/worker/index.ts](../src/worker/index.ts), [src/server/jobs.ts](../src/server/jobs.ts) | pg-boss (cron) + loop outbox WA & webhook setiap 5 detik |
| Database | PostgreSQL 17 (`postgres:17-alpine`) | [src/server/db](../src/server/db), migrasi `drizzle/` | Data aplikasi (schema `public`) + antrean pg-boss (schema `pgboss`) |
| WhatsApp gateway | WAHA (`devlikeapro/waha`, profil compose `wa`) | dipanggil dari `src/server/jobs.ts` | Opsional - tanpa `WAHA_URL` worker berjalan **dry-run** |
| Penyimpanan lampiran | Disk (`STORAGE_DIR`) | [src/server/services/files.ts](../src/server/services/files.ts) | Volume `storage` di Docker |
| Aplikasi Android | Capacitor 8, Opsi A | `android/`, [capacitor.config.ts](../capacitor.config.ts) | WebView memuat web app ter-deploy - lihat [12-android.md](12-android.md) |

Web app dan worker memakai **image Docker yang sama** dan **modul server yang sama** (`src/server/**`); worker hanya
punya entry point berbeda. Detail deploy di [13-deploy-operasional.md](13-deploy-operasional.md).

## 2. Diagram arsitektur

```mermaid
flowchart LR
  subgraph Klien
    B[Browser desktop / HP]
    A["APK Android<br/>(Capacitor WebView,<br/>UA: CitiusPMS-App)"]
    X[Sistem lain<br/>API key]
  end

  subgraph Next["Next.js app (next start)"]
    P["src/proxy.ts<br/>cek cookie optimistis,<br/>tawaran install APK"]
    PG["page.tsx (Server Component)<br/>requireScreen() → service"]
    SA["Server Action<br/>src/app/actions/* → run()"]
    RH["Route Handler<br/>src/app/api/* → handle()"]
    V1["API v1<br/>src/app/api/v1/* → authApi()"]
    AU["Better Auth<br/>/api/auth/[...all]"]
    SV["Service<br/>src/server/services/*<br/>(aturan bisnis + audit + notify)"]
  end

  subgraph Data
    DB[(PostgreSQL 17<br/>public + pgboss)]
    FS[[STORAGE_DIR<br/>lampiran]]
  end

  W["Worker<br/>src/worker/index.ts<br/>(pg-boss cron + loop 5 dtk)"]
  WA[WAHA] --> WAN((WhatsApp))
  HK[Webhook penerima]

  B --> P
  A --> P
  X --> V1
  P --> PG & SA & RH & AU
  PG --> SV
  SA --> SV
  RH --> SV
  V1 --> SV
  AU --> DB
  SV --> DB
  SV --> FS
  W --> DB
  W -->|wa_outbox| WA
  W -->|webhook_deliveries<br/>HMAC-SHA256| HK
```

Diagram versi PRD ada di PRD §13.3. Bedanya dengan implementasi: lampiran disimpan di disk (bukan MinIO), dan
integrasi Claude API belum ada (pengaturan `ai` hanya menyimpan flag & nama model - lihat
[settings-schema.ts](../src/lib/settings-schema.ts)).

## 3. Lapisan kode

Aturannya: **UI tidak menulis aturan bisnis**. Rute hanya menyambungkan, service yang memutuskan.

```
src/proxy.ts                               pemeriksaan cookie OPTIMISTIS (bukan otorisasi)
src/app/(group)/<kode>/page.tsx            Server Component: requireScreen() → panggil service → <Screen {...props}/>
src/screens/<grup>/<Kode><Nama>.tsx        tampilan layar (umumnya server component), data lewat props
src/components/<domain>/*.tsx              potongan interaktif ("use client"): form, tombol aksi, dialog
src/app/actions/*.ts                       Server Action ("use server"): tipis, run(() => service(...))
src/app/api/**/route.ts                    Route Handler: file, export, import, PDF, API v1 - handle(() => ...)
src/server/{dal,access,screen}.ts          sesi → Viewer (RBAC), penjaga layar
src/server/services/*.ts                   aturan bisnis PRD, validasi zod, izin, audit, notifikasi
src/server/db/                             Drizzle: skema, koneksi, migrasi, seed
```

| Lapisan | Tanggung jawab | Tidak boleh |
|---|---|---|
| `page.tsx` | Otorisasi layar (`requireScreen`), baca `searchParams`, panggil service, kirim boolean izin (`can(...)`) sebagai props | Query DB langsung, aturan bisnis |
| `src/screens/**` | Markup mockup + map data → JSX, teks dari katalog i18n | Fetch data sendiri, literal teks UI |
| `src/components/**` | Interaksi client: `useAction`, dialog, form | Memanggil DB / service langsung |
| `src/app/actions/**` | Ambil `Viewer` (`requireViewer`), panggil service di dalam `run()` | Logika bisnis |
| `src/server/services/**` | Validasi, cek izin (`requirePermission`), transaksi, `audit()`, `notify()`, `emitWebhook()` | Bergantung pada runtime Next (lihat catatan di bawah) |

**Catatan penting - modul server dipakai di luar Next.js.** Service inti (`tickets.ts`, `scope.ts`, `credit.ts`, ...)
diimpor oleh worker (`src/server/jobs.ts`), seed (`src/server/db/seed.ts`), dan tes (`tests/*.test.ts`) yang
berjalan dengan `tsx` biasa. Karena itu service inti **tidak** mengimpor `server-only`; modul yang hanya dipakai
Next (mis. `dal.ts`, `screen.ts`, `action.ts`, `http.ts`, `exports.ts`, service `*-extra.ts`) memakainya.
Detail konvensi di [14-konvensi-dan-kontribusi.md](14-konvensi-dan-kontribusi.md).

Detail pola halaman & aksi (dengan contoh C-D03/C-D04): [INTEGRATION.md](INTEGRATION.md) dan [09-frontend.md](09-frontend.md).

## 4. Alur request

### 4.1 Membuka halaman

```mermaid
sequenceDiagram
  autonumber
  participant U as Browser / APK
  participant P as proxy.ts
  participant Pg as page.tsx
  participant D as dal.ts / screen.ts
  participant S as service
  participant DB as PostgreSQL

  U->>P: GET /c-d03?q=...
  alt path publik (/login, /api/auth, /api/v1, /api/docs, /download, /.well-known, /c-m12, /c-m13)
    P-->>Pg: lanjut
  else /t/... di browser Android (bukan APK, tanpa cookie pms-browser-ok)
    P-->>U: 307 → /c-m12?next=...
  else tidak ada cookie sesi "pms"
    P-->>U: 307 → /login?next=... (API: 401 JSON)
  end
  P->>Pg: render
  Pg->>D: requireScreen("C-D03")
  D->>DB: auth.api.getSession() + loadViewer() (role_permissions)
  D-->>Pg: Viewer (atau redirect ke login / beranda peran)
  Pg->>S: listTickets(viewer, query)
  S->>DB: query (dibatasi organisasi/izin)
  S-->>Pg: data
  Pg-->>U: HTML (Server Component + client island)
```

Poin penting:

- **[src/proxy.ts](../src/proxy.ts)** adalah pengganti `middleware.ts` di Next 16. Ia hanya memeriksa *ada/tidaknya*
  cookie sesi Better Auth (prefix `pms`, `getSessionCookie`) - **bukan** otorisasi. Matcher-nya melewati aset statis
  (`_next/static`, `_next/image`, dan file berekstensi `png|jpg|jpeg|svg|webp|ico|apk|json|txt`).
- Verifikasi sesi yang sebenarnya ada di **DAL** ([src/server/dal.ts](../src/server/dal.ts)): `getViewer()` (di-`cache()`
  per render) memanggil Better Auth lalu `loadViewer()` ([src/server/access.ts](../src/server/access.ts)) yang memuat
  matriks izin role dari tabel `role_permissions`.
- **[src/server/screen.ts](../src/server/screen.ts)** `requireScreen(code)` menegakkan tiga hal: sudah login,
  *audience* cocok dengan prefix kode layar (`C` = customer, `T` = vendor/tim, `SA` = Super Admin), dan izin **Lihat**
  fitur yang dipetakan di `SCREEN_FEATURE`. Gagal → redirect ke beranda peran (`homeFor`).
- Layout route group (`AppShell`) **tidak** dirender ulang saat navigasi, jadi otorisasi **wajib** di setiap `page.tsx`.
- `/` ([src/app/page.tsx](../src/app/page.tsx)) mengarahkan ke beranda sesuai peran & perangkat (`homeFor` + `isMobileRequest`).

Detail auth, sesi 90 hari & RBAC: [05-auth-rbac.md](05-auth-rbac.md).

### 4.2 Mengubah data (Server Action)

```mermaid
sequenceDiagram
  autonumber
  participant C as Client component (useAction)
  participant A as actions/*.ts
  participant R as run()
  participant S as service
  participant DB as PostgreSQL

  C->>A: uatAcceptAction(id)
  A->>R: run(async () => ...)
  R->>S: service(await requireViewer(), ...)
  S->>DB: BEGIN
  S->>DB: ubah data + audit_logs + notifications + wa_outbox + webhook_deliveries
  S->>DB: COMMIT
  R->>R: revalidatePath("/", "layout")
  R-->>C: { ok: true, data } atau { ok: false, error (sudah diterjemahkan), code }
```

[`run()`](../src/server/action.ts) membungkus setiap Server Action:

- `AppError` (dan turunannya di [errors.ts](../src/server/errors.ts)) → `{ ok: false, error, code }`, pesan diterjemahkan
  ke bahasa user lewat [server-errors.ts](../src/i18n/server-errors.ts);
- `ZodError` → pesan issue pertama, `code: "validation"`;
- error lain → dicatat `console.error("[action]", e)` dan pesan generik;
- error khusus Next (`redirect()`/`notFound()`, `digest` diawali `NEXT_`) diteruskan;
- sukses → `revalidatePath("/", "layout")` kecuali `run(fn, { revalidate: false })` untuk aksi baca/draft.

Notifikasi & audit ditulis **di dalam transaksi yang sama** dengan perubahan data, sehingga ikut ter-rollback bila
gagal. Pengiriman WA/webhook yang sesungguhnya dilakukan worker (bagian 6).

## 5. Server Action vs Route Handler vs API v1

| | Server Action | Route Handler (internal) | API publik v1 |
|---|---|---|---|
| Lokasi | [src/app/actions/](../src/app/actions) (`tickets.ts`, `work.ts`, `admin.ts`, `docs.ts`, `team.ts`) | [src/app/api/](../src/app/api) (`files`, `export/[table]`, `import`, `releases/[id]/pdf`, `docs`, `auth/[...all]`) | [src/app/api/v1/](../src/app/api/v1) (`tickets`, `tickets/[number]`, `reports/monthly`) |
| Dipakai untuk | Semua mutasi dari UI (form, tombol, dialog) | Hal yang butuh HTTP mentah: unggah multipart, unduh file Excel/PDF, OpenAPI JSON | Integrasi sistem lain (mis. Intraweb DSSP) |
| Autentikasi | Cookie sesi → `requireViewer()` | Cookie sesi → `requireViewer()` | `Authorization: Bearer pms_…` → `authApi(req, scope)` ([api-v1.ts](../src/server/api-v1.ts)) |
| Pembungkus | `run()` → `ActionResult` | `handle()` ([http.ts](../src/server/http.ts)) → JSON error + status HTTP | `handle()` + rate limit per key (Pengaturan → API, default 60/menit) |
| Proxy | Butuh cookie | Butuh cookie (tanpa cookie → 401 JSON) | Publik di proxy; auth per request |

Aturan praktis: **mutasi dari UI = Server Action**. Buat Route Handler hanya bila respons berupa file/stream atau
diakses dari luar React (tautan unduh, `fetch` multipart). Spesifikasi lengkap API v1, scope, webhook keluar:
[08-api-dan-webhook.md](08-api-dan-webhook.md). OpenAPI tersedia di `GET /api/docs`.

`next.config.ts` menaikkan `experimental.serverActions.bodySizeLimit` ke `12mb` (unggah import Excel & lampiran).

## 6. Worker, outbox & job terjadwal

Web app **tidak pernah** memanggil WAHA atau URL webhook secara langsung. Polanya *transactional outbox*:

1. Service memanggil `notify(tx, event, {...})` ([notify.ts](../src/server/notify.ts)) di dalam transaksi → baris di
   `notifications` (in-app), `wa_outbox` (WA japri / grup), dan `emitWebhook(tx, ...)` → `webhook_deliveries`.
2. Worker ([src/worker/index.ts](../src/worker/index.ts)) setiap **5 detik** menjalankan `processOutbox()` lalu
   `processWebhooks()` ([jobs.ts](../src/server/jobs.ts)):
   - WA: klaim baris (optimistic lock lewat kolom `attempts`), kirim `POST {WAHA_URL}/api/sendText`, retry maks. 3x
     dengan backoff `2^attempts` menit, jeda `whatsapp.rateSeconds` antar pesan, event *reminder* ditunda ke jam kirim.
   - Webhook: `POST` JSON dengan header `x-pms-event`, `x-pms-delivery`, `x-pms-signature: sha256=<hmac>`, retry maks. 3x.
3. Job cron pg-boss (zona `Asia/Jakarta`, tersimpan di schema `pgboss` sehingga aman untuk banyak instance):

| Job | Cron | Fungsi |
|---|---|---|
| `sla-tick` | `* * * * *` | `slaTick()` - reminder, eskalasi, pengingat mingguan ruang lingkup CR (tanpa tutup otomatis), auto-OK UAT, tutup otomatis tanpa konfirmasi |
| `card-due` | `0 8 * * 1-5` | `cardDueReminders()` - kartu H-1 / lewat tenggat |
| `daily-digest` | `0 8 * * 1-5` | `dailyDigest()` - ringkasan Tugas Saya ke anggota tim |
| `credit-rollover` | `10 0 * * *` | `creditRollover()` - periode kredit baru + proses CR menunggu kredit |
| `housekeeping` | `30 2 * * *` | `housekeeping()` - hapus draft kedaluwarsa, audit > 2 tahun, notifikasi dibaca > 90 hari, outbox terkirim > 30 hari, sesi kedaluwarsa |

Semua fungsi job dirancang idempoten. Tanpa `WAHA_URL`, `wahaSend()` hanya mencatat `[WA dry-run]` ke log dan baris
outbox tetap ditandai `sent`. Detail event & template: [07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md).

## 7. Penyimpanan file

- Lampiran diunggah lewat `POST /api/files` (multipart `file` + `owner`) → `saveUpload()`
  ([files.ts](../src/server/services/files.ts)): maks. **10 MB**, MIME dibatasi (gambar, PDF, teks, Office, zip).
- File ditulis ke `${STORAGE_DIR}/<tahun>/<bulan>/<uuid><ext>` (default `./storage`), metadata di tabel `attachments`
  dengan `ownerId = 0` ("pending") sampai ditautkan service ke tiket/pesan/kartu.
- Unduh lewat `GET /api/files/:id` → `readAttachment()` yang memeriksa hak akses sesuai pemilik (tiket, pesan internal,
  kartu, ruang lingkup CR) dan menolak path di luar root storage.
- PDF Release & export Excel/PDF dibuat on-the-fly (tidak disimpan) - [src/server/pdf/documents.tsx](../src/server/pdf/documents.tsx),
  [src/server/exports.ts](../src/server/exports.ts). `@react-pdf/renderer` dan `exceljs` didaftarkan di
  `serverExternalPackages` ([next.config.ts](../next.config.ts)).

Di Docker, `app` dan `worker` sama-sama me-mount volume `storage` ke `/data/storage`.

## 8. Bahasa (i18n)

- `next-intl` **tanpa prefix URL**. Plugin dipasang di [next.config.ts](../next.config.ts) dengan konfigurasi per request
  [src/i18n/request.ts](../src/i18n/request.ts): bahasa akun user → cookie `NEXT_LOCALE` → Pengaturan Umum
  (`general.defaultLanguage`) → `id`.
- Katalog `messages/{id,en}/<Namespace>.json` dimuat oleh [src/i18n/messages.ts](../src/i18n/messages.ts) (di-cache di
  produksi, dibaca ulang di dev). Kunci yang hilang tidak menggagalkan halaman - jatuh ke teks Indonesia.
- Root layout ([src/app/layout.tsx](../src/app/layout.tsx)) membungkus semua halaman dengan `NextIntlClientProvider`.
- Pesan galat service (teks sumber Indonesia) diterjemahkan di `run()`/`handle()`; teks sistem yang tersimpan di DB
  diterjemahkan saat tampil ([system-text.ts](../src/i18n/system-text.ts)); notifikasi dirender ulang dalam bahasa pembaca.
- Zona waktu tampilan selalu `Asia/Jakarta` (`TIME_ZONE` di [config.ts](../src/i18n/config.ts)).

Detail: [10-i18n.md](10-i18n.md).

## 9. Layar desktop/mobile & route group

Layar mockup (registry [src/lib/screens.ts](../src/lib/screens.ts)) dipetakan ke route group App Router. Sepuluh layar MoU
(C-D05, C-D08, C-M08, C-M14, T-D07, T-D07a, T-M09, T-M15, T-D11c, SA-M09) dihapus di PRD v1.7; URL-nya kini 404.
Route group (folder berkurung) **tidak** muncul di URL - `src/app/(customer)/c-d03/page.tsx` dilayani di `/c-d03`.

| Route group | Layar | Layout | Catatan |
|---|---|---|---|
| `(customer)` | C-D01…C-D12 | `AppShell` + `DesktopFrame` + `CustomerSidebar` | Sidebar dipasang sekali, menu aktif dari rute |
| `(team)` | T-D01…T-D14 (termasuk Master Data & Pengaturan Super Admin) | `AppShell` + `TimSidebar` | |
| `(mobile)` | C-M00…C-M18, T-M01…T-M17b, SA-M00…SA-M18 | `AppShell` + `MobileFrame` | Header/tab bar milik tiap layar |
| `(links)` | `/t/[slug]`, `/rilis/[version]`, `/board`, `/tugas`, `/tiket` | - | Link WA → redirect ke layar sesuai peran & perangkat |
| `(patterns)` | P-01…P-05 | `notFound()` di produksi | Spesifikasi pola UI dari mockup |
| `(screens)` | C-D00 | `ScreenFrame` | Mockup login desktop; login sungguhan di `/login` |
| - | `/layar` | `notFound()` di produksi | Galeri semua layar (dev) |

Tiap group punya `template.tsx` yang membungkus halaman dengan `PageTransition` (React `<ViewTransition>`).

**Desktop ↔ mobile tidak digabung.** PRD §12.7 mewajibkan HP (< 768px) yang membuka layar desktop **pindah otomatis**
ke padanan mobile-nya. Pasangan didefinisikan di [src/lib/screen-pairs.ts](../src/lib/screen-pairs.ts)
(`DESKTOP_TO_MOBILE`, `MOBILE_TO_DESKTOP`) dan dipakai dua tempat:

- client: [DeviceSwitch.tsx](../src/components/DeviceSwitch.tsx) memantau `matchMedia("(max-width: 767px)")` dan
  `router.replace()` ke padanan (parameter query ikut, `?view=desktop` memaksa versi desktop);
- server: `isMobileRequest()` (user-agent) untuk memilih beranda & target link WA di `(links)`.

`NEXT_PUBLIC_DEVICE_FRAME` ([device-frame.ts](../src/lib/device-frame.ts)) menentukan apakah layar mobile tampil di
bingkai ponsel mockup (default: aktif di dev, mati di produksi). Detail frontend: [09-frontend.md](09-frontend.md).

## 10. Keputusan desain & dasar PRD

| Keputusan | Implementasi | Dasar PRD |
|---|---|---|
| Satu codebase Next.js untuk desktop, browser HP, dan APK; APK memuat web ter-deploy | Capacitor Opsi A, `server.url` di `capacitor.config.ts` | §13.2 |
| Antrean job di PostgreSQL, tanpa Redis | pg-boss (schema `pgboss`) + tabel outbox | §13.1 |
| Notifikasi tidak boleh hilang bila transaksi gagal / WA down | `notify()` di dalam transaksi → `wa_outbox`, dikirim worker dengan retry 3x; in-app sebagai cadangan | §10.1, §4.1 no. 12 |
| RBAC dinamis, diatur Super Admin | Tabel `roles` + `role_permissions`, `FEATURES` di [rbac.ts](../src/lib/rbac.ts), batas aman `CUSTOMER_FORBIDDEN` | §5.1, §15 |
| Akses langsung lewat URL ditolak | `requireScreen()` di setiap page; proxy hanya optimistis (pola DAL Next 16) | §5.1 |
| Customer tidak pernah melihat data internal tim (SLA, Analisis Developer, komentar internal, Kanban) | Disaring di service (`isCustomer`), export customer tanpa kolom `team` | §7.3, §7.5, §7.7, §15 |
| Login username + password, sesi bergulir 90 hari, tanpa sign-up publik | Better Auth + plugin `username`, `disableSignUp` | §11.6 |
| Semua angka aturan bisnis bisa diatur | `settings` (JSONB) divalidasi [settings-schema.ts](../src/lib/settings-schema.ts), tidak di-hardcode di service | §11.7 |
| Audit append-only (siapa, kapan, sebelum → sesudah, IP) | `audit(tx, actor, entry)` di [audit.ts](../src/server/audit.ts), retensi 2 tahun | §11.8, §15 |
| Satu jenis link di WA, perilaku menyesuaikan perangkat | Route group `(links)`, `androidInstallOffer`, App Links | §10.5 |
| Pasangan desktop/mobile terpisah, pindah otomatis di HP | `screen-pairs.ts` + `DeviceSwitch` | §12.4, §12.7 |
| Deteksi modul & jenis tiket tanpa AI | Kata kunci modul + `ticket.typeKeywords`/`synonyms` di Pengaturan ([detect.ts](../src/server/services/detect.ts)) | §8.2, §8.6 |
| Dua bahasa untuk UI, template WA, export & pesan galat | next-intl tanpa prefix URL, katalog per layar | §13.1, §15 |
| Semua waktu WIB | `TIME_ZONE = "Asia/Jakarta"`, cron `tz: Asia/Jakarta`, `TZ` di Docker | §15 |
| Lampiran di disk server | `STORAGE_DIR` | §13.1 ("S3/MinIO atau disk server") |
| Deploy di server Citius dengan Docker Compose | `Dockerfile` satu image, profil `prod`/`wa`/`dev` | §13.1 |
