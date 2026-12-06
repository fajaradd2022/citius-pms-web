# Integrasi Frontend ↔ Backend (Citius PMS)

> Ringkasan cepat. Referensi lengkap: [docs/README.md](README.md) (bab 06–10).

Panduan menyambungkan layar (`src/screens/**`) ke backend. Acuan aturan bisnis: `PRD-Project-Management-System-DSSP.md`.
Contoh yang sudah jadi dan wajib ditiru: **C-D03** (tabel) dan **C-D04** (detail + aksi).

## 1. Lapisan

```
src/app/(customer|team|mobile)/<kode>/page.tsx   server: requireScreen() → ambil data dari service → <Screen {...props}/>
src/app/(customer|team|mobile)/layout.tsx         AppShell (sesi, badge menu, toast) + sidebar / bingkai ponsel - sekali per group
src/app/(customer|team|mobile)/template.tsx       transisi halaman (+ area scroll mobile) - dibuat ulang tiap navigasi
src/screens/<grup>/<File>.tsx        tampilan layar (server component), menerima data lewat props
src/components/<domain>/*.tsx        potongan interaktif ("use client") - form, tombol aksi, dialog
src/app/actions/{tickets,work,admin}.ts   Server Action ("use server") - tipis, memanggil service
src/server/services/*.ts             logika bisnis + query (semua aturan PRD ada di sini)
src/server/{access,dal,screen}.ts    sesi, izin (RBAC), penjaga layar
```

- **Jangan** menulis data contoh/statis lagi. Semua angka, nama, status berasal dari service.
- **Pertahankan tampilan mockup** (kelas Tailwind, struktur, ukuran). Ganti hanya isi statis dengan data & map/loop.
- Aturan bisnis **tidak** ditulis ulang di UI - UI hanya menampilkan hasil service (`actions`, `can`, label).

## 2. Pola halaman

```tsx
// src/app/(customer)/c-d03/page.tsx
export const generateMetadata = screenMetadata("C-D03");        // judul tab dari katalog `meta` (ID/EN)

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D03");                 // login + audience + izin Lihat
  const query = ticketQueryFrom(await searchParams, { view: "active" });
  const [data, counts] = await Promise.all([listTickets(v, query), countTicketViews(v)]);
  return <Screen {...data} counts={counts} canExport={can(v, "tickets", "export")} />;
}
```

- `params` / `searchParams` adalah **Promise** di Next 16 (`await`).
- Detail memakai query `?no=` (mis. `/c-d04?no=C-2612/0014`, `/c-d05?no=MOU-2612-0007`, `/t-d04?card=12`, `/c-d07?v=v1.1`).
  `NotFoundError` dari service → `notFound()`; tanpa parameter → `redirect` ke daftar.
- Tombol/menu tanpa izin **disembunyikan** (bukan disabled): kirim boolean `can(v, feature, perm)` dari page sebagai props,
  atau di client pakai `useCan()` / `useApp()` (`src/components/app/app-context.tsx`).
- Layar baru: buat folder di group yang sesuai - `(customer)` (C-D, sidebar customer), `(team)` (T-D, sidebar tim),
  `(mobile)` (C-M/T-M/SA-M). Layar desktop **tidak** merender sidebar/pembungkus sendiri: kembalikan fragmen
  `<><DesktopTopbar …/>…konten…</>`; menu aktif sidebar diturunkan dari rute (`ACTIVE_BY_PATH` / `activeOf` di sidebar).
- Layout tidak dirender ulang saat navigasi, jadi otorisasi tetap di setiap page (`requireScreen`).
- Padanan desktop ↔ mobile ada di `src/lib/screen-pairs.ts` (parameter `?no=` ikut dibawa). Pasangan tidak digabung
  menjadi satu halaman karena PRD §12.7 mewajibkan pindah otomatis ke layar mobile padanannya.

## 3. Aksi (Server Action) di client

```tsx
"use client";
const { call, pending } = useAction(uatAcceptAction, { success: "Hasil UAT sesuai" });   // toast + router.refresh()
<ConfirmButton spec={{ icon, tone: "danger", title, description, reason: { label, placeholder }, confirm: "Tutup CR" }}
               onConfirm={(reason) => closeCR.call(id, reason)}>Tutup CR</ConfirmButton>
```

- `useAction` (`src/components/app/use-action.ts`) - pending, toast sukses/galat (pesan galat dari server sudah bahasa awam), refresh data.
- `ConfirmButton` / `ConfirmDialog` (`src/components/app/confirm-dialog.tsx`) - alasan wajib ≥ 10 karakter, checklist wajib (`ack`), tombol nonaktif sampai valid (PRD §12.8).
- Unggah lampiran: `useAttachments()` / `uploadFile()` di `src/components/tickets/ReplyBox.tsx` → `POST /api/files` → kirim `attachmentIds`.
- Daftar Server Action: `src/app/actions/tickets.ts` (tiket, Buat Tiket, aturan CR), `work.ts` (board, MoU, kredit, release),
  `admin.ts` (login/logout, akun, notifikasi, master data, role, pengaturan, API key/webhook, import batch).

## 4. Tabel standar (PRD §12.6)

- `TableToolbar` dengan prop `server={{ table, total, notFound, canExport, columnKeys }}` → pencarian/ukuran halaman di URL,
  Excel/PDF = `/api/export/<table>` (tickets, audit, ledger, mous, releases, users, sla-report, monthly, tasks, cards,
  modules, api-keys). Tabel yang datanya disaring di browser memakai `exportTable={{ table, columnKeys }}`.
- `TablePagination urlState`, header urut `SortHeader sortKey="…"` (URL `sort`/`dir`).
- Customer tidak pernah melihat: Status Respon, SLA, Analisis Developer, komentar internal, Kanban (service sudah membuangnya).

## 5. Komponen siap pakai

| Komponen | File |
| --- | --- |
| Stepper status customer | `components/tickets/TicketStepper.tsx` |
| Kartu "Yang perlu Anda lakukan" + Ubah/Batalkan/Batalkan CR/Tutup CR/Ubah Permintaan/UAT | `components/tickets/CustomerActionCard.tsx` (`mobile` prop) |
| Thread diskusi | `components/tickets/TicketThread.tsx` (`audience`, `compact`) |
| Kotak balas + lampiran (+ Internal untuk tim) | `components/tickets/ReplyBox.tsx` |
| Mention `@Nama` di diskusi (autocomplete, sorotan di thread) | `components/tickets/mentions.tsx` → `addMessage({ mentionIds })` memvalidasi kandidat (`mentionCandidates`), menyimpan `ticket_message_mentions`, kirim notifikasi `ticket_mention` |
| Badge status | `components/TicketStatusBadge.tsx` |
| Tombol, pill, kartu, input | `components/ui/{button,badge,card,field}.tsx` - `className` menimpa bawaan lewat `cn()` (tailwind-merge) |
| Label & format (WIB, md, enum → teks) | `lib/labels.ts`, `lib/ticket-status.ts` |

## 6. Endpoint non-action

`GET /api/files/:id` · `POST /api/files` · `GET /api/export/:table?format=xlsx|pdf` · `GET|POST /api/import` (template, pratinjau,
validasi ulang, commit, file baris gagal) · `GET /api/mous/:number/pdf` · `GET /api/releases/:id|versi/pdf` · API publik `/api/v1/*` (+ `/api/docs`).

## 7. Bahasa Indonesia & Inggris (next-intl, PRD §13.1)

- Bahasa per request: akun user → cookie `NEXT_LOCALE` → Pengaturan Umum (`src/i18n/request.ts`). Tanpa prefix URL.
  Toggle ID/EN (`LanguageToggle`) menyimpan ke akun (`setLanguageAction`) / cookie lalu `router.refresh()`.
- **Semua teks yang tampil ke user lewat katalog**, tidak ada literal Indonesia di JSX:
  ```tsx
  const t = useTranslations("TD02");          // server component (non-async) & client component
  const t = await getTranslations("TD02");    // server component async / route handler
  t("title"); t("summary", { count: 3 });     // ICU: {name}, {count, plural, one {# item} other {# items}}
  ```
- Katalog: `messages/id/<Namespace>.json` + `messages/en/<Namespace>.json` (satu file per layar/komponen,
  nama file = namespace). Namespace layar = kode layar tanpa tanda hubung (`CD03`, `TM17b`, `SAM07`).
  Katalog bersama yang boleh dipakai (jangan diubah tanpa koordinasi): `common`, `nav`, `topbar`, `table`
  (toolbar & `summary`), `dialog`, `time`, `auth`, `enums`, `tickets`.
- Label enum: `const L = useLabels()` (`src/i18n/labels.ts`) → `L.status(s, "customer")`, `L.classification(c)`,
  `L.priority(p)`, `L.urgency(u)`, `L.mouStatus(m)`, `L.creditKind(k)`, `L.slaKind(k)`, `L.feature(f)`, `L.permission(p)` …
  Jangan pakai lagi `*_LABEL` dari `lib/labels.ts` / `TICKET_STATUS[..].customerLabel` untuk tampilan.
- Format: `const f = useFmt()` (`src/i18n/format.ts`) → `f.date`, `f.time`, `f.dateTime`, `f.longDate`, `f.monthName("2026-12")`,
  `f.minutes(n)`, `f.timeAgo(d)`, `f.mandays(n)`, `f.number(n)`.
- Pesan galat service (Bahasa Indonesia) diterjemahkan otomatis di `run()`/`handle()` lewat `src/i18n/server-errors.ts`
  - pesan galat baru wajib ditambahkan di sana.
- Teks bawaan sistem yang **disimpan** service (catatan event timeline, pesan sistem di thread, default Catatan Tindak
  Lanjut, catatan ledger kredit) tetap Indonesia di database dan diterjemahkan saat tampil:
  `const sys = useSystemText(); sys(t.followUpNote)` (`src/i18n/system-text.ts`). Teks sistem baru di service →
  tambahkan ke `EXACT`/`PATTERNS` di file itu. Teks tulisan manusia tidak cocok pola sehingga tampil apa adanya.
- Notifikasi in-app menyimpan `vars` template; `listNotifications` merender ulang judul & isi dengan template bahasa
  akun pembaca saat ini, dan `localizeVars` ([notify.ts](../src/server/notify.ts), memakai `localizeVar` dari `system-text.ts`) melokalkan teks sistem & tanggal (`12 Des 2026`) di variabel -
  juga untuk pesan WA per penerima.
- Judul tab: `export const generateMetadata = screenMetadata("C-D03")` - nama halaman dari katalog `meta` dalam bahasa
  aktif; kode layar hanya tampil di mode mockup (`NEXT_PUBLIC_DEVICE_FRAME`).
- `npx tsx --test tests/i18n.test.ts` memastikan kunci & placeholder `id` = `en`.

## 8. Verifikasi

- `npx tsc --noEmit` harus bersih.
- `npm test` (tes integrasi service, database `pms_test`).
- E2E Playwright (Edge headless) - contoh di riwayat sesi: login lewat `/login`, buka layar, klik aksi.
- Akun demo (password `citius123`): `budi.s`, `andi.w` (Approver), `rina.o`, `dewi.l` (PIC), `reza`/`maya` (L1), `sari` (L2),
  `dimas`/`fajar` (L3), `hendra` (L4), `admin` (Super Admin). Reset data: `npm run db:seed`.
