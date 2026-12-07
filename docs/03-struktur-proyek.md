# 03 · Struktur Proyek

Peta folder repo, cara membaca nama layar (kode PRD ↔ file ↔ rute), dan di mana menaruh kode baru.

## Daftar isi

1. [Tingkat atas](#1-tingkat-atas)
2. [Isi `src/`](#2-isi-src)
3. [Kode layar ↔ file ↔ rute](#3-kode-layar--file--rute)
4. [Registry layar & padanan desktop/mobile](#4-registry-layar--padanan-desktopmobile)
5. [Di mana menambah kode baru](#5-di-mana-menambah-kode-baru)

---

## 1. Tingkat atas

```
citius-pms-web/
├── AGENTS.md                     # aturan untuk agen AI: Next 16.5 berbeda dari versi lama (blok ditulis ulang `next dev`)
├── PRD-Project-Management-System-DSSP.md   # PRD v1.5 - sumber aturan bisnis (dirujuk sebagai "PRD §x.y" di kode)
├── README.md                     # ringkasan cepat: menjalankan, design token, aturan UI wajib, Android
├── docs/                         # dokumentasi developer (Anda di sini) + INTEGRATION.md
├── src/                          # seluruh kode aplikasi (lihat bagian 2)
├── messages/{id,en}/*.json       # katalog terjemahan next-intl, satu file per namespace (layar/komponen)
├── drizzle/                      # migrasi SQL hasil drizzle-kit + meta/ (snapshot & _journal.json)
├── tests/                        # tes node:test - flows, acceptance (PRD §16), i18n + support/ (stub runtime Next)
├── public/                       # file statis; public/download/pms.apk = APK (tidak di-commit)
├── scripts/                      # cap-sync.mjs, apk-build.mjs (build Android)
├── android/                      # proyek Android Studio (Capacitor 8) - lihat 12-android.md
├── capacitor/www/                # halaman lokal APK (index.html, offline.html) - DIBUAT `npm run cap:sync`, di-ignore
├── capacitor.config.ts           # konfigurasi Capacitor (server.url, splash, status bar)
├── tools/pen-export/             # skrip konversi mockup pen.dev → TSX (riwayat; jangan dijalankan ulang, lihat README §7)
├── storage/                      # lampiran saat dev (STORAGE_DIR default), di-ignore
├── Dockerfile                    # satu image untuk app & worker (node:24-alpine)
├── docker-compose.yml            # postgres + profil dev / prod (migrate, app, worker) / wa (waha)
├── .dockerignore                 # mengecualikan node_modules, .next, .env, storage, tests, android, capacitor, scripts, *.md
├── drizzle.config.ts             # drizzle-kit: skema src/server/db/schema/index.ts → ./drizzle, casing snake_case
├── next.config.ts                # plugin next-intl, serverExternalPackages, bodySizeLimit 12mb, polling dev opsional
├── postcss.config.mjs            # @tailwindcss/postcss (Tailwind v4, tanpa tailwind.config)
├── tsconfig.json                 # strict, alias `@/*` → `./src/*`
├── .env.example                  # templat .env (lihat 02-setup-dan-menjalankan.md)
└── .vscode/                      # rekomendasi ekstensi & setting Tailwind IntelliSense
```

Tidak ada di repo (dirujuk README sebagai sumber): file desain `design-mockup-dssp.pen` dan folder `prototype/`.

## 2. Isi `src/`

```
src/
├── proxy.ts                      # Next 16 "proxy" (pengganti middleware): cek cookie optimistis + tawaran install APK
├── app/                          # App Router
│   ├── layout.tsx                # root: font Inter, NextIntlClientProvider, <NativeBridge/>
│   ├── page.tsx                  # "/" → beranda sesuai peran & perangkat
│   ├── globals.css               # design token Tailwind v4 (@theme), animasi, varian sb-collapsed:/drawer-open:
│   ├── login/page.tsx            # login sungguhan (C-D00 desktop / C-M01 HP)
│   ├── layar/page.tsx            # galeri 101 layar - dev saja
│   ├── (customer)/c-dNN/         # layar Customer desktop + layout.tsx (sidebar) + template.tsx (transisi)
│   ├── (team)/t-dNN[x]/          # layar Tim desktop (termasuk Master Data, Pengaturan, Audit Log)
│   ├── (mobile)/{c-m,t-m,sa-m}NN/ # semua layar mobile (Customer, Tim, Super Admin)
│   ├── (links)/                  # tujuan link WA: t/[slug], rilis/[version], board, tugas, tiket
│   ├── (patterns)/p-0N/          # spesifikasi pola UI P-01…P-05 - dev saja
│   ├── (screens)/c-d00/          # mockup login desktop
│   ├── .well-known/assetlinks.json/route.ts   # Android App Links
│   ├── actions/                  # Server Action: tickets.ts, work.ts, admin.ts, docs.ts, team.ts
│   └── api/                      # Route Handler: auth/[...all], files, export/[table], import,
│                                 #   releases/[id]/pdf, docs (OpenAPI), v1/*
├── screens/                      # TAMPILAN tiap layar (props in, JSX out) - satu file per kode layar
│   ├── customer-desktop/         # CD00…CD12
│   ├── tim-desktop/              # TD01…TD14 (+ TD09a, TD10b-d, TD11b/d-i; TD07, TD07a, TD11c dihapus di v1.7)
│   ├── customer-mobile/          # CM00…CM18
│   ├── tim-mobile/               # TM01…TM17b
│   ├── superadmin-mobile/        # SAM00…SAM18
│   └── popup/                    # P01…P05
├── components/
│   ├── ui/                       # primitif: button, badge, card, field, controls, dialog, overlay, toast
│   ├── app/                      # app-context (useApp/useCan), use-action, confirm-dialog, login-form, NativeBridge
│   ├── layout/                   # CustomerSidebar, TimSidebar, DesktopTopbar, TopbarControls, MobileTabBar, StatusBar
│   ├── data-table/               # TableToolbar, TablePagination, SortHeader, search (standar tabel PRD §12.6)
│   ├── dialogs/                  # DialogTrigger + registry (dialog berdasarkan nama)
│   ├── tickets/                  # ReplyBox (lampiran + kamera), TicketThread, TicketStepper, CustomerActionCard, mentions
│   ├── create-ticket/            # halaman Buat Tiket (desktop & mobile) + hook use-create-ticket
│   ├── board/                    # Kanban (dnd-kit), CardModal, filter, tampilan List
│   ├── customer/, customer-mobile/   # komponen khusus layar customer (install-offer.tsx = C-M12)
│   ├── team/, team-mobile/       # komponen khusus layar tim
│   ├── docs/                     # Release editor, kredit, laporan, audit (layar dokumen tim)
│   ├── admin/, sa/               # Master Data & Pengaturan (desktop: admin/, Super Admin mobile: sa/)
│   ├── ScreenFrame.tsx           # AppShell (sesi + badge), DesktopFrame, MobileFrame, PageTransition, MobileScroll
│   ├── DeviceSwitch.tsx          # pindah otomatis desktop → mobile di layar < 768px
│   └── TicketStatusBadge.tsx, BackButton.tsx, GalleryLink.tsx
├── lib/                          # aman diimpor client & server (tanpa akses DB)
│   ├── rbac.ts                   # fitur, izin, matriks default per role, batas aman customer
│   ├── settings-schema.ts        # skema zod + default Pengaturan
│   ├── ticket-status.ts          # status internal → label customer, warna, aturan aksi
│   ├── labels.ts                 # label & format (WIB, mandays), ticketSlug/ticketFromSlug
│   ├── screens.ts                # registry 101 layar (dihasilkan skrip konversi)
│   ├── screen-pairs.ts           # padanan desktop ↔ mobile
│   ├── device-frame.ts           # NEXT_PUBLIC_DEVICE_FRAME
│   ├── action-result.ts          # tipe ActionResult
│   └── cn.ts                     # gabung kelas Tailwind (tailwind-merge)
├── i18n/                         # next-intl: request.ts, config.ts, messages.ts, metadata.ts (judul tab),
│                                 #   labels(-server).ts, format.ts, server-errors.ts, system-text.ts, export-terms.ts
├── server/                       # KODE SERVER
│   ├── db/                       # index.ts (koneksi), schema/*.ts, migrate.ts, seed.ts
│   ├── services/                 # aturan bisnis per domain (lihat tabel di bawah)
│   ├── auth.ts                   # Better Auth
│   ├── dal.ts                    # getViewer / requireViewer / requireViewerPage / requireAccess
│   ├── access.ts                 # Viewer, loadViewer, can, requirePermission, isCustomer, actorOf
│   ├── screen.ts                 # requireScreen, homeFor, isMobileRequest, androidInstallOffer, sessionOf
│   ├── action.ts                 # run() - pembungkus Server Action
│   ├── http.ts                   # handle() - pembungkus Route Handler, fileResponse, stampName
│   ├── errors.ts                 # AppError, Unauthorized/Forbidden/NotFound/ConflictError, assert
│   ├── audit.ts                  # audit(), SYSTEM_ACTOR
│   ├── notify.ts                 # notify(), links, emitWebhook, WEBHOOK_EVENTS
│   ├── notify-templates.ts       # NOTIFY_EVENTS (template WA/in-app ID & EN)
│   ├── jobs.ts                   # fungsi job worker (outbox, webhook, SLA, harian)
│   ├── settings.ts               # getSetting / getAllSettings / updateSetting
│   ├── work-calendar.ts          # jam kerja & hari libur (menit kerja)
│   ├── exports.ts                # data export Excel/PDF per tabel
│   ├── api-v1.ts                 # authApi (API key + rate limit), apiJson
│   ├── nav.ts                    # badge navigasi
│   ├── params.ts                 # parsing searchParams
│   └── pdf/documents.tsx         # PDF tabel & Release (@react-pdf/renderer)
└── worker/index.ts               # entry point worker pg-boss
```

### Service (`src/server/services/`)

| File | Domain |
|---|---|
| `tickets.ts`, `ticket-core.ts`, `ticket-query.ts` | Siklus hidup tiket, transisi status, query daftar & detail |
| `detect.ts` | Deteksi modul & jenis dari teks (kata kunci) |
| `cr.ts` | Batalkan / Tutup / Ubah Permintaan CR |
| `sla.ts` | Timer SLA |
| `board.ts` | Kanban & kartu |
| `scope.ts` | Ruang lingkup CR di dalam tiket: versi, ajukan, keputusan DSSP, edit tim, mandays developer, sengketa, pengingat (pengganti `mou.ts`, PRD v1.7) |
| `credit.ts`, `release.ts` | Ledger kredit per tiket, release |
| `import.ts` | Import tiket Excel |
| `reports.ts` | Laporan bulanan, laporan tim SLA, Tugas Saya |
| `admin.ts`, `account.ts` | Master data, role, template WA, audit log; akun & preferensi user |
| `integrations.ts` | API key, webhook, status WAHA, log outbox |
| `files.ts` | Lampiran (disk) |
| `*-extra.ts` | Query baca tambahan khusus layar (customer, customer-mobile, team, team-mobile, docs, admin, sa, create-ticket) - tanpa aturan bisnis |

Detail per domain: [06-alur-bisnis.md](06-alur-bisnis.md), [04-database.md](04-database.md).

## 3. Kode layar ↔ file ↔ rute

Setiap layar mockup punya kode PRD (§12.4). Format: `<persona>-<perangkat><nomor>[huruf]`.

| Bagian | Arti |
|---|---|
| `C` / `T` / `SA` / `P` | Customer / Tim Citius / Super Admin / Pola (pop-up & state) |
| `D` / `M` | Desktop / Mobile |
| `NN` + huruf opsional | Nomor layar; huruf = sub-layar (mis. `T-D10b`, `T-D11i`, `T-M17b`) |

Satu kode diturunkan secara konsisten ke banyak tempat:

| Kode | Rute | Page | File tampilan | Namespace i18n | Kunci judul tab |
|---|---|---|---|---|---|
| `C-D03` | `/c-d03` | [`src/app/(customer)/c-d03/page.tsx`](<../src/app/(customer)/c-d03/page.tsx>) | `src/screens/customer-desktop/CD03DaftarTiketTabelStandar.tsx` | `CD03` | `meta["C-D03"]` |
| `T-D10d` | `/t-d10d` | `src/app/(team)/t-d10d/page.tsx` | `src/screens/tim-desktop/TD10dMasterDataRoleHakAkses.tsx` | `TD10d` | `meta["T-D10d"]` |
| `C-M12` | `/c-m12` | [`src/app/(mobile)/c-m12/page.tsx`](<../src/app/(mobile)/c-m12/page.tsx>) | `src/screens/customer-mobile/CM12TawaranInstallAppDariLinkWA.tsx` | `CM12` | `meta["C-M12"]` |
| `T-M17b` | `/t-m17b` | `src/app/(mobile)/t-m17b/page.tsx` | `src/screens/tim-mobile/TM17bDetailTiketSheetTindakanL1.tsx` | (memakai katalog bersama) | `meta["T-M17b"]` |
| `SA-M07` | `/sa-m07` | `src/app/(mobile)/sa-m07/page.tsx` | `src/screens/superadmin-mobile/SAM07PengaturanSLA.tsx` | `SAM07` | `meta["SA-M07"]` |

Aturan penamaan:

- **Rute** = kode huruf kecil (`C-D03` → `/c-d03`). `requireScreen()` juga membentuk path redirect dengan `code.toLowerCase()`.
- **Folder route group**: `C-D*` → `(customer)`, `T-D*` → `(team)`, semua `*-M*` → `(mobile)`.
- **File tampilan** = kode tanpa tanda hubung + judul layar PascalCase Bahasa Indonesia, mis. `TD10dMasterDataRoleHakAkses.tsx`.
  Komponen di-`export default` dengan nama yang sama; bila tipe props diekspor, namanya `<KodeTanpaHubung>Props` (mis. `CD03Props`).
- Di atas setiap file tampilan ada komentar: kode & nama layar, sumber mockup (`design-mockup-dssp.pen › halaman (node id)`),
  dan sumber data/PRD.
- **Namespace i18n** layar = kode tanpa tanda hubung (`CD03`, `TM17b`, `SAM07`), file `messages/{id,en}/<Namespace>.json`.
  Tidak semua layar punya file sendiri; sebagian memakai katalog bersama (`customer`, `customerMobile`, `team`, `teamMobile`,
  `sa`, `admin`, `docs`, ...).
- **Judul tab**: `export const generateMetadata = screenMetadata("C-D03")` ([metadata.ts](../src/i18n/metadata.ts)) membaca
  katalog `meta` dengan kunci kode layar.
- **Izin layar**: entri `SCREEN_FEATURE["C-D03"] = "tickets"` di [screen.ts](../src/server/screen.ts).

## 4. Registry layar & padanan desktop/mobile

| File | Isi | Dipakai oleh |
|---|---|---|
| [src/lib/screens.ts](../src/lib/screens.ts) | `SCREENS`: 101 entri `{ code, title, group, href, kind, width, height, file }` + `GROUP_LABEL` | Galeri `/layar` (dev). File ini awalnya dihasilkan skrip konversi - edit manual bila menambah layar |
| [src/lib/screen-pairs.ts](../src/lib/screen-pairs.ts) | `DESKTOP_TO_MOBILE` (path → path) dan `MOBILE_TO_DESKTOP` (kebalikan + layar mobile tambahan, mis. `/c-m04`, `/c-m05` → `/c-d02`) | `DeviceSwitch` (pindah otomatis < 768px & tombol versi desktop/mobile) |
| [src/server/screen.ts](../src/server/screen.ts) | `SCREEN_FEATURE` (kode → fitur RBAC), `AUDIENCE` (prefix → audience) | `requireScreen()` |
| Sidebar `ACTIVE_BY_PATH` ([CustomerSidebar.tsx](../src/components/layout/CustomerSidebar.tsx)) / `activeOf` ([TimSidebar.tsx](../src/components/layout/TimSidebar.tsx)) | Path → menu aktif | Sorotan menu desktop |

## 5. Di mana menambah kode baru

### Layar baru

1. **Tampilan**: `src/screens/<grup>/<Kode><NamaLayar>.tsx` - terima data lewat props, teks via `useTranslations("<Namespace>")`.
   Layar desktop mengembalikan fragmen `<><DesktopTopbar …/>…</>` (sidebar sudah di layout group).
2. **Rute**: `src/app/(<group>)/<kode>/page.tsx`:
   ```tsx
   export const generateMetadata = screenMetadata("T-D15");
   export default async function Page({ searchParams }: { searchParams: SearchParams }) {
     const v = await requireScreen("T-D15");
     const data = await someService(v, /* … */);
     return <Screen {...data} canExport={can(v, "reports", "export")} />;
   }
   ```
3. **Izin**: tambahkan `"T-D15": "<feature>"` di `SCREEN_FEATURE` ([screen.ts](../src/server/screen.ts)).
4. **i18n**: `messages/id/<Namespace>.json` + `messages/en/<Namespace>.json` (kunci identik) dan judul di `messages/{id,en}/meta.json`.
5. **Navigasi**: menu sidebar / tab bar (+ `ACTIVE_BY_PATH`/`activeOf`), padanan di `screen-pairs.ts`, entri di `screens.ts`.
6. Verifikasi: `npm run typecheck`, `npx tsx --test tests/i18n.test.ts`.

Panduan lengkap komponen & pola: [09-frontend.md](09-frontend.md), [INTEGRATION.md](INTEGRATION.md).

### Service / aturan bisnis baru

- Tambahkan fungsi di service domain yang sesuai di `src/server/services/`. Pola: `(v: Viewer, input)` → `requirePermission`
  → validasi (zod / `assert`) → `db.transaction(async (tx) => { …; await audit(tx, actorOf(v), …); await notify(tx, …) })`.
- Pesan galat ditulis Bahasa Indonesia via `AppError`/`assert`, lalu **tambahkan terjemahannya** di
  [server-errors.ts](../src/i18n/server-errors.ts).
- Jangan impor `server-only` di service yang dipakai worker/seed/tes. Query baca khusus satu layar boleh di `*-extra.ts`.

### Server Action baru

Tambahkan ke file area yang cocok di `src/app/actions/` (`tickets.ts` tiket & Buat Tiket, `work.ts` board/ruang lingkup CR/kredit/release,
`admin.ts` akun/master data/pengaturan/integrasi, `docs.ts` & `team.ts` pelengkap layar tim):

```ts
export async function doSomethingAction(id: number, reason: string) {
  return run(async () => S.doSomething(await requireViewer(), id, reason));
}
```

Di client: `useAction(doSomethingAction, { success: t("done") })` ([use-action.ts](../src/components/app/use-action.ts)).

### Route Handler baru

`src/app/api/<nama>/route.ts`, bungkus dengan `handle()`, auth `requireViewer()`. Ingat proxy mengembalikan 401 untuk
`/api/*` tanpa cookie kecuali path di daftar `PUBLIC` ([proxy.ts](../src/proxy.ts)). API publik: [08-api-dan-webhook.md](08-api-dan-webhook.md).

### Katalog terjemahan baru

File baru di **kedua** folder `messages/id/` dan `messages/en/` dengan nama = namespace. Katalog bersama (`common`, `nav`,
`topbar`, `table`, `dialog`, `time`, `auth`, `enums`, `tickets`) jangan diubah tanpa koordinasi. Detail: [10-i18n.md](10-i18n.md).

### Lainnya

Kolom DB, izin/fitur RBAC, event notifikasi, pengaturan, dan tabel export punya resep sendiri di
[14-konvensi-dan-kontribusi.md](14-konvensi-dan-kontribusi.md#6-resep-menambah-fitur).
