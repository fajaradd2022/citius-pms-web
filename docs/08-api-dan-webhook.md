# 08 · API, Webhook, Route Handler & Server Action

Semua pintu masuk backend: REST API publik v1 (untuk sistem lain), webhook keluar, Route Handler internal (file, export, import, PDF, App Links, short link), dan katalog Server Action yang dipanggil UI.
Acuan bisnis: PRD §11.7 tab API, §7.8 (import), §10.5 (link WA), §12.6 (export), §15 (keamanan). Auth & RBAC: [05-auth-rbac.md](05-auth-rbac.md). Worker pengirim webhook: [07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md).

## Pembungkus standar

| Pembungkus | Berkas | Dipakai oleh | Perilaku |
|---|---|---|---|
| `handle(fn)` | [`src/server/http.ts`](../src/server/http.ts) | Semua Route Handler | `AppError` → `{ error, code }` + status HTTP error; `ZodError` → `400 { error, code: "validation", issues }`; lainnya → `500 { error }` + `console.error`. Pesan diterjemahkan ke locale aktif (`translateServerMessage`) |
| `run(fn, { revalidate })` | [`src/server/action.ts`](../src/server/action.ts) | Semua Server Action | Hasil `ActionResult<T>` = `{ ok: true, data }` atau `{ ok: false, error, code }`; meneruskan `redirect()`/`notFound()` Next; default `revalidatePath("/", "layout")` setelah sukses (dimatikan dengan `revalidate: false` untuk aksi baca/draft) |
| `fileResponse(body, name, mime, inline?)` | `http.ts` | Unduhan | `content-disposition` attachment/inline, `cache-control: private, no-store` |
| `stampName(base, ext)` | `http.ts` | Nama file export | `<Nama>_YYYY-MM-DD_HHmm.<ext>` (WIB) |

Kelas error (`src/server/errors.ts`) dan status/kode HTTP-nya:

| Kelas | Status | `code` |
|---|---|---|
| `AppError(msg, status = 400, code = "bad_request")` | sesuai argumen | sesuai argumen |
| `UnauthorizedError` | 401 | `unauthorized` |
| `ForbiddenError` | 403 | `forbidden` |
| `NotFoundError` | 404 | `not_found` |
| `ConflictError` | 409 | `conflict` |
| `transition()` ilegal | 409 | `invalid_transition` |
| Rate limit API | 429 | `rate_limited` |

---

## 1. REST API publik v1

### 1.1 Ringkasan

| Hal | Nilai |
|---|---|
| Base URL | `<APP_URL>/api/v1` |
| Auth | Header `Authorization: Bearer pms_<…>` (API key dari Pengaturan → API) |
| Scope | `tickets:write`, `tickets:read`, `reports:read` |
| Data | Hanya organisasi pemilik key; tanpa data internal tim (SLA, Analisis Developer, komentar internal) |
| Rate limit | `api.rateLimitPerMinute` (default **60 permintaan/menit per key**), jendela geser 60 detik |
| Dokumentasi | OpenAPI 3.1 JSON di `GET /api/docs` |
| Proxy | `/api/v1/*` dan `/api/docs` publik di `proxy.ts` (tidak butuh cookie) |

Implementasi: [`src/server/api-v1.ts`](../src/server/api-v1.ts) (`authApi`, `reporterViewer`, `apiJson`), [`src/server/services/integrations.ts`](../src/server/services/integrations.ts) (`authenticateApiKey`, CRUD key). Setiap respons sukses memakai `cache-control: no-store`.

Urutan pemeriksaan `authApi(req, scope)`:

1. Key tidak valid / dicabut / kedaluwarsa → **401** `"API key tidak valid, dicabut, atau kedaluwarsa."`
2. Scope tidak dimiliki key → **403** `"API key tidak punya akses <scope>."`
3. Melebihi batas → **429** `"Batas 60 permintaan per menit terlampaui."`
4. Bangun Viewer sintetis organisasi pemilik key (izin hanya `tickets` & `reports`, scope `org`).

### 1.2 Mengelola API key

| Fungsi | Izin | Catatan |
|---|---|---|
| `createApiKey(v, { name, description?, orgId, scopes, expiresAt? })` | `settings.update` | Key `pms_` + 24 byte acak base64url; disimpan `prefix` (10 karakter) + `key_hash` SHA-256; `expiresAt` = tanggal (berlaku s.d. 23:59:59 WIB). **Key mentah hanya dikembalikan sekali** |
| `rotateApiKey(v, id)` | `settings.update` | Key baru, hash diganti, `lastUsedAt` direset |
| `revokeApiKey(v, id)` | `settings.update` | Isi `revokedAt` → langsung 401 |
| `listApiKeys(v)` | `settings.view` | Tanpa hash |

Semua aksi ber-audit (`module "Pengaturan"`, `entity "api_key"`).

### 1.3 `POST /api/v1/tickets` — buat tiket (scope `tickets:write`)

Body (Zod di `src/app/api/v1/tickets/route.ts`):

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `reporter` | string ≥ 3 | ✔ | **Username** user aktif di organisasi pemilik key (di-lowercase) |
| `module` | string | | Nama modul persis; kosong → dideteksi dari `description` |
| `type` | `BUG` \| `CR` \| `QUESTION` | | Kosong → dideteksi dari kata kunci |
| `description` | string ≥ 5 | ✔ | |
| `expectedResult` | string | | Wajib (≥ 3 karakter) kecuali `QUESTION` — dicek `createTicket` |
| `title` | string ≤ 100 | | Kosong → judul otomatis `[Modul] – kalimat pertama` |
| `urgency` | `URGENT` \| `NORMAL` \| `LOW` | | Default `NORMAL` |

Tiket dibuat dengan `createTicket(reporterViewer, …)` — atas nama pelapor, sehingga izin `tickets.create` pelapor, SLA, notifikasi grup/L1, dan webhook `ticket.created` berjalan sama seperti dari UI.

```bash
curl -X POST "$APP_URL/api/v1/tickets" \
  -H "Authorization: Bearer pms_XXXXXXXX" \
  -H "Content-Type: application/json" \
  -d '{
    "reporter": "rina.o",
    "description": "rubah flow approval SLP. Saat ini approval SLP langsung ke HR.",
    "expectedResult": "atasan langsung → dept head → HR"
  }'
```

Respons `201`:

```json
{ "number": "C-2612/0036", "status": "NEW", "title": "SLP – Rubah flow approval SLP.", "url": "/t/C-2612-0036" }
```

Error khas: `422` `"Pelapor (reporter) harus username user aktif di organisasi pemilik API key."`, `422` `Modul "X" tidak ada di master modul.`, `422` `"Modul tidak terdeteksi - isi field module."`, `422` `"Jenis tidak terdeteksi - isi field type (BUG/CR/QUESTION)."`, `400` validasi Zod.

### 1.4 `GET /api/v1/tickets` — daftar tiket (scope `tickets:read`)

Query: `q` (min. 3 karakter; beberapa nomor tiket dipisah `;`), `status` (status internal, dipisah koma), `page` (default 1), `size` (default 25; dibatasi 5–100 oleh `listTickets`). Memakai `listTickets(viewer, …)` dengan scope organisasi.

```bash
curl "$APP_URL/api/v1/tickets?status=IN_DEVELOPMENT,UAT&size=10" -H "Authorization: Bearer pms_XXXXXXXX"
```

```json
{
  "total": 2,
  "page": 1,
  "pageCount": 1,
  "notFound": [],
  "data": [
    {
      "number": "C-2612/0014",
      "reportedAt": "2026-12-03T01:51:00.000Z",
      "module": "SLP",
      "title": "SLP – Ubah flow approval SLP",
      "status": "IN_DEVELOPMENT",
      "statusLabel": "Under Development",
      "classification": "CR",
      "followUpNote": "Sedang dikerjakan developer",
      "updatedAt": "2026-12-06T03:10:00.000Z",
      "releaseVersion": null
    }
  ]
}
```

`notFound` berisi token pencarian multi (`;`) yang tidak ditemukan. `statusLabel` = label customer (`TICKET_STATUS[status].customerLabel`).

### 1.5 `GET /api/v1/tickets/{number}` — detail (scope `tickets:read`)

`{number}` boleh bentuk URL (`C-2612-0014`) atau di-encode (`C-2612%2F0014`); dikonversi `ticketFromSlug`. Tiket organisasi lain → `404`.

```json
{
  "number": "C-2612/0014",
  "title": "SLP – Ubah flow approval SLP",
  "module": "SLP",
  "status": "IN_DEVELOPMENT",
  "statusLabel": "Under Development",
  "classification": "CR",
  "description": "rubah flow approval SLP. …",
  "expectedResult": "atasan langsung → dept head → HR",
  "reportedAt": "2026-12-03T01:51:00.000Z",
  "updatedAt": "2026-12-06T03:10:00.000Z",
  "closedAt": null,
  "followUpNote": "Sedang dikerjakan developer",
  "scope": { "version": 1, "locked": true, "mandays": 2, "scheduleStart": "2026-12-09", "scheduleEnd": "2026-12-11" },
  "release": null,
  "timeline": [
    { "from": "DRAFT", "to": "NEW", "at": "2026-12-03T01:51:00.000Z" },
    { "from": "NEW", "to": "TRIAGE", "at": "…" }
  ]
}
```

`scope` hanya ada untuk tiket CR (selain itu `null`): `version` = versi aktif yang terlihat customer (`null` bila masih draft tim), `locked` = terkunci sejak Under Development, `mandays` (angka) & jadwal dari developer (`null` sebelum diisi). Isi butir ruang lingkup, jejak keputusan, dan IP/perangkat tidak diekspos lewat API. Timeline tidak memuat nama pelaku maupun catatan.

### 1.6 `GET /api/v1/reports/monthly?month=YYYY-MM` — laporan bulanan (scope `reports:read`)

`month` default = bulan berjalan; format salah → `400 "Format month: YYYY-MM."`. Isi = `monthlyReport()` (tanpa SLA, PRD §7.5), tanggal tiket diserialisasi ISO:

```json
{
  "month": "2026-12",
  "totals": { "total": 14, "closed": 2, "active": 12, "cancelled": 0 },
  "byType": [{ "classification": "CR", "n": 9 }, { "classification": "BUG", "n": 4 }],
  "byModule": [{ "module": "SLP", "n": 2 }],
  "tickets": [{ "number": "C-2612/0002", "reportedAt": "…", "module": "ATK", "title": "…", "classification": "BUG", "status": "CLOSED", "closedAt": "…" }],
  "credit": { "usedThisMonth": 1, "total": 60, "used": 1, "available": 59, "allocated": 4, "free": 55, "period": { "start": "2026-12-01", "end": "2027-11-30" } }
}
```

### 1.7 Format error

```json
{ "error": "API key tidak punya akses tickets:write.", "code": "forbidden" }
```

| Status | Kapan |
|---|---|
| 400 | Body/query tidak valid (`code: "validation"` + `issues`, atau `bad_request`) |
| 401 | Key tidak ada / tidak valid / dicabut / kedaluwarsa |
| 403 | Scope kurang, atau pelapor tidak punya izin buat tiket |
| 404 | Tiket tidak ditemukan / milik organisasi lain |
| 409 | Konflik aturan bisnis |
| 422 | Pelapor/modul/jenis tidak valid |
| 429 | Rate limit |
| 500 | Error server |

### 1.8 OpenAPI — `GET /api/docs`

[`src/app/api/docs/route.ts`](../src/app/api/docs/route.ts) mengembalikan dokumen OpenAPI 3.1 (`servers: [{ url: "/api/v1" }]`, security `bearer`, skema `TicketSummary` & `Error`, path di atas, dan bagian `webhooks` untuk setiap event). Saat menambah/mengubah endpoint v1, **perbarui file ini juga**.

---

## 2. Menambah endpoint v1

```ts
// src/app/api/v1/<resource>/route.ts
export async function GET(req: Request) {
  return handle(async () => {
    const ctx = await authApi(req, "tickets:read");     // 401/403/429
    const data = await someService(ctx.viewer, ...);    // izin & scope ditegakkan di service
    return apiJson({ ... });                            // pilih field aman-customer secara eksplisit
  });
}
```

- Tambah scope baru di `API_SCOPES` (`integrations.ts`) dan berikan izin fitur yang relevan pada Viewer sintetis di `authApi`.
- Petakan field respons secara eksplisit — jangan mengembalikan objek service mentah (bisa memuat data tim).

---

## 3. Webhook keluar

Konfigurasi di Pengaturan → API (satu webhook): `saveWebhook(v, { url, events, isActive })`, `regenerateWebhookSecret(v)`, `getWebhook(v)` (20 delivery terakhir). Secret `whsec_…` dibuat saat webhook pertama kali disimpan / dibuat ulang dan **hanya ditampilkan sekali**; disimpan terenkripsi AES-256-GCM (`secretEnc`), kunci = `sha256("webhook:" + BETTER_AUTH_SECRET)`.

> Mengganti `BETTER_AUTH_SECRET` membuat secret webhook lama tidak bisa didekripsi → buat ulang secret setelah rotasi.

### 3.1 Event & payload

Envelope semua event: `{ "event": "<nama>", "occurredAt": "<ISO>", "data": { … } }`.

| Event | Dipicu | `data` |
|---|---|---|
| `ticket.created` | `createTicket` | `{ number, title, module, status, reportedAt }` |
| `ticket.status_changed` | Setiap `transition()` yang mengubah status | `{ number, from, to, at }` |
| `scope.approved` | `decideScope` keputusan setuju (PIC / Approver DSSP) | `{ number, version, approvedBy, at }` — `number` = nomor tiket CR |
| `release.published` | `publishRelease` | `{ version, tickets: string[], consumedMandays }` |

Webhook tidak difilter per organisasi (konfigurasi berlaku global). Tiket hasil import tidak memicu `ticket.created`. Event lama `mou.signed` dihapus di v1.7; migrasi `0003` mengganti langganan webhook yang ada menjadi `scope.approved`. Keputusan L4 atas sengketa (`resolveScopeDispute`) tidak memicu `scope.approved` — perubahan statusnya tetap terlihat lewat `ticket.status_changed`.

### 3.2 Pengiriman

Header: `X-PMS-Event`, `X-PMS-Delivery` (id delivery — gunakan untuk idempotensi), `X-PMS-Signature: sha256=<hex>`. Timeout 10 detik; respons non-2xx dianggap gagal; maks. 3 percobaan dengan backoff (lihat [07-notifikasi-dan-worker.md §4.3](07-notifikasi-dan-worker.md#43-webhook-keluar--processwebhookslimit--20)).

### 3.3 Verifikasi tanda tangan (Node.js)

Tanda tangan dihitung dari **body mentah** persis seperti dikirim (`JSON.stringify(payload)`), jadi verifikasi sebelum mem-parse JSON:

```js
// Express - penerima webhook Citius PMS
import express from "express";
import { createHmac, timingSafeEqual } from "node:crypto";

const app = express();
const SECRET = process.env.PMS_WEBHOOK_SECRET; // whsec_… dari Pengaturan → API

app.post("/pms-webhook", express.raw({ type: "application/json" }), (req, res) => {
  const expected = "sha256=" + createHmac("sha256", SECRET).update(req.body).digest("hex");
  const got = req.get("x-pms-signature") ?? "";
  const ok = got.length === expected.length && timingSafeEqual(Buffer.from(got), Buffer.from(expected));
  if (!ok) return res.status(401).send("invalid signature");

  const { event, occurredAt, data } = JSON.parse(req.body.toString("utf8"));
  const deliveryId = req.get("x-pms-delivery"); // abaikan bila sudah pernah diproses
  // ... proses event
  res.sendStatus(200);
});
```

Fungsi penanda di server: `signPayload(secret, body)` → `` `sha256=${createHmac("sha256", secret).update(body).digest("hex")}` `` (`integrations.ts`).

---

## 4. Route Handler internal

Semua memakai sesi cookie (`requireViewer()` → 401 bila belum login) dan izin dicek di service.

| Rute | Metode | Berkas | Fungsi |
|---|---|---|---|
| `/api/auth/*` | GET, POST | `src/app/api/auth/[...all]/route.ts` | Endpoint Better Auth (`toNextJsHandler(auth)`) |
| `/api/files` | POST | `src/app/api/files/route.ts` | Unggah lampiran |
| `/api/files/[id]` | GET | `src/app/api/files/[id]/route.ts` | Unduh/pratinjau lampiran |
| `/api/export/[table]` | GET | `src/app/api/export/[table]/route.ts` | Export Excel/PDF |
| `/api/import` | GET, POST | `src/app/api/import/route.ts` | Template, validasi, commit import |
| `/api/releases/[id]/pdf` | GET | `src/app/api/releases/[id]/pdf/route.ts` | PDF Release Doc |
| `/api/docs` | GET | `src/app/api/docs/route.ts` | OpenAPI (publik) |
| `/.well-known/assetlinks.json` | GET | `src/app/.well-known/assetlinks.json/route.ts` | Android App Links (publik) |

### 4.1 Lampiran — `/api/files`

- `POST` multipart: `file` (wajib) + `owner` (`ticket` default, `message`, `card`). `saveUpload` (`src/server/services/files.ts`): maks. **10 MB**; MIME yang diizinkan: gambar png/jpg/gif/webp/heic, PDF, teks, dokumen Office (openxml, msword, ms-excel), zip; `card` ditolak untuk customer. File disimpan di `STORAGE_DIR/<YYYY>/<MM>/<uuid><ext>`, baris `attachments` dibuat dengan `owner_id = 0` (**pending**). Respons `201 { id, fileName, size, mime }`.
- Lampiran ditautkan saat entitas disimpan: `createTicket({ attachmentIds })`, `addMessage({ attachmentIds })`, `attachCardFilesAction(cardId, ids)` — hanya lampiran pending milik uploader.
- `GET /api/files/[id]`: `readAttachment` mengecek akses mengikuti pemilik (uploader selalu boleh; tiket → `canSeeTicket`; pesan internal → bukan customer; kartu/import → tim; `scope` → `canSeeTicket` tiket pemilik ruang lingkup). Tidak berhak → 404. Gambar & PDF dikirim `inline`, lainnya `attachment`. Path dijaga tetap di dalam `STORAGE_DIR`.

### 4.2 Export — `/api/export/[table]`

`GET /api/export/<table>?format=xlsx|pdf&cols=a,b,c&q=…` — `format` default `xlsx`; `cols` memilih kolom (sesuai kolom tampil di tabel). Judul & header kolom diterjemahkan ke locale aktif; nama file `stampName`.

| `table` | Izin | Parameter tambahan | Catatan |
|---|---|---|---|
| `tickets` | `tickets.export` | `q`, `view`, `sort`, `dir` | Kolom tim (Status Respon, Analisis Developer, Prioritas, Penanggung jawab) tidak pernah ada di export customer; maks. 5000 baris |
| `audit` | `audit_log.export` | `q`, `module`, `action`, `from`, `to` | |
| `ledger` | `credit.export` | `org` | |
| `releases` | `release.export` | | |
| `users` | `md_users.export` | | |
| `sla-report` | `reports.export`, tim saja | `from`, `to` (default 30 hari terakhir), `module`, `level` | |
| `monthly` | `reports.export` | `month` | **Excel saja** — `format=pdf` ditolak (PRD §4.1 no. 14); tanpa SLA |
| `tasks` | `my_tasks.view` | | Tugas Saya |
| `cards` | `board.view` | `mine=1`, `assignee`, `label`, `priority`, `module`, `q` | Board tampilan List |
| `modules` | `md_modules.view` | | Master modul & kata kunci |
| `api-keys` | `settings.view` | | |

Tabel lain → `404 "Tabel export tidak dikenal."`. Logika di [`src/server/exports.ts`](../src/server/exports.ts) (`exportData`, `toXlsx`); PDF tabel di `src/server/pdf/documents.tsx` (`tablePdf`).

### 4.3 Import — `/api/import`

Audience ditentukan dari user: customer → template customer, vendor → template tim (izin `ticket_import.create`).

| Permintaan | Hasil |
|---|---|
| `GET /api/import` | Unduh template `.xlsx` (`template-import-tiket-tim.xlsx` / `…-customer.xlsx`) + sheet "Daftar Modul" |
| `POST` multipart `file` (.xlsx) | `{ fileName, audience, columns, rows: ValidatedRow[] }` — pratinjau per sel (`valid`/`warning`/`error`) |
| `POST` JSON `{ "action": "validate", "rows": [...] }` | Validasi ulang setelah baris diedit/dihapus |
| `POST` JSON `{ "action": "commit", "rows", "fileName", "notifyGroup", "createCards" }` | `{ batchId, success, failed: [{ ...values, reason }] }` |
| `POST` JSON `{ "action": "failed-file", "failed": [...] }` | Excel baris gagal + kolom "Alasan Gagal" |

Pembatalan batch memakai Server Action `cancelImportBatchAction`. Aturan validasi: [06-alur-bisnis.md §10](06-alur-bisnis.md#10-import-tiket--importts-prd-78).

### 4.4 PDF

- `GET /api/releases/[id]/pdf` — `[id]` boleh id numerik atau versi (`v1.1`); akses mengikuti `getRelease` (customer hanya release published & item organisasinya). Nama file `Release-<versi>.pdf`. `publishRelease` mengisi `releases.pdf_url` dengan rute ini.

Dirender di locale aktif (`src/server/pdf/documents.tsx`). PDF MoU (`/api/mous/[number]/pdf`) dihapus di v1.7 — ruang lingkup CR dibaca langsung di detail tiket; URL lama mengembalikan 404.

### 4.5 `/.well-known/assetlinks.json`

Android App Links (PRD §10.5). Membaca `ANDROID_APP_ID` (default `id.citius.pms`) dan `ANDROID_CERT_SHA256` (dipisah koma); tanpa sidik jari → `[]`. `cache-control: public, max-age=3600`. Detail APK: [12-android.md](12-android.md).

### 4.6 Short link `(links)` — link di pesan WA

Halaman server di `src/app/(links)/` yang hanya mengarahkan (redirect) ke layar sesuai pihak & perangkat (`isMobileRequest()`). Semua butuh login (`requireViewerPage(next)` → `/login?next=…`).

| Link | Customer | Tim |
|---|---|---|
| `/t/[slug]` (mis. `/t/C-2612-0014`) | `/c-d04?no=…` / `/c-m07?no=…` | `/t-d03?no=…` / `/t-m17?no=…` |
| `/rilis/[version]` | `/c-d07?v=…` / `/c-m16?v=…` | `/t-d09a?v=…` / `/t-m11?v=…` |
| `/board?card=<id>` | — | `/t-d04?card=…` / `/t-m05?card=…` (tanpa `card`: `/t-d04` / `/t-m03`) |
| `/tiket` | `/c-d03` / `/c-m06` | `/t-d02` / `/t-m02` |
| `/tugas` | — | `/t-d06` / `/t-m01` |

`/t/*` dari browser Android (bukan APK, user-agent tanpa `CitiusPMS-App`) diarahkan dulu ke tawaran install `/c-m12?next=…` kecuali cookie `pms-browser-ok` ada (dicek di `proxy.ts` dan `androidInstallOffer()`). Link dibuat oleh `links.*` di `notify.ts`. Notifikasi ruang lingkup CR memakai link tiket (`/t/…`) — kartu Ruang Lingkup ada di Diskusi. Short link `/mou/[number]` dihapus di v1.7 dan sengaja **tidak** di-redirect (link WA lama → 404).

---

## 5. Katalog Server Action

Semua di `src/app/actions/*.ts` (`"use server"`), dibungkus `run()`, mengambil Viewer dengan `requireViewer()`, lalu memanggil service. Aturan & izin ada di service. "rv: false" = tidak me-revalidate halaman.

### 5.1 `tickets.ts`

| Action | Service | |
|---|---|---|
| `detectAction(text)` | `detect.detectRequest` | rv: false |
| `createTicketAction(input)` | `tickets.createTicket` → `{ id, number }` | |
| `saveDraftAction(answers, step)` | `tickets.saveDraft` | rv: false |
| `deleteDraftAction()` | `tickets.deleteDraft` | |
| `updateTicketAction(id, patch)` | `tickets.updateByReporter` | |
| `cancelTicketAction(id, reason)` | `tickets.cancelTicket` (Batalkan Tiket non-CR, PRD §11.5a) | |
| `deleteTicketAction(id, reason)` | `tickets.deleteTicket` | |
| `replyAction(id, body, { internal, attachmentIds, mentionIds })` | `tickets.addMessage` → `{ id }` | |
| `mentionCandidatesAction(id, internal)` | `tickets.mentionCandidates` | rv: false |
| `confirmResolvedAction(id)` | `tickets.confirmResolved` | |
| `uatAcceptAction(id)` | `tickets.uatAccept` | |
| `uatRejectAction(id, note)` | `tickets.uatReject` | |
| `respondAction(id, priority, note?)` | `tickets.respond` → `{ responseStatus }` | |
| `classifyAction(id, classification)` | `tickets.classify` → `{ stage }` | |
| `requestInfoAction(id, question)` | `tickets.requestInfo` | |
| `escalateAction(id, note)` | `tickets.escalate` | |
| `answerAction(id, text)` | `tickets.answer` | |
| `decideAction(id, classification, baselineRef?)` | `tickets.decide` | |
| `updateTeamFieldsAction(id, patch)` | `tickets.updateTeamFields` | |
| `cancelCRAction(id, reason)` | `cr.cancelCR` | |
| `closePreviewAction(id)` | `cr.closePreview` | rv: false |
| `closeCRAction(id, reason)` | `cr.closeCR` → `{ consumed }` | |
| `changeRequestAction(id, input)` | `cr.changeRequest` → `{ oldNumber, newNumber, consumed }` | |
| `listTicketsAction(query)` | `ticket-query.listTickets` | rv: false |
| `ticketDetailAction(number)` | `ticket-query.getTicketDetail` | rv: false |

### 5.2 `work.ts`

| Action | Service | |
|---|---|---|
| `boardAction(filters)` | `board.getBoard` | rv: false |
| `cardDetailAction(cardId)` | `board.getCardDetail` | rv: false |
| `moveCardAction({ cardId, toColumnId, toIndex?, uatNote? })` | `board.moveCard` | |
| `createCardAction(input)` | `board.createInternalCard` → `{ id }` | |
| `updateCardAction(cardId, patch)` | `board.updateCard` | |
| `deleteCardAction(cardId)` | `board.deleteCard` | |
| `setAssigneesAction(cardId, userIds)` | `board.setAssignees` | |
| `addChecklistAction(cardId, text)` | `board.addChecklistItem` → `{ id }` | |
| `toggleChecklistAction(itemId, isDone)` | `board.toggleChecklistItem` | |
| `deleteChecklistAction(itemId)` | `board.deleteChecklistItem` | |
| `cardCommentAction(cardId, body)` | `board.addCardComment` | |
| `addColumnAction(name)` | `board.addColumn` | |
| `renameColumnAction(columnId, name)` | `board.renameColumn` | |
| `deleteColumnAction(columnId)` | `board.deleteColumn` | |
| `saveScopeDraftAction(ticketId, input)` | `scope.saveScopeDraft` | |
| `submitScopeAction(ticketId, input)` | `scope.submitScope` | |
| `editScopeAction(ticketId, { ...input, editNote })` | `scope.editScope` → `{ reapprove }` | |
| `decideScopeAction(ticketId, decision, reason?)` | `scope.decideScope` (`approve` / `request_revision` / `cancel_approval`) | |
| `setMandaysAction(ticketId, { mandays, scheduleStart, scheduleEnd })` | `scope.setMandays` → `{ status: "started" \| "waiting_credit" }` | |
| `escalateScopeDisputeAction(ticketId, note)` | `scope.escalateScopeDispute` | |
| `resolveScopeDisputeAction(ticketId, outcome, note)` | `scope.resolveScopeDispute` (`approve` / `revise` / `close`) | |
| `topUpAction({ orgId, mandays, reference, note? })` | `credit.topUp` lalu `scope.processWaitingCredit` (transaksi terpisah) | |
| `createReleaseAction(input)` | `release.createRelease` → `{ id, version }` | |
| `updateReleaseAction(id, patch)` | `release.updateRelease` | |
| `deleteReleaseAction(id)` | `release.deleteRelease` | |
| `publishReleaseAction(id, deployedConfirmed)` | `release.publishRelease` | |

### 5.3 `admin.ts`

| Action | Service | |
|---|---|---|
| `loginAction(prev, form)` | `auth.api.signInUsername` (+ cookie bahasa, redirect) | form action, bukan `run()` |
| `setGuestLocaleAction(locale)` | set cookie bahasa | |
| `logoutAction()` | `auth.api.signOut` → redirect `/login` | |
| `updateWaAction(wa)` | `account.updateWaNumber` | |
| `sendWaTestAction()` | `account.sendWaTest` | |
| `setNotifPrefAction(event, enabled)` | `account.setNotificationPref` | |
| `setLanguageAction(language)` | `account.setLanguage` + cookie | |
| `changePasswordAction(current, next)` | `account.changePassword` | |
| `revokeSessionAction(sessionId)` | `admin.revokeUserSessions(v, v.id, sessionId)` | |
| `notificationsAction()` | `account.listNotifications` | rv: false |
| `markReadAction(ids?)` | `account.markNotificationsRead` | |
| `createUserAction(input)` | `admin.createUser` | |
| `updateUserAction(userId, patch)` | `admin.updateUser` | |
| `resetPasswordAction(userId, password)` | `admin.resetPassword` | |
| `revokeUserSessionsAction(userId)` | `admin.revokeUserSessions` | |
| `createRoleAction(input)` | `admin.createRole` → `{ id }` | |
| `updateRolePermissionsAction(roleId, matrix)` | `admin.updateRolePermissions` | |
| `updateRoleInfoAction(roleId, patch)` | `admin.updateRoleInfo` | |
| `duplicateRoleAction(roleId)` | `admin.duplicateRole` → `{ id }` | |
| `resetRoleAction(roleId)` | `admin.resetRoleToDefault` | |
| `deleteRoleAction(roleId)` | `admin.deleteRole` | |
| `saveModuleAction(input)` | `admin.saveModule` | |
| `deleteModuleAction(id)` | `admin.deleteModule` | |
| `saveTemplateAction(input)` | `admin.saveTemplate` | |
| `saveHolidayAction({ date, name })` | `admin.saveHoliday` | |
| `deleteHolidayAction(date)` | `admin.deleteHoliday` | |
| `auditLogsAction(query)` | `admin.listAuditLogs` | rv: false |
| `updateSettingAction(key, value)` | `requirePermission(settings.update)` + `settings.updateSetting` | |
| `createApiKeyAction(input)` | `integrations.createApiKey` → `{ key, prefix }` | |
| `rotateApiKeyAction(id)` | `integrations.rotateApiKey` → `{ key, prefix }` | |
| `revokeApiKeyAction(id)` | `integrations.revokeApiKey` | |
| `saveWebhookAction(input)` | `integrations.saveWebhook` → `{ secret }` (non-null hanya saat dibuat) | |
| `regenerateWebhookSecretAction()` | `integrations.regenerateWebhookSecret` → `{ secret }` | |
| `cancelImportBatchAction(batchId)` | `import.cancelBatch` | |

### 5.4 `docs.ts`

| Action | Service | |
|---|---|---|
| `createReleaseWithNotesAction(input, notes)` | `release.createRelease` + `release.updateRelease({ notes })` → `{ id, version }` | |

### 5.5 `team.ts`

| Action | Service | |
|---|---|---|
| `attachCardFilesAction(cardId, attachmentIds)` | `team-extra.linkCardAttachments` → `{ linked }` | |

Pola menyambungkan action ke komponen client (`useAction`, toast, dialog): [09-frontend.md](09-frontend.md) dan [INTEGRATION.md](INTEGRATION.md).
