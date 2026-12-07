# Citius PMS · Intraweb DSSP (web)

Aplikasi **Project Management System DSSP** (PRD `PRD-Project-Management-System-DSSP.md`):
**Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + TypeScript**, backend **PostgreSQL + Drizzle ORM +
Better Auth + pg-boss**, notifikasi WhatsApp via **WAHA**.

Layar hasil export mockup pen.dev (Customer & Tim, desktop & mobile, Super Admin) sudah **tersambung ke
backend**: login username + password (sesi 90 hari), RBAC dinamis per role, tiketing waterfall, halaman Buat Tiket
(deteksi kata kunci), Kanban drag & drop, ruang lingkup CR di dalam tiket + persetujuan 1 klik, kredit mandays,
Release, import Excel, laporan, Pengaturan, Audit Log, API key & webhook. Pola integrasi: **`docs/INTEGRATION.md`**.

> **PRD v1.7:** konsep MoU dihapus. Layar C-D05, C-D08, C-M08, C-M14, T-D07, T-D07a, T-M09, T-M15, T-D11c, SA-M09,
> link `/mou/…`, dan PDF MoU tidak ada lagi; ruang lingkup CR disusun & disetujui di Diskusi tiket CR
> ([docs/06-alur-bisnis.md §4](docs/06-alur-bisnis.md#4-ruang-lingkup-cr-di-tiket--scopets-prd-v17-111112)).

---

> **Dokumentasi pengembang lengkap**: [docs/README.md](docs/README.md) - arsitektur, setup, database, auth & RBAC,
> alur bisnis, notifikasi & worker, API, frontend, i18n, testing, Android, deploy, dan konvensi.

## 1. Menjalankan (pengembangan)

Kebutuhan: **Node.js 20.9+** (diuji Node 24), npm, **Docker Desktop** (untuk PostgreSQL).
Jalankan dari disk lokal, bukan folder Google Drive.

```powershell
copy .env.example .env          # isi BETTER_AUTH_SECRET (acak ≥ 32 karakter)
npm install
docker compose up -d postgres   # PostgreSQL 17 di port 5432
npm run db:reset                # migrasi + data contoh (sesuai PRD §19)
npm run dev                     # http://localhost:3000
npm run worker                  # terminal kedua: WA outbox, SLA, reminder, webhook, ringkasan harian
```

Akun demo (password **`citius123`**): `budi.s`, `andi.w` (Approver DSSP) · `rina.o`, `dewi.l` (PIC DSSP) ·
`reza`, `maya` (L1) · `sari` (L2) · `dimas`, `fajar` (L3) · `hendra` (L4) · `admin` (Super Admin).
`/` mengarahkan ke beranda sesuai peran & perangkat. Galeri semua layar mockup: `/layar` (hanya mode dev).

Tanpa `WAHA_URL`, worker berjalan **dry-run** (pesan WA hanya dicatat). Untuk kirim sungguhan:
`docker compose --profile wa up -d`, scan QR di WAHA (port 3100), isi `WAHA_URL=http://localhost:3100` &
ID grup WA Support di **Pengaturan → WhatsApp**.

| Perintah              | Fungsi                                                        |
| --------------------- | ------------------------------------------------------------- |
| `npm run dev`         | Server pengembangan + hot reload                              |
| `npm run worker`      | Worker latar (pg-boss): WA, SLA timer, auto-close, webhook    |
| `npm run build` / `start` | Build & jalankan produksi                                 |
| `npm run typecheck`   | Cek TypeScript                                                |
| `npm test`            | Tes integrasi alur bisnis (database terpisah `pms_test`)      |
| `npm run db:generate` | Buat migrasi baru setelah skema `src/server/db/schema` diubah |
| `npm run db:migrate`  | Terapkan migrasi                                              |
| `npm run db:seed`     | **Hapus semua data** lalu isi data contoh                     |

**Produksi** (server Citius, PRD §13.1): `docker compose --profile prod --profile wa up -d --build` menjalankan
`postgres`, migrasi otomatis, `app` (port 3000), `worker`, `waha`. Pasang reverse proxy HTTPS (Nginx/Caddy) ke
port 3000, isi `.env` (APP_URL = domain publik, BETTER_AUTH_URL, secret, `ANDROID_CERT_SHA256` untuk App Links).

### Backend singkat

| Bagian | Lokasi |
| --- | --- |
| Skema database (PRD §14) | `src/server/db/schema/*.ts`, migrasi di `drizzle/` |
| Auth & sesi 90 hari | `src/server/auth.ts`, `src/app/api/auth/[...all]` |
| Sesi + izin (RBAC) di server | `src/server/dal.ts`, `src/server/access.ts`, `src/lib/rbac.ts`, penjaga layar `src/server/screen.ts` |
| Aturan bisnis (status, SLA, ruang lingkup CR, kredit, release, import, laporan) | `src/server/services/*.ts` |
| Server Action | `src/app/actions/*.ts` |
| Notifikasi (in-app, WA outbox, webhook) & template ID/EN | `src/server/notify.ts`, `src/server/notify-templates.ts` |
| Job latar (SLA, reminder, auto-close, digest, kredit) | `src/server/jobs.ts`, `src/worker/index.ts` |
| Export Excel/PDF, PDF Release | `src/app/api/export`, `src/server/pdf/documents.tsx` |
| API publik v1 (API key) + OpenAPI | `src/app/api/v1/*`, `/api/docs` |
| Link WA (`/t/…`, `/rilis/…`, `/board?card=`) | `src/app/(links)/*`, `src/proxy.ts` |
| Bahasa Indonesia & Inggris (next-intl) | `src/i18n/*`, katalog `messages/{id,en}/<namespace>.json`, panduan `docs/INTEGRATION.md` §7 |

**Bahasa:** toggle **ID / EN** di topbar, halaman login, dan halaman Akun. Pilihan disimpan di akun user (juga
dipakai untuk bahasa pesan WhatsApp) dan di cookie sebelum login. Export Excel/PDF, PDF Release Doc, serta
pesan galat server ikut bahasa user. `npx tsx --test tests/i18n.test.ts` memastikan setiap kunci tersedia di kedua bahasa.

Saat proyek dibuka, VS Code akan menyarankan ekstensi **Tailwind CSS IntelliSense**. Pasang ekstensi
ini supaya autocomplete dan preview warna token (`bg-primary`, `text-ink-2`, ...) muncul.

## 2. Struktur

```
src/
  app/
    layout.tsx            # font Inter (next/font) + globals.css
    globals.css           # design token (warna, radius) -> utilitas Tailwind
    page.tsx              # → beranda sesuai peran / login
    (customer)/<kode>/    # C-D01…C-D12 - layout.tsx: sidebar customer (sticky, tetap terpasang)
    (team)/<kode>/        # T-D01…T-D14 - layout.tsx: sidebar tim
    (mobile)/<kode>/      # C-M, T-M, SA-M - layout.tsx: bingkai ponsel / layar penuh
    (patterns)/p-0x/      # spesifikasi pola P-01…P-05 (hanya pengembangan, seperti /layar)
    (screens)/c-d00/      # mockup login desktop (login nyata: /login)
  screens/
    customer-desktop/     # C-D00 … C-D12
    tim-desktop/          # T-D01 … T-D14
    customer-mobile/      # C-M00 … C-M18
    tim-mobile/           # T-M01 … T-M17b
    superadmin-mobile/    # SA-M00 … SA-M18
    popup/                # P-01 … P-05 (papan dialog, toast, empty/loading/error state)
  components/
    layout/CustomerSidebar.tsx   # sidebar customer desktop (menu aktif dari rute)
    layout/TimSidebar.tsx        # sidebar tim desktop (menu aktif dari rute)
    layout/DesktopTopbar.tsx     # topbar desktop: judul/remah roti, cari global, ID/EN, lonceng, `actions`
    layout/MobileTabBar.tsx      # CustomerTabBar / TimTabBar (prop `active`)
    layout/StatusBar.tsx         # status bar ponsel (hanya bingkai mockup)
    data-table/TableToolbar.tsx  # toolbar standar SEMUA tabel (PRD §12.6a)
    data-table/TablePagination.tsx # "Menampilkan x–y dari n" + « ‹ 1 2 3 … N › » (PRD §12.6e)
    TicketStatusBadge.tsx        # badge status tiket, label customer / internal (PRD §7.3)
    BackButton.tsx               # tombol kembali (router.back)
    ScreenFrame.tsx              # AppShell / DesktopFrame / MobileFrame / PageTransition (dipakai layout group)
    ui/                          # Button, Badge, Card, Field, Dialog, Switch/Checkbox/ChoiceGroup, toast
  lib/screens.ts                 # registry 101 layar (kode, judul, grup, ukuran, file)
  lib/ticket-status.ts           # status tiket internal -> label customer, warna, aturan aksi (PRD §7.3-7.4)
tools/pen-export/                # skrip konversi + HTML mentah export pen.dev
```

Nama file komponen mengikuti kode dan nama layar di mockup, misalnya
`src/screens/tim-desktop/TD10dMasterDataRoleHakAkses.tsx` untuk layar **T-D10d Master Data – Role & Hak Akses**.
Di bagian atas setiap file ada komentar berisi kode layar, halaman `.pen`, dan node id sumbernya.

## 3. Design token

Semua warna utama dari mockup dipetakan ke token di `src/app/globals.css`:

| Token                                              | Nilai                         | Contoh kelas                     |
| -------------------------------------------------- | ----------------------------- | -------------------------------- |
| `primary` / `primary-hover` / `primary-tint`       | #DC2626 / #B91C1C / #FEE2E2   | `bg-primary`, `text-primary`     |
| `ink` / `ink-soft` / `ink-2` / `ink-3`             | #111827 / #374151 / #6B7280 / #9CA3AF | `text-ink-2`             |
| `canvas` / `surface` / `panel`                     | #F9FAFB / #FFFFFF / #1F2937   | `bg-canvas`, `bg-surface`        |
| `line` / `line-2` / `line-strong`                  | #E5E7EB / #F3F4F6 / #D1D5DB   | `border-line`, `outline-line`    |
| `info`, `success`, `warning` (+ `-tint`, `-dark`)  | biru / hijau / kuning         | `bg-success-tint text-success-dark` |
| `danger-dark`, `purple(-tint)`, `teal`, `navy`     |                               | `bg-purple-tint`                 |

Untuk mengganti tema, ubah nilainya di `:root`. Warna yang jarang dipakai masih ditulis sebagai
hex arbitrer (mis. `bg-[#0F766E]`).

Catatan teknis:

- `line-height` dasar diset `normal` (seperti di pen.dev), bukan 1.5 bawaan Tailwind.
- Border "inside" dari pen.dev diterjemahkan menjadi `outline` + `outline-offset` negatif. Hasilnya
  identik dengan desain dan tidak menggeser layout.

## 4. Aturan yang wajib diikuti (PRD v1.5)

- **Topbar desktop** selalu lewat `<DesktopTopbar>`; jangan menyalin markup topbar ke layar baru.
- **Setiap tabel** memakai `<TableToolbar>` + `<TablePagination>` (urutan Kolom · Excel · PDF · Print ·
  Show rows · Refresh · aksi khusus · Cari). Aksi baris hanya di kolom **Aksi kanan** (tanpa "Lihat cepat").
- **Status tiket** diambil dari `lib/ticket-status.ts`; customer melihat label sederhana, tim melihat enum.
  Contoh tabel berbasis data: `C-D03` (kolom customer PRD §7.7 no. 1–9 & 11–14, kolom Aksi menempel).
- Halaman/laporan/export **customer tidak boleh** menampilkan Status Respon, waktu respon awal, SLA,
  Analisis Developer, Kanban, atau komentar internal.
- Kredit hanya **Total · Terpakai · Tersedia**; menyetujui ruang lingkup tidak mengurangi apa pun, mandays dari
  developer saat CR masuk Under Development dicatat `ALLOCATE` (Tersedia tetap), potong saat Release dipublish /
  Tutup CR (`CONSUME`).
- Ruang lingkup CR ada **di dalam tiket CR** (satu versi aktif per tiket, terkunci untuk DSSP sejak Under
  Development); satu tiket hanya di **satu Release**.

### Interaksi & responsif (komponen siap pakai)

| Kebutuhan | Pakai |
| --- | --- |
| Dialog konfirmasi / sheet aksi | `<ConfirmButton spec={{ title, reason, ack, confirm }} onConfirm={…}>` (`components/app/confirm-dialog.tsx`) - alasan wajib ≥ 10 karakter, checklist, tombol nonaktif sampai valid |
| Notifikasi singkat | `toast("Judul", { description })` atau `<ToastButton message="…">` (`components/ui/toast.tsx`) |
| Saklar, centang, chip pilihan | `<Switch>`, `<Checkbox>`, `<ChoiceGroup>` + `<button data-choice>` (`components/ui/controls.tsx`) |
| Tombol | `<Button variant size icon loading href>` - varian primary, secondary, soft, success, ghost; ukuran sm, md, lg / `buttonClass()` (`components/ui/button.tsx`) |
| Pill status, kartu, input | `<Badge tone dot>`, `<Card>`/`<CardHeader>`, `<TextField>`/`<SelectField>`/`<TextAreaField>` - ukuran khusus lewat `className` (digabung `cn()`) |
| Dropdown | `<Popover trigger={…}>` |
| Sidebar | Diciutkan (Ctrl+B / tombol) di ≥ 1024px, jadi drawer di < 1024px; status di `<html data-sidebar / data-drawer>` + varian CSS `sb-collapsed:` / `drawer-open:` |
| Tabel lebar | Baris di dalam `<div data-table-scroll className="w-full overflow-x-auto">` agar menggulir di dalam kartu |
| HP | Layar desktop di layar < 768px pindah otomatis ke padanan mobile (`lib/screen-pairs.ts`); `?view=desktop` untuk memaksa versi desktop |

Transisi antarhalaman memakai React `<ViewTransition>` (`template.tsx` tiap group → `PageTransition`), efek hover/tekan/fokus
global ada di `globals.css`, dan semua animasi menghormati `prefers-reduced-motion`.

> Catatan dev: bila kelas Tailwind baru tidak muncul setelah file diubah dari luar editor (mis. disinkron),
> hentikan `npm run dev`, hapus folder `.next`, lalu jalankan lagi.

## 5. Status refactor dari export mockup

1. **Layout aplikasi** ✔ - sidebar di `layout.tsx` route group `(customer)`/`(team)` (sticky, tetap terpasang
   antarhalaman, menu aktif dari rute); bingkai ponsel & `StatusBar` hanya di mode mockup
   (`NEXT_PUBLIC_DEVICE_FRAME=false` di produksi = layar penuh + safe-area).
2. **Komponen UI berulang** ✔ - `src/components/ui/` (Button, Badge, Card, Field, Dialog, controls, toast) +
   `components/data-table/*` (tabel standar) + `components/app/confirm-dialog.tsx`.
3. **Responsif** ✔ - lebar mengikuti jendela (`w-full max-w-*`); tabel lebar menggulir di dalam kartu. Pasangan
   desktop/mobile **tidak** digabung: PRD §12.7 mewajibkan pindah otomatis ke layar mobile padanannya.
4. **Data & API** ✔ - lihat `docs/INTEGRATION.md`.
5. **Form & interaksi** ✔ - semua tombol/input tersambung ke Server Action (validasi zod di service); yang tersisa
   tampilan saja hanya spesifikasi pola P-01…P-05.

## 6. Aplikasi Android (Capacitor, PRD §13.2 Opsi A)

APK memuat web app yang sudah ter-deploy (`server.url`), jadi setiap update website langsung berlaku di aplikasi
tanpa rilis ulang APK. Proyek Android ada di `android/`, konfigurasi di `capacitor.config.ts`.

| Fitur | Implementasi |
| --- | --- |
| Penanda aplikasi | User-agent `CitiusPMS-App/1.0` → server tidak menawarkan install APK di dalam aplikasi (§10.5) |
| Link WA → aplikasi | App Links `autoVerify` untuk `https://<host>/t/…`, `/rilis/…`, `/board`, `/tugas`, `/tiket` + `/.well-known/assetlinks.json` (env `ANDROID_CERT_SHA256`) |
| Di dalam aplikasi | `src/components/app/NativeBridge.tsx`: `appUrlOpen` → pindah halaman, tombol Back Android, status bar, splash |
| Kamera | Kotak balasan tiket memakai `@capacitor/camera` di aplikasi (browser: input `capture`) |
| Offline | `offline.html` lokal "Tidak ada koneksi - coba lagi" (`server.errorPath`) |
| Unduh APK | `/download/pms.apk` = `public/download/pms.apk` (tidak di-commit) |

**Build lewat Android Studio**

1. Sinkronkan proyek (menulis URL server & halaman lokal, lalu `cap sync android`):
   ```powershell
   npm run cap:sync                                  # produksi: https://pms.fajarsodiq.com
   $env:CAP_SERVER_URL="http://10.0.2.2:3005"; npm run cap:sync   # uji di emulator → dev server Docker (port 3005)
   ```
   Ulangi setiap kali `capacitor.config.ts`, plugin Capacitor, atau URL server berubah.
2. Buka `android/` di Android Studio (`npx cap open android`).
3. **Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle JDK** = JDK **17–21**
   (mis. `jbr-21`; JDK 25 bawaan Android Studio belum didukung Gradle 8.14.3). Jangan terima saran Android Studio menaikkan Gradle ke 9.x: AGP 8.13 (Capacitor 8) gagal dengan
   `InternalProblems` di Gradle 9.7.
4. **Build → Generate Signed App Bundle / APK…** atau pilih varian `release` lalu **Build → Build APK(s)**.
   Varian release otomatis ditandatangani dengan `android/keystore.properties` + `android/keystore/*.jks`
   (keduanya **tidak** di-commit - simpan cadangannya di tempat aman; kehilangan keystore = APK baru tidak bisa
   meng-update APK lama).
5. Salin `android/app/build/outputs/apk/release/app-release.apk` → `public/download/pms.apk`, lalu deploy ulang
   web (`docker compose --profile prod up -d --build`). Perbarui versi di Pengaturan → Umum (`apkVersion`).

Properti Gradle opsional (`-P…` atau `android/gradle.properties`): `PMS_HOST` (host App Links, default
`pms.fajarsodiq.com`), `PMS_VERSION` (versionName, default `1.0.0`), `PMS_BUILD` (versionCode, naikkan setiap rilis).
Atau dari terminal: `npm run apk:build` (sync + Gradle + salin ke `public/download/pms.apk`).

> **Sidik jari sertifikat**: `ANDROID_CERT_SHA256` di `.env` server harus sama dengan sertifikat penandatangan APK
> (`keytool -list -v -keystore android/keystore/pms-release.jks -alias citius-pms` → SHA256). Bila memakai keystore
> lain, perbarui nilainya; bila tidak cocok, link WA tetap terbuka di browser (App Links gagal diverifikasi).

## 7. Membuat ulang dari mockup

Kalau desain di pen.dev berubah, export ulang layar ke `tools/pen-export/html/<nodeId>.html`
(format *html-tailwind*), lalu jalankan:

```powershell
python tools/pen-export/convert.py tools/pen-export/html tools/pen-export/proto-hotspots.json tools/pen-export/map.json .
```

> Perintah ini **menimpa** `src/screens/` dan membuat route di `src/app/(screens)/`. Jangan pakai lagi - layar
> sudah direfactor manual dan route dipindah ke group `(customer)`, `(team)`, `(mobile)`. Untuk perubahan setelah itu, salin potongan JSX yang perlu saja.

`map.json` berisi aturan link antarlayar (sama dengan prototype). `proto-hotspots.json` berisi
daftar layar dan elemen yang bisa diklik.

---

Sumber desain: `design-mockup-dssp.pen` · PRD: `PRD-Project-Management-System-DSSP.md` (v1.5) ·
Prototype klik: folder `prototype/`.
