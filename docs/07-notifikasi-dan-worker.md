# 07 · Notifikasi & Worker

Pusat notifikasi (in-app, WhatsApp via WAHA, webhook), daftar event, dan job latar yang dijalankan worker pg-boss.
Acuan bisnis: PRD §10 (Notifikasi WhatsApp), §7.5 (SLA & Reminder), §11.7 (tab WhatsApp & API), §13.1 (antrian job pg-boss).
Endpoint webhook dari sisi penerima: [08-api-dan-webhook.md](08-api-dan-webhook.md). Menjalankan worker & WAHA di Docker: [13-deploy-operasional.md](13-deploy-operasional.md).

## Peta berkas

| Berkas | Peran |
|---|---|
| [`src/server/notify.ts`](../src/server/notify.ts) | `notify()`, `emitWebhook()`, `links`, `appUrl()`, `localizeVars()`, `inAppText()`, `teamByLevel()`, `orgApprovers()` |
| [`src/server/notify-templates.ts`](../src/server/notify-templates.ts) | `NOTIFY_EVENTS` (template default ID/EN per event), `OPTIONAL_EVENTS`, `renderTemplate()` |
| [`src/server/services/account.ts`](../src/server/services/account.ts) | Lonceng (`listNotifications`, `markNotificationsRead`), preferensi WA, kirim tes |
| [`src/server/services/integrations.ts`](../src/server/services/integrations.ts) | Status WAHA, log outbox, enkripsi & tanda tangan webhook |
| [`src/server/services/admin.ts`](../src/server/services/admin.ts) | `listTemplates`, `saveTemplate` (Master Data → Template WA) |
| [`src/server/jobs.ts`](../src/server/jobs.ts) | Isi setiap job (SLA, reminder, outbox, webhook, rollover, retensi) |
| [`src/worker/index.ts`](../src/worker/index.ts) | Proses worker: jadwal pg-boss + loop outbox 5 detik |

## Gambaran besar

```mermaid
sequenceDiagram
    participant S as Service (mis. tickets.ts)
    participant N as notify()
    participant DB as PostgreSQL (transaksi yang sama)
    participant W as Worker (npm run worker)
    participant WA as WAHA
    participant H as Endpoint webhook
    S->>DB: ubah data + audit
    S->>N: notify(tx, event, { to, vars, link, ... })
    N->>DB: insert notifications (per user, in-app)
    N->>DB: insert wa_outbox (grup / japri, status queued)
    S->>DB: emitWebhook → insert webhook_deliveries
    Note over S,DB: COMMIT — atau semuanya ROLLBACK
    loop tiap 5 detik
        W->>DB: ambil wa_outbox queued & not_before ≤ now
        W->>WA: POST /api/sendText
        W->>DB: status sent / queued (retry) / failed
        W->>DB: ambil webhook_deliveries queued
        W->>H: POST + X-PMS-Signature
        W->>DB: status sent / failed
    end
```

Karena antrean ditulis di transaksi yang sama dengan perubahan data, notifikasi **tidak pernah terkirim untuk perubahan yang gagal**, dan tidak hilang untuk perubahan yang berhasil (pola *transactional outbox*). Pengiriman sebenarnya selalu oleh worker; web app tidak pernah memanggil WAHA atau URL webhook secara langsung.

---

## 1. `notify()` — `src/server/notify.ts`

```ts
export type Recipient = { userId: string } | { group: true };

export async function notify(
  tx: Tx,
  event: NotifyEvent,
  opts: { to: Recipient[]; vars?: Vars; link?: string; dedupeKey?: string; delayMinutes?: number; inAppOnly?: boolean },
)
```

Wajib dipanggil dengan `tx` dari transaksi perubahan.

### 1.1 Langkah

1. **Template**: `templatesFor(tx, event)` mengambil body `id` & `en` dari `wa_templates`; bila baris tidak ada → default di `NOTIFY_EVENTS`. `isActive = false` mematikan WA untuk bahasa itu.
2. **Link**: `link` relatif (dari `links.*`) diubah menjadi absolut via `appUrl()` (`APP_URL`, default `http://localhost:3000`) dan dimasukkan sebagai variabel `{link}`.
3. **Penerima grup** (`{ group: true }`): bila Pengaturan `whatsapp.groupChatId` terisi dan template aktif → satu baris `wa_outbox` ke grup, bahasa = `general.defaultLanguage`. Grup **tidak** mendapat notifikasi in-app.
4. **Penerima user**: id unik → baca `users` (nama, WA, bahasa, aktif). User nonaktif dilewati seluruhnya. Untuk setiap user:
   - `vars = { nama: <nama depan>, ...opts.vars, link }`, dirender dengan template **bahasa penerima** setelah `localizeVars(vars, u.lang)`.
   - Insert `notifications` (judul & isi dari `inAppText`, `vars` mentah disimpan, `link` relatif).
   - Lewati WA bila `inAppOnly`, user tanpa `wa_number`, template nonaktif, atau user mematikan event opsional itu (`user_notification_prefs.wa_enabled = false`).
   - **Dedupe/digest**: bila `dedupeKey` diberikan, kunci menjadi `<dedupeKey>:<userId>`; jika sudah ada baris `queued` dengan kunci sama, WA baru **tidak** dibuat (in-app tetap dibuat).
   - Insert `wa_outbox` (`chatId = <digit WA>@c.us`, `recipientUserId`, `notBefore = now + delayMinutes`).

### 1.2 Bahasa penerima & `localizeVars`

```ts
/** Variabel template dalam bahasa penerima (teks sistem & tanggal); yang disimpan tetap versi asli. */
export const localizeVars = (vars: Vars, lang: Locale): Vars =>
  Object.fromEntries(Object.entries(vars).map(([k, x]) => [k, localizeVar(x, lang)]));
```

`localizeVar` (`src/i18n/system-text.ts`) untuk `en`: menerjemahkan teks sistem yang dikenal (mis. "Sedang dikerjakan developer", "terlewati", "jatuh tempo besok") dan nama bulan Indonesia pada tanggal (`12 Des 2026` → `12 Dec 2026`). Teks tulisan manusia dibiarkan. Variabel di service selalu ditulis dalam bahasa Indonesia. Detail: [10-i18n.md](10-i18n.md).

### 1.3 Judul & isi in-app — `inAppText`

Baris salam pertama (`Halo …,` / `Hello …,`) dibuang; baris berisi pertama menjadi **judul** (maks. 160 karakter), sisanya **isi** tanpa baris link (maks. 500 karakter). Markup WA `* _ ~` dihapus.

### 1.4 Render ulang di lonceng — `listNotifications`

```ts
// Render ulang dengan template bahasa akun saat ini, sehingga notifikasi lama ikut berganti bahasa (PRD §13.1).
const templates = new Map(await Promise.all(events.map(async (e) => [e, (await templatesFor(db, e))[v.language].body] as const)));
const rows = stored.map(({ vars, ...n }) => {
  const body = vars ? templates.get(n.event as NotifyEvent) : undefined;
  return body ? { ...n, ...inAppText(renderTemplate(body, localizeVars(vars!, v.language)), String(vars!.link ?? "")) } : n;
});
```

Karena `vars` disimpan (kolom `notifications.vars`, migrasi `0001`), saat user mengganti bahasa akun, notifikasi lama ikut tampil dalam bahasa baru dengan template terbaru. Baris tanpa `vars` ditampilkan apa adanya. `listNotifications` mengembalikan 30 terbaru + jumlah belum dibaca; `markNotificationsRead(v, ids?)` menandai sebagian atau semua.

### 1.5 Helper penerima & link

| Helper | Hasil |
|---|---|
| `teamByLevel(tx, "L1" \| "L2" \| "L3" \| "L4")` | Semua user vendor aktif dengan level tersebut |
| `orgApprovers(tx, orgId)` | User aktif organisasi dengan role `approver` |
| `links.ticket(no)` | `/t/C-2612-0014` |
| `links.card(id)` | `/board?card=12` |
| `links.release(v)` | `/rilis/v1.1` |
| `links.tasks()` / `links.tickets()` | `/tugas` / `/tiket` |

Short link ini diarahkan ke layar yang tepat (desktop/mobile, customer/tim) oleh route group `(links)` — lihat [08-api-dan-webhook.md §4](08-api-dan-webhook.md).

---

## 2. Daftar event — `notify-templates.ts`

`TemplateDef = { name, optional?, reminder?, id, en }`. Variabel ditulis `{nama}`; `renderTemplate` membiarkan placeholder yang tidak punya nilai.

- **`optional`**: user bisa mematikan **WA**-nya di halaman Akun (`OPTIONAL_EVENTS`; notifikasi in-app tetap dibuat). Customer tidak ditawari saklar `card_*`, `sla_warning`, `daily_digest`.
- **`reminder`**: worker hanya mengirimnya di jam kirim reminder (§4.2).

| Event | Nama | Penerima (dari pemanggil) | Dipicu oleh | Opsional | Reminder | PRD §10.2 |
|---|---|---|---|---|---|---|
| `ticket_created` | Tiket dibuat (grup) | Grup | `createTicket` (status NEW) | | | #1 |
| `l1_queue` | Tiket baru masuk antrian L1 | Semua L1 | `createTicket` (NEW) | | | #5 |
| `ticket_classified` | Tiket diklasifikasi | Pelapor (bila klasifikasi berubah) | `classify`, `decide` | | | #2 |
| `need_info` | Tim butuh info | Pelapor | `requestInfo` | | | #3 |
| `ticket_reply` | Balasan baru di tiket | Customer membalas → assignee tiket atau L1/L2; tim membalas → pelapor; UAT ditolak → assignee kartu atau L2 | `addMessage` (digest), `uatReject` | | | #4 |
| `ticket_mention` | Disebut di diskusi tiket | User yang di-mention | `addMessage` | ✔ | | — |
| `ticket_confirm` | Tiket dijawab, mohon konfirmasi | Pelapor | `answer` | | | (#17) |
| `escalate_l2` | Eskalasi ke L2 | Semua L2 | `escalate`, `createTicket` (CR pengganti) | | | #6 |
| `scope_submitted` | Ruang lingkup CR menunggu persetujuan | PIC tiket + Approver DSSP organisasi tiket | `submitScope` | | | #8 |
| `scope_reminder` | Pengingat mingguan ruang lingkup | PIC tiket + Approver DSSP, tembusan semua L2 | `slaTick` → `sendScopeReminder` (tiap `scopeReminderDays` HK) | | ✔ | #9 |
| `scope_decided` | Ruang lingkup disetujui / minta revisi / persetujuan dibatalkan (juga keputusan L4) | Semua L2 + L3 + grup (keputusan L4: + PIC) | `decideScope`, `resolveScopeDispute` | | | #10 |
| `scope_edited` | Ruang lingkup diedit tim Citius | PIC tiket + semua L2 + L3 + grup | `editScope` | | | — |
| `scope_mandays_request` | Ruang lingkup disetujui → tentukan mandays & jadwal | Semua L3 | `decideScope(approve)`, `resolveScopeDispute(approve)` | | | #7 |
| `scope_dispute` | Sengketa ruang lingkup ke L4 | Semua L4 | `escalateScopeDispute` | | | #11 |
| `card_assigned` | Kartu di-assign ke developer | Assignee baru (bukan diri sendiri) | `setAssignees` | ✔ | | #12 |
| `card_comment` | Komentar pada kartu | Assignee kartu selain penulis | `addCardComment` | ✔ | | — |
| `card_due` | Due date kartu H-1 / lewat | Assignee (+ L2 bila lewat) | job `card-due` | ✔ | ✔ | #13 |
| `ticket_in_dev` | Tiket Under Development | Pelapor | `decide(BUG)`, CR: mandays developer disimpan & kredit cukup (`{detail_cr}` = mandays, jadwal, "Ruang lingkup kini terkunci") | | | #14 |
| `ticket_uat` | Siap UAT | Pelapor | `sendTicketToUat` (kartu ke Siap UAT) | | | #15 |
| `uat_reminder` | Reminder UAT | Pelapor | `slaTick` (H+3) | | ✔ | #16 |
| `ticket_closed` | Tiket selesai di luar Release | Pelapor | `confirmResolved`, `autoCloseUnconfirmed` | | | #17 |
| `sla_warning` | SLA hampir/lewat | Sesuai jenis timer (lihat [06-alur-bisnis.md §2.4](06-alur-bisnis.md#24-badge--tindakan-otomatis)) | `slaTick` | ✔ | | #18 |
| `daily_digest` | Ringkasan harian tugas (08.00) | Setiap user vendor aktif ber-level yang punya tugas | job `daily-digest` | ✔ | | #19 |
| `release_published` | Release dipublish | Grup (semua tiket) + setiap pelapor (tiket miliknya) | `publishRelease` | | | #20 |
| `import_done` | Import tiket selesai | Grup (otomatis import customer / opsional tim) + pengimport **in-app saja** | `commitImport` | | | #21 |
| `cr_changed` | CR dibatalkan / dihentikan / diganti | Grup + semua L2 + assignee kartu | `cancelCR`, `closeCR`, `changeRequest` | | | #22 |
| `ticket_cancelled` | Tiket dibatalkan (Pertanyaan / Data Master / Bug) | Pelapor bila dibatalkan tim; semua L1 bila dibatalkan customer (tidak dikirim saat masih `NEW`) | `cancelTicket` | | | #22 |
| `wa_test` | Kirim tes nomor WA | Diri sendiri | `sendWaTest` | | | §11.6 |

Template default ditulis dua bahasa. Contoh (`scope_submitted`, ID):

```
Halo {nama},
Ruang lingkup CR *{no_tiket}* – {judul} sudah diajukan (v{versi}):
{daftar_item}
Mandays & jadwal ditentukan developer setelah disetujui.

Mohon tinjau & setujui di diskusi tiket:
{link}
```

Event MoU lama (`mou_*`, `dispute`) dihapus di v1.7; migrasi `0003` menghapus baris `wa_templates` & `user_notification_prefs` miliknya, serta mengembalikan template `ticket_in_dev` dan `cr_changed` ke bawaan kode.

### Mengubah template

Super Admin mengedit di Master Data → Template WA: `saveTemplate(v, { event, lang, body, isActive })` (izin `md_modules.update`, body ≥ 10 karakter, upsert `wa_templates` + audit). Seed mengisi semua event × 2 bahasa dari `NOTIFY_EVENTS`.

### Menambah event baru

1. Tambah entri di `NOTIFY_EVENTS` (nama, `id`, `en`, opsional `optional`/`reminder`).
2. Panggil `notify(tx, "<event>", …)` di service, di dalam transaksi.
3. Bila perlu, tambahkan baris `wa_templates` lewat seed / halaman Template (tanpa baris, default dipakai otomatis).
4. Tambahkan teks sistem baru di `src/i18n/system-text.ts` bila variabel berisi teks sistem yang perlu diterjemahkan.

---

## 3. WAHA

| Variabel env | Arti |
|---|---|
| `WAHA_URL` | Base URL WAHA. **Kosong = dry-run** |
| `WAHA_API_KEY` | Dikirim sebagai header `x-api-key` |
| `WAHA_SESSION` | Nama sesi WAHA (default `default`) |

```ts
async function wahaSend(chatId: string, text: string): Promise<void> {
  const base = process.env.WAHA_URL;
  if (!base) {
    log("[WA dry-run]", chatId, text.split("\n")[0]);
    return;
  }
  const res = await fetch(`${base.replace(/\/$/, "")}/api/sendText`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.WAHA_API_KEY ?? "" },
    body: JSON.stringify({ session: process.env.WAHA_SESSION ?? "default", chatId, text }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`WAHA ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
```

- `chatId` japri = `<digit nomor>@c.us` (`waChatId`); grup = `whatsapp.groupChatId` dari Pengaturan.
- **Dry-run**: tanpa `WAHA_URL`, worker hanya mencetak baris pertama pesan ke log dan **menandai baris `sent`** (termasuk `wa_test`, sehingga nomor ikut ditandai terverifikasi). Cocok untuk dev; seed juga mengosongkan `wa_outbox`.
- Pemantauan (Pengaturan → WhatsApp): `wahaStatus(v)` memanggil `GET <WAHA_URL>/api/sessions/<session>` → `connected` (`WORKING`), `scan_qr` (`SCAN_QR_CODE`), `disconnected`, `error`, atau `dry-run`. `outboxLog(v)` menampilkan 100 pesan terakhir.
- Verifikasi nomor: `sendWaTest(v)` mengantrekan `wa_test` (ditolak 429 bila tes sebelumnya masih `queued`); worker mengisi `users.wa_verified_at` saat pengiriman `wa_test` sukses. Mengubah nomor me-reset `wa_verified_at`.

---

## 4. Worker — `src/worker/index.ts`

```ts
const TZ = "Asia/Jakarta";
const JOBS = [
  { name: "sla-tick",        cron: "* * * * *",   run: () => slaTick() },
  { name: "card-due",        cron: "0 8 * * 1-5", run: () => cardDueReminders() },
  { name: "daily-digest",    cron: "0 8 * * 1-5", run: () => dailyDigest() },
  { name: "credit-rollover", cron: "10 0 * * *",  run: () => creditRollover() },
  { name: "housekeeping",    cron: "30 2 * * *",  run: () => housekeeping() },
];
```

- Jalankan: `npm run worker` (`tsx --env-file=.env src/worker/index.ts`). Butuh `DATABASE_URL`; memakai koneksi `db` yang sama dengan web app.
- pg-boss memakai skema PostgreSQL **`pgboss`**. Untuk setiap job: `createQueue`, `schedule(name, cron, null, { tz: "Asia/Jakarta" })`, `work(name, handler)`. Jadwal tersimpan di PostgreSQL, sehingga job cron tidak dobel walaupun ada lebih dari satu instance worker (lihat catatan webhook di §4.3 untuk loop outbox).
- Antrean WA & webhook **tidak** lewat pg-boss: `setInterval` 5 detik memanggil `processOutbox()` lalu `processWebhooks()`, dengan flag `busy` agar siklus tidak tumpang tindih.
- `SIGINT`/`SIGTERM` → hentikan interval dan `boss.stop()`.
- Semua fungsi di `jobs.ts` dirancang idempoten (aman dipanggil ulang). Untuk menguji tanpa menunggu jadwal, panggil fungsinya langsung (mis. dari tes, lihat [11-testing.md](11-testing.md)).

### 4.1 Ringkasan job

| Job | Jadwal (WIB) | Fungsi | Yang dilakukan |
|---|---|---|---|
| `sla-tick` | tiap menit | `slaTick()` | Periksa semua timer aktif & tidak dijeda (tiket belum dihapus): reminder, eskalasi, pengingat mingguan ruang lingkup (tanpa tutup otomatis), auto-accept UAT, auto-close konfirmasi; isi `breachedAt` timer tim yang lewat. Rincian per timer: [06-alur-bisnis.md §2.4](06-alur-bisnis.md#24-badge--tindakan-otomatis) |
| `card-due` | 08.00 Sen–Jum | `cardDueReminders()` | Kartu di luar kolom Done dengan `due_date ≤ besok` (WIB): `card_due` ke assignee; bila sudah lewat, juga ke L2 ("sudah lewat tenggat") |
| `daily-digest` | 08.00 Sen–Jum | `dailyDigest()` | Untuk setiap user vendor aktif ber-level: `myTasks()` → maks. 10 baris "• aksi: subjudul – judul" (+ "…dan N lainnya") → `daily_digest` |
| `credit-rollover` | 00.10 setiap hari | `creditRollover()` | Per organisasi customer: `rolloverIfDue()` lalu `processWaitingCredit()` (CR `WAITING_CREDIT` → Under Development bila saldo cukup) |
| `housekeeping` | 02.30 setiap hari | `housekeeping()` | Retensi (§4.4) |
| outbox | tiap 5 detik | `processOutbox(20)` | Kirim WA (§4.2) |
| webhook | tiap 5 detik | `processWebhooks(20)` | Kirim webhook (§4.3) |

### 4.2 Outbox WA — `processOutbox(limit = 20)`

1. Ambil maks. 20 baris `status = 'queued'` dan `not_before ≤ now`, urut `id`.
2. **Jam kirim reminder** (PRD §10.1): event ber-`reminder` hanya dikirim bila sekarang hari kerja dan di antara `whatsapp.reminderStart`–`reminderEnd`; di luar itu `not_before` digeser ke menit kerja berikutnya (`addWorkMinutes(now, 1, cal)`).
3. **Klaim** baris dengan optimistic update (`attempts = attempts + 1` hanya bila `attempts` belum berubah dan masih `queued`) → aman bila ada dua worker.
4. Kirim via `wahaSend`. Sukses → `sent`, `sentAt`. Gagal → `lastError`; bila `attempts ≥ 3` → `failed`, selain itu tetap `queued` dengan `not_before = now + 2^attempts menit` (backoff 2 → 4 menit).
5. **Rate limit**: jeda `whatsapp.rateSeconds` detik (default 3) setelah setiap baris yang diproses — mengikuti PRD §10.1 "1 pesan / 3 detik" untuk mengurangi risiko nomor diblokir.

Digest balasan tiket: `addMessage` memakai `dedupeKey: reply:<ticketId>` + `delayMinutes: replyDigestMinutes` (15). Pesan pertama menunggu 15 menit; balasan berikutnya dalam jendela itu tidak menambah WA baru (PRD §10.2 #4).

### 4.3 Webhook keluar — `processWebhooks(limit = 20)`

`emitWebhook(tx, event, payload)` (dipanggil di transaksi service) membuat satu `webhook_deliveries` per webhook aktif yang berlangganan event, dengan payload:

```json
{ "event": "ticket.status_changed", "occurredAt": "2026-12-07T02:15:00.000Z", "data": { "number": "C-2612/0025", "from": "UAT", "to": "READY_RELEASE", "at": "2026-12-07T02:15:00.000Z" } }
```

Worker:

1. Ambil delivery `queued` dengan `attempts < 3`.
2. Backoff: delivery yang pernah gagal dilewati sampai `now − createdAt ≥ 2^attempts menit`.
3. `POST` ke URL dengan body `JSON.stringify(payload)` dan header:

   | Header | Isi |
   |---|---|
   | `content-type` | `application/json` |
   | `x-pms-event` | nama event |
   | `x-pms-delivery` | id delivery (untuk idempotensi di penerima) |
   | `x-pms-signature` | `sha256=<hex HMAC-SHA256(body, signing secret)>` |

4. Timeout 10 detik. Status 2xx → `sent` (+ `responseCode`, `sentAt`). Selain itu → `attempts + 1`, `lastError`; setelah 3 kali → `failed`.

Berbeda dengan outbox WA, delivery webhook **tidak diklaim** sebelum dikirim. Bila menjalankan lebih dari satu instance worker, delivery yang sama bisa terkirim dua kali — penerima sebaiknya idempoten berdasarkan `X-PMS-Delivery`.

Signing secret disimpan terenkripsi AES-256-GCM (`secretEnc`, kunci diturunkan dari `BETTER_AUTH_SECRET`) dan didekripsi worker saat menandatangani. Daftar event, bentuk `data`, dan contoh verifikasi: [08-api-dan-webhook.md §3](08-api-dan-webhook.md).

### 4.4 Retensi — `housekeeping()`

| Data | Aturan |
|---|---|
| `ticket_drafts` | Lebih tua dari `ticket.draftExpiryDays` (7 hari) dihapus (`purgeExpiredDrafts`) |
| `audit_logs` | > 730 hari (2 tahun, PRD §11.8) dihapus |
| `notifications` | Sudah dibaca dan > 90 hari dihapus |
| `wa_outbox` | Status `sent` dan > 30 hari dihapus |
| `sessions` | Sudah kedaluwarsa dihapus |

`webhook_deliveries` dan baris outbox `failed` tidak dihapus otomatis.

---

## 5. Batas laju & jendela kirim — ringkasan

| Mekanisme | Nilai default | Sumber |
|---|---|---|
| Jeda antar pesan WA (per worker) | 3 detik | `whatsapp.rateSeconds` |
| Jam kirim reminder (`scope_reminder`, `uat_reminder`, `card_due`) | 08:00–17:00 hari kerja | `whatsapp.reminderStart/End` + `workHours` + `holidays` |
| Digest balasan tiket | 1 WA / 15 menit / tiket / penerima | `whatsapp.replyDigestMinutes` |
| Retry WA | 3 percobaan, backoff 2ⁿ menit | `processOutbox` |
| Retry webhook | 3 percobaan, backoff 2ⁿ menit sejak dibuat | `processWebhooks` |
| Pengingat ruang lingkup | 1 per tiket per interval (`scopeReminderDays` HK, default mingguan); bisa dimatikan | kunci `w<n>` di `reminders_sent` timer `scope_approval`; `sla.scopeReminderEnabled/Days` |
| Saklar pribadi | Hanya event `optional` | `user_notification_prefs` |
