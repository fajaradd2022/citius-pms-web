# 14 · Konvensi & Kontribusi

Gaya kode yang **benar-benar dipakai** di repo ini, checklist sebelum PR, dan resep untuk perubahan yang paling sering:
kolom DB, izin/fitur, event notifikasi, pengaturan, dan tabel export.

## Daftar isi

1. [Prinsip umum](#1-prinsip-umum)
2. [Konvensi kode server](#2-konvensi-kode-server)
3. [Konvensi kode UI](#3-konvensi-kode-ui)
4. [Git: commit, line ending, file yang tidak di-commit](#4-git-commit-line-ending-file-yang-tidak-di-commit)
5. [Checklist PR / review](#5-checklist-pr--review)
6. [Resep menambah fitur](#6-resep-menambah-fitur)

---

## 1. Prinsip umum

- **PRD adalah sumber aturan.** Rujuk pasal PRD di komentar (`PRD §7.5`, `§12.6`) - pola ini dipakai di hampir semua file
  dan memudahkan review terhadap spesifikasi.
- **Bahasa:** komentar, pesan commit, pesan galat service, dan teks sumber katalog ditulis **Bahasa Indonesia**; istilah
  teknis tetap Inggris (Server Action, outbox, soft delete, ...). Identifier kode berbahasa Inggris (`createTicket`,
  `requireViewer`), kecuali nama layar/file tampilan yang mengikuti judul mockup (`CD03DaftarTiketTabelStandar`).
- **Komentar menjelaskan *kenapa*.** Gunakan JSDoc `/** … */` di atas fungsi/ekspor; jelaskan aturan bisnis dan jebakan
  (contoh: `outer()` di [db/index.ts](../src/server/db/index.ts) menjelaskan bug subquery Drizzle).
- **Next.js 16.5** - baca [AGENTS.md](../AGENTS.md) dan `node_modules/next/dist/docs/` sebelum memakai API Next.
  Contoh perbedaan yang sudah dipakai: `src/proxy.ts` (bukan `middleware.ts`), `params`/`searchParams` berupa `Promise`,
  `<ViewTransition>` React, output dev di `.next/dev`.
- **TypeScript strict**, alias `@/*` → `src/*`. Tidak ada ESLint/Prettier yang dikonfigurasi di repo; ikuti gaya file sekitar
  (2 spasi, double quote, titik koma, baris panjang dibolehkan).

## 2. Konvensi kode server

### 2.1 `server-only`

| Modul | Impor `server-only`? | Alasan |
|---|---|---|
| `dal.ts`, `screen.ts`, `action.ts`, `http.ts`, `exports.ts`, `api-v1.ts`, `nav.ts`, `params.ts`, `i18n/labels-server.ts`, service `*-extra.ts` | **Ya** | Hanya dipakai di dalam Next (pakai `headers()`, `next-intl/server`, dll.) |
| Service inti (`tickets.ts`, `scope.ts`, `credit.ts`, `board.ts`, `admin.ts`, ...), `access.ts`, `notify.ts`, `settings.ts`, `audit.ts`, `jobs.ts`, `db/*` | **Tidak** | Diimpor juga oleh worker, `seed.ts`, dan tes yang berjalan dengan `tsx` di luar Next |

Tes menukar `server-only`, `next-intl/server`, dan `@/server/dal` dengan stub ([tests/support/register-stubs.ts](../tests/support/register-stubs.ts)),
tetapi worker dan seed **tidak** - jangan menambahkan impor khusus Next ke modul yang dipakai `src/server/jobs.ts` atau `seed.ts`.

### 2.2 Bentuk service

```ts
export async function doThing(v: Viewer, id: number, reason: string) {
  requirePermission(v, "tickets", "update");                       // izin di server, selalu
  assert(reason.trim().length >= 10, "Alasan minimal 10 karakter."); // pesan Indonesia, aman untuk user
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(schema.tickets).where(eq(schema.tickets.id, id));
    if (!before) throw new NotFoundError();
    const [after] = await tx.update(schema.tickets).set({ /* … */ }).where(eq(schema.tickets.id, id)).returning();
    await audit(tx, actorOf(v), { module: "Tiket", entity: "ticket", entityId: after.number, action: "update", oldValue: { … }, newValue: { … } });
    await notify(tx, "ticket_reply", { to: [{ userId: after.reporterId! }], vars: { no_tiket: after.number }, link: links.ticket(after.number) });
    return after;
  });
}
```

- Argumen pertama `Viewer` (dari `requireViewer()` / `requireScreen()` / API key / `loadViewer()` di worker).
- Izin: `requirePermission(v, feature, perm)` / `can(v, …)` dari [access.ts](../src/server/access.ts). Customer selalu
  dibatasi ke organisasinya; data internal tim tidak pernah dikembalikan ke customer.
- **Audit**: setiap perubahan status, klasifikasi, ruang lingkup CR, kredit, master data, pengaturan, role dicatat dengan
  `audit(tx, actor, { module, entity, entityId, action, oldValue, newValue })` ([audit.ts](../src/server/audit.ts)) **di
  dalam transaksi yang sama**. Audit append-only - tidak ada fungsi ubah/hapus. Job otomatis memakai `SYSTEM_ACTOR`.
- **Notifikasi & webhook** juga di dalam transaksi (`notify`, `emitWebhook`) - dikirim worker setelah commit.
- Angka aturan bisnis dari `getSetting(...)`, bukan konstanta.
- Waktu disimpan `timestamptz`; tampil WIB lewat helper format.

### 2.3 Error

Kelas di [src/server/errors.ts](../src/server/errors.ts):

| Kelas | Status | `code` |
|---|---|---|
| `AppError(message, status = 400, code = "bad_request")` | 400 | `bad_request` |
| `UnauthorizedError` | 401 | `unauthorized` |
| `ForbiddenError` | 403 | `forbidden` |
| `NotFoundError` | 404 | `not_found` |
| `ConflictError` | 409 | `conflict` |
| `assert(cond, message, status?)` | 400 | melempar `AppError` |

- Pesan ditulis Bahasa Indonesia **awam** (ditampilkan apa adanya ke user).
- `run()` ([action.ts](../src/server/action.ts)) dan `handle()` ([http.ts](../src/server/http.ts)) menerjemahkan pesan
  lewat `translateServerMessage()` ([src/i18n/server-errors.ts](../src/i18n/server-errors.ts)): kamus `EXACT` untuk pesan
  tetap, `PATTERNS` (regex) untuk pesan berisi nilai dinamis. **Setiap pesan galat baru wajib ditambahkan** di salah satunya,
  kalau tidak user berbahasa Inggris melihat teks Indonesia.
- Error tak terduga → log `[action]`/`[route]` + pesan generik; jangan bocorkan detail teknis ke user.

### 2.4 Server Action

```ts
"use server";
export async function cancelTicketAction(id: number, reason: string) {
  return run(async () => {
    await T.cancelTicket(await requireViewer(), id, reason);
  });
}
```

- Tipis: ambil viewer, panggil service, kembalikan data serializable. Tanpa logika bisnis.
- `run(fn, { revalidate: false })` untuk aksi baca/draft agar tidak memicu render ulang semua halaman.
- Nama fungsi berakhiran `Action`; dikelompokkan per area di `src/app/actions/*.ts`.

## 3. Konvensi kode UI

- **Tidak ada teks UI hardcoded.** Semua teks lewat katalog next-intl: `useTranslations("<Namespace>")` (server component
  non-async & client) atau `await getTranslations(...)`. Label enum via `useLabels()`, format tanggal/angka via `useFmt()`.
  Pengecualian yang ada: galeri dev `/layar` dan spesifikasi pola `(patterns)`. Detail: [10-i18n.md](10-i18n.md).
- **Primitif UI** di `src/components/ui/` (`Button`/`buttonClass`, `Badge`, `Card`, `TextField`/`SelectField`/`TextAreaField`,
  `Switch`/`Checkbox`/`ChoiceGroup`, `Popover`, dialog, `toast`). Ukuran khusus mockup lewat `className`, digabung dengan
  `cn()` ([src/lib/cn.ts](../src/lib/cn.ts), `tailwind-merge`) sehingga kelas belakangan menimpa yang bentrok:
  ```tsx
  <Button variant="secondary" className="w-full h-[44px]">…</Button>
  ```
- Warna lewat **design token** (`bg-primary`, `text-ink-2`, `border-line`, …) dari `src/app/globals.css`; hex arbitrer hanya
  untuk warna yang jarang dipakai. Nilai px persis dari mockup (`gap-[24px]`) memang disengaja.
- Topbar desktop selalu `<DesktopTopbar>`; setiap tabel `<TableToolbar>` + `<TablePagination>`; status tiket dari
  `lib/ticket-status.ts` - lihat aturan wajib di [README §4](../README.md#4-aturan-yang-wajib-diikuti-prd-v15).
- Tombol/menu tanpa izin **disembunyikan** (bukan disabled): kirim `can(v, …)` dari page atau `useCan()` di client.
- Aksi berisiko memakai `ConfirmButton`/`ConfirmDialog` (alasan ≥ 10 karakter, checklist) - PRD §12.8.
- Detail komponen & pola: [09-frontend.md](09-frontend.md), [INTEGRATION.md](INTEGRATION.md).

## 4. Git: commit, line ending, file yang tidak di-commit

### Gaya pesan commit

Diambil dari `git log`:

```
Mention @Nama di diskusi tiket + perbaikan tandai notifikasi dibaca

Mention
- Ketik "@" di kotak balasan: daftar orang yang boleh di-mention (...)
- Server memvalidasi ulang, menyimpan ticket_message_mentions, mengirim
  notifikasi ticket_mention (in-app + WA, WA bisa dimatikan per user)

Notifikasi dibaca
- markNotificationsRead dengan id selalu gagal (array di `= any(...)`),
  sehingga notifikasi yang dibuka tetap "belum dibaca" - diganti inArray

Co-Authored-By: ...
```

- Judul Bahasa Indonesia, ringkas, menyebut apa yang berubah (boleh `+` untuk dua hal, boleh merujuk PRD:
  `Audit kriteria penerimaan PRD §16: tes penerimaan + perbaikan`). Tanpa prefix *conventional commits*.
- Badan: daftar `- ` per perubahan, dikelompokkan dengan subjudul polos bila banyak area, dibungkus ±80 kolom,
  menjelaskan **gejala → penyebab → perbaikan** untuk bug.
- Trailer `Co-Authored-By:` bila dibuat bersama asisten AI.
- Branch fitur dari `main`, mis. `feat/backend-i18n-ui-refactor`.

### Line ending (CRLF / LF)

- File di repo tersimpan **LF** (index & working tree), tanpa `.gitattributes`.
- Di Windows dengan `core.autocrlf=true`, git memperingatkan `LF will be replaced by CRLF the next time Git touches it`.
  Agar diff tidak penuh perubahan line ending, gunakan `git config core.autocrlf input` (atau `false`) di clone ini dan
  setel editor ke LF (`"files.eol": "\n"` di VS Code).
- Skrip shell seperti `android/gradlew` **harus** LF agar bisa dijalankan di Linux/macOS/Docker.

### Jangan di-commit

`.env`, `storage/`, `public/download/*.apk`, `capacitor/www/`, `android/keystore.properties`, `android/**/*.jks`,
`android/local.properties`, `*.tsbuildinfo`, `next-env.d.ts`, `desktop.ini` - sudah di `.gitignore` / `android/.gitignore`.
Periksa `git status` sebelum `git add android/`.

`AGENTS.md`: blok `nextjs-agent-rules` ditulis ulang oleh `next dev`. Bila muncul sebagai perubahan, commit saja bersama
pekerjaan Anda agar tree tetap bersih (lihat isi file).

## 5. Checklist PR / review

Wajib:

- [ ] `npm run typecheck` bersih.
- [ ] `npm test` lulus (butuh PostgreSQL jalan; membuat DB `<db>_test` & `<db>_acceptance_test` otomatis). Lihat [11-testing.md](11-testing.md).
- [ ] Paritas katalog: `npx tsx --test tests/i18n.test.ts` (sudah termasuk di `npm test`) - setiap file & kunci `id` = `en`,
      placeholder `{…}` sama.
- [ ] Perubahan skema disertai file migrasi di `drizzle/` (SQL + `meta/`), sudah diuji `npm run db:migrate` di DB dev.
- [ ] Pesan galat baru ada di `src/i18n/server-errors.ts`; teks sistem tersimpan baru ada di `src/i18n/system-text.ts`.
- [ ] Mutasi memeriksa izin di service dan menulis audit di transaksi yang sama.
- [ ] Customer tidak menerima data internal (Status Respon, SLA, Analisis Developer, komentar internal, Kanban) - termasuk
      di export dan API v1.
- [ ] Tidak ada teks UI hardcoded; tidak ada data contoh statis di layar.

Untuk perubahan UI:

- [ ] Screenshot **desktop** dan **mobile** (padanan layar), bahasa **ID dan EN**, untuk persona yang relevan (customer/tim).
- [ ] Cek lebar 800 / 1024 / 1280 px dan 360 px (PRD §15), tabel lebar menggulir di dalam kartu.
- [ ] Cek dengan akun tanpa izin: tombol/menu tersembunyi, akses URL langsung dialihkan.

Untuk perubahan native/deploy:

- [ ] Android: ikuti [checklist rilis APK](12-android.md#11-checklist-rilis-apk).
- [ ] Env baru didokumentasikan di `.env.example` dan [02-setup-dan-menjalankan.md](02-setup-dan-menjalankan.md#2-variabel-lingkungan).

## 6. Resep menambah fitur

### Menambah kolom database

1. Ubah tabel di `src/server/db/schema/<file>.ts` (`identity.ts`, `tickets.ts`, `work.ts`, `system.ts`, enum di `enums.ts`).
   Properti ditulis camelCase; `casing: "snake_case"` ([drizzle.config.ts](../drizzle.config.ts), [db/index.ts](../src/server/db/index.ts))
   menjadikannya `snake_case` di SQL.
   ```ts
   // contoh kolom baru di pgTable("tickets", { … })
   externalRef: text().notNull().default(""),   // → kolom SQL "external_ref"
   ```
   Kolom `NOT NULL` pada tabel berisi data wajib punya `default` (atau migrasi data manual).
2. Buat migrasi:
   ```powershell
   npm run db:generate                          # → drizzle/000N_<nama-acak>.sql + drizzle/meta/*
   # atau dengan nama yang jelas:
   npx drizzle-kit generate --name tambah_kolom_x
   ```
3. Baca SQL yang dihasilkan (rename kolom bisa terbaca sebagai drop + add - drizzle-kit akan bertanya secara interaktif).
4. Terapkan: `npm run db:migrate`. Tes membuat & memigrasi DB tesnya sendiri.
5. Perbarui service/query, `seed.ts` bila data contoh perlu kolom itu, dan tes.
6. Commit skema + `drizzle/*.sql` + `drizzle/meta/*` bersama. Jangan mengedit migrasi yang sudah ter-deploy; buat migrasi baru.

Detail skema & relasi: [04-database.md](04-database.md).

### Menambah izin / fitur RBAC

Semua di [src/lib/rbac.ts](../src/lib/rbac.ts) (aman diimpor client):

1. Tambahkan kunci ke `FEATURE_KEYS` dan entri `FEATURES[key] = { label, group, applicable, hint? }`.
   `applicable` = izin yang relevan (lainnya tampil "—" dan tidak bisa dicentang).
2. Isi hak bawaan per role di `DEFAULTS` (kode huruf: `L`=view, `B`=create, `U`=update, `H`=delete, `S`=approve, `E`=export;
   argumen kedua scope `all`/`org`/`own`).
3. Bila fitur internal tim, tambahkan ke `CUSTOMER_FORBIDDEN`; bila khusus Super Admin, ke `SUPER_ADMIN_ONLY`.
4. Label: `messages/{id,en}/enums.json` → `feature.<key>` (dipakai `L.feature()`); ikon di peta `Record<FeatureKey, …>`
   [RoleEditor.tsx](../src/components/admin/RoleEditor.tsx) dan [PermissionEditor.tsx](../src/components/sa/PermissionEditor.tsx)
   (TypeScript akan menagihnya).
5. Tegakkan: `requirePermission(v, "<key>", "<perm>")` di service, `SCREEN_FEATURE` di [screen.ts](../src/server/screen.ts)
   untuk layar baru, dan visibilitas menu di sidebar/menu (`features: [...]`).
6. **Database yang sudah berjalan:** tabel `role_permissions` belum punya baris untuk fitur baru → semua role (kecuali Super
   Admin, yang role-nya terkunci dan selalu mendapat semua izin) **tidak** punya akses. `ensureSystemRoles()` hanya
   menulis matriks saat role belum ada. Setelah deploy, Super Admin memakai **Reset ke default** (`resetRoleToDefault`)
   untuk role bawaan atau mencentang manual di Role & Hak Akses. Seed (dev) langsung memakai default baru.

Detail RBAC: [05-auth-rbac.md](05-auth-rbac.md).

### Menambah event notifikasi

1. Tambahkan ke `NOTIFY_EVENTS` di [src/server/notify-templates.ts](../src/server/notify-templates.ts):
   ```ts
   ticket_reopened: {
     name: "Tiket dibuka kembali",
     optional: true,          // user boleh mematikan WA-nya di halaman Akun (OPTIONAL_EVENTS)
     id: "🔁 Tiket {no_tiket} – {judul} dibuka kembali.\n\n{link}",
     en: "🔁 Ticket {no_tiket} – {judul} was reopened.\n\n{link}",
   },
   ```
   Baris pertama = judul notifikasi in-app; variabel `{nama}`; `reminder: true` bila harus mengikuti jam kirim WA.
2. Panggil di service, di dalam transaksi: `await notify(tx, "ticket_reopened", { to, vars, link: links.ticket(no) })`.
   Penerima `{ userId }` atau `{ group: true }` (grup WA Support).
3. Label nama event di katalog (kedua bahasa) - event saat ini terdaftar di: `admin.events`, `sa.event`, `docs.account.events`,
   `customer.account.event`, `customerMobile.notifications.events`, `customerMobile.account.notifyEvents`,
   `teamMobile.notifEvents`. Ikon opsional di `EVENT_STYLE` ([TopbarControls.tsx](../src/components/layout/TopbarControls.tsx))
   dan [customer-mobile/notifications.tsx](../src/components/customer-mobile/notifications.tsx).
4. Database: tidak perlu migrasi. Bila belum ada baris `wa_templates` untuk event itu, `templatesFor()` memakai teks default
   dari kode; editor template (Master Data → Template WA) sudah menampilkan semua event di `NOTIFY_EVENTS`. Seed mengisi baris
   untuk semua event.
5. Uji di worker dry-run (`[WA dry-run] …`) dan lonceng in-app, dalam ID & EN.

Detail: [07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md).

### Menambah pengaturan

1. Tambahkan field di grup yang sesuai pada `settingsSchema` **dan** nilainya di `DEFAULT_SETTINGS`
   ([src/lib/settings-schema.ts](../src/lib/settings-schema.ts)). Grup baru = kunci baru di kedua objek (`SETTINGS_KEYS`
   mengikuti otomatis).
2. Tidak perlu migrasi: `getSetting()` ([settings.ts](../src/server/settings.ts)) menggabungkan nilai tersimpan di atas
   default, jadi baris lama otomatis mendapat field baru.
3. Pakai di service: `const s = await getSetting("<grup>"); s.<field>`.
4. Form: desktop di `src/components/admin/*Form.tsx` / `GeneralAiForms.tsx`, mobile Super Admin di
   [src/components/sa/SettingsForms.tsx](../src/components/sa/SettingsForms.tsx); simpan lewat
   `updateSettingAction(key, value)` - validasi zod & audit (nilai lama → baru) otomatis di `updateSetting()`.
5. Riwayat perubahan: tambahkan path (mis. `"ticket.newField"`) ke `KNOWN_PATHS` di
   [admin-extra.ts](../src/server/services/admin-extra.ts) dan label di katalog `admin.history.fields.<path>`.
6. Label form di katalog kedua bahasa.

### Menambah tabel export (Excel/PDF)

1. Tambahkan `case "<tabel>":` di `buildExport()` ([src/server/exports.ts](../src/server/exports.ts)):
   ```ts
   case "holidays": {
     requirePermission(v, "settings", "view");                 // izin export dicek di server
     const rows = /* ambil SELURUH hasil filter (bukan hanya halaman aktif) */;
     return {
       title: "Hari Libur",                                    // teks sumber Indonesia
       subtitle: `${rows.length} hari`,
       columns: pickColumns([{ header: "Tanggal", key: "date", width: 1 }, { header: "Nama", key: "name", width: 2 }], cols),
       rows,
     };
   }
   ```
   Hormati `cols` (kolom yang tampil) dan `q` (pencarian). Untuk customer, buang kolom internal tim.
2. Terjemahan Inggris judul/header/nilai di `TERMS` dan pola subjudul di `SUBTITLES`
   ([src/i18n/export-terms.ts](../src/i18n/export-terms.ts)).
3. Sambungkan UI: `<TableToolbar server={{ table: "holidays", total, canExport, columnKeys }} />` atau
   `exportTable={{ table: "holidays", canExport }}` untuk tabel mode klien. Tombol mengunduh
   `/api/export/<tabel>?format=xlsx|pdf&cols=…&q=…`.
4. Nama file otomatis `<Judul>_YYYY-MM-DD_HHmm.xlsx|pdf` (WIB, `stampName()` di [http.ts](../src/server/http.ts)).
5. Tambahkan tes di `tests/acceptance.test.ts` bila tabel penting (pola tes export sudah ada di sana).
