# 04 · Database

Skema PostgreSQL 17 Citius PMS, cara mengubahnya (migrasi Drizzle), data awal (seed), serta konvensi soft delete dan zona waktu.
Acuan bisnis: PRD §14 (Model Data). Gambaran arsitektur ada di [01-arsitektur.md](01-arsitektur.md); cara menyalakan database lokal ada di [02-setup-dan-menjalankan.md](02-setup-dan-menjalankan.md).

## Ringkasan

| Hal | Lokasi |
|---|---|
| Definisi skema (sumber kebenaran) | [`src/server/db/schema/*.ts`](../src/server/db/schema/) — `enums.ts`, `identity.ts`, `tickets.ts`, `work.ts`, `system.ts`, di-re-export oleh `index.ts` |
| Koneksi & helper | [`src/server/db/index.ts`](../src/server/db/index.ts) — `db`, `DB`, `Tx`, `schema`, `outer()` |
| Migrasi SQL hasil generate | [`drizzle/`](../drizzle/) (`0000_init.sql`, `0001_fantastic_magik.sql`, `0002_rainy_tag.sql`, `meta/`) |
| Konfigurasi drizzle-kit | [`drizzle.config.ts`](../drizzle.config.ts) |
| Runner migrasi | [`src/server/db/migrate.ts`](../src/server/db/migrate.ts) |
| Seed data demo | [`src/server/db/seed.ts`](../src/server/db/seed.ts) |

Total **42 tabel** di skema `public` (+ skema `pgboss` milik worker, lihat [07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md)).

---

## 1. Koneksi: `src/server/db/index.ts`

```ts
const client = globalForDb.pmsSql ?? postgres(url, { max: 10 });
if (process.env.NODE_ENV !== "production") globalForDb.pmsSql = client;

export const db = drizzle(client, { schema, casing: "snake_case" });
export type DB = typeof db;
/** Transaksi atau koneksi biasa - service menerima keduanya. */
export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0] | DB;
```

- Driver: `postgres` (postgres.js), pool maks. 10 koneksi. Dipakai **bersama** oleh Next.js dan worker (`npm run worker`).
- Di dev, client disimpan di `globalThis.pmsSql` agar hot reload tidak membuka pool baru terus-menerus.
- `DATABASE_URL` wajib; tanpa itu modul langsung melempar error saat diimpor.
- `casing: "snake_case"`: properti TypeScript ditulis camelCase (`reportedAt`), kolom SQL otomatis snake_case (`reported_at`). Konfigurasi yang sama ada di `drizzle.config.ts` — **keduanya harus tetap sama**.

### Pola `Tx`

Hampir semua fungsi service yang mengubah data menerima `tx: Tx` (atau membuka `db.transaction(...)` sendiri) agar beberapa langkah (ubah status, timeline, audit, notifikasi, webhook) ter-commit / ter-rollback bersama. Karena `Tx` adalah union transaksi **atau** `db`, fungsi baca seperti `getSetting(key, tx = db)` bisa dipanggil di dalam maupun di luar transaksi.

```ts
// contoh: src/server/services/tickets.ts
export async function createTicket(v: Viewer, raw: CreateTicketInput, opts: { ...; tx?: Tx } = {}) {
  const run = async (tx: Tx) => { /* insert tiket, timer SLA, notify, webhook */ };
  return opts.tx ? run(opts.tx) : db.transaction(run);
}
```

Pola "pakai `tx` dari pemanggil bila ada" dipakai `createTicket`, `closeCR`, `createUser` agar bisa dirangkai (mis. `changeRequest` = `createTicket` + `closeCR` dalam satu transaksi).

### Helper `outer()` — kenapa ada

```ts
/**
 * Referensi kolom tabel luar di dalam subquery: selalu `"tabel"."kolom"`.
 * Drizzle menulis `${schema.x.id}` sebagai `"id"` saja pada select satu tabel, sehingga di dalam
 * subquery nama itu malah merujuk ke tabel subquery (hasil salah tanpa error).
 */
export const outer = (table: string, column = "id") => sql.raw(`"${table}"."${column}"`);
```

Masalahnya: pada `db.select({...}).from(schema.mous)` (satu tabel, tanpa join), Drizzle merender `${schema.mous.id}` sebagai **`"id"` tanpa nama tabel**. Di dalam subquery berkorelasi seperti `(select count(*) from mou_items mi where mi.mou_id = "id")`, PostgreSQL me-resolve `"id"` ke tabel **terdekat** — yaitu `mou_items` — sehingga kondisi menjadi `mi.mou_id = mi.id`. Query tetap jalan, hasilnya salah, dan tidak ada error.

Selalu gunakan `outer()` untuk merujuk tabel luar di subquery `sql\`...\``:

```ts
// src/server/services/mou.ts - listMous()
itemCount: sql<number>`(select count(*)::int from ${schema.mouItems} mi
  where mi.mou_id = ${outer("mous")} and mi.removed_at is null)`,

// kolom selain id
createdBy: sql<string | null>`(select u.name from ${schema.users} u where u.id = ${outer("releases", "created_by")})`,
```

Argumen `outer()` adalah **nama tabel SQL** (snake_case) dan **nama kolom SQL**, bukan properti TypeScript. Contoh pemakaian lain: `admin.ts` (`listUsers`, `listRoles`, `listModules`), `release.ts`, `import.ts` (`cancelBatch`), `docs-extra.ts`.

---

## 2. Enum (`enums.ts`)

Setiap enum didefinisikan sebagai array `as const` (dipakai juga oleh service & UI) lalu dibungkus `pgEnum`.

| Konstanta TS | Tipe PostgreSQL | Nilai | Acuan PRD |
|---|---|---|---|
| `ORG_TYPES` | `org_type` | `customer`, `vendor` | §14 |
| `LEVELS` | `level` | `L1`, `L2`, `L3`, `L4` | §7.2 |
| `LANGUAGES` | `language` | `id`, `en` | §11.6 |
| `DATA_SCOPES` | `data_scope` | `all`, `org`, `own` | §5.1 |
| `TICKET_STATUSES` | `ticket_status` | `DRAFT`, `NEW`, `TRIAGE`, `NEED_INFO`, `ANALYSIS`, `MOU_DRAFTING`, `MOU_WAITING_SIGN`, `DISPUTE`, `WAITING_CREDIT`, `IN_DEVELOPMENT`, `UAT`, `READY_RELEASE`, `CLOSED`, `CANCELLED`, `TERMINATED` | §7.3 |
| `CLASSIFICATIONS` | `classification` | `QUESTION`, `DATA_MASTER`, `BUG`, `CR` | §7.1 |
| `CLASSIFICATION_STAGES` | `classification_stage` | `initial`, `final` | §14 |
| `REQUEST_TYPES` | `request_type` | `BUG`, `CR`, `QUESTION` (jenis pilihan customer di Buat Tiket) | §8.3 |
| `PRIORITIES` | `priority` | `CRITICAL`, `HIGH`, `NORMAL` | §7.4 |
| `URGENCIES` | `urgency` | `URGENT`, `NORMAL`, `LOW` | §8.3 |
| `RESPONSE_STATUSES` | `response_status` | `PENDING`, `ON_TIME`, `LATE` | §7.7 kolom 10 |
| `SLA_KINDS` | `sla_kind` | `response`, `classify`, `fix`, `mou_draft`, `mou_sign`, `uat`, `confirm` | §7.5 |
| `MOU_STATUSES` | `mou_status` | `draft`, `waiting_sign`, `signed`, `waiting_credit`, `rejected`, `dispute`, `expired`, `cancelled` | §11.1 |
| `SIGN_DECISIONS` | `sign_decision` | `approve`, `reject` | §11.2 |
| `CREDIT_KINDS` | `credit_kind` | `topup`, `allocate`, `consume`, `unallocate`, `carry_over`, `expire` | §11.4 |
| `RELEASE_STATUSES` | `release_status` | `draft`, `published` | §11.3 |
| `OUTBOX_STATUSES` | `outbox_status` | `queued`, `sent`, `failed` (dipakai `wa_outbox` & `webhook_deliveries`) | §10.1 |
| `AUDIT_ACTIONS` | `audit_action` | `create`, `update`, `delete`, `approve`, `login` | §11.8 |
| `ATTACHMENT_OWNERS` | `attachment_owner` | `ticket`, `message`, `card`, `mou`, `release`, `import` | §14 |
| `IMPORT_STATUSES` | `import_status` | `done`, `cancelled` | §7.8 |
| `BOARD_SYSTEM_KEYS` | `board_system_key` | `todo`, `uat`, `done` | §9.2 |

Tipe turunan yang diekspor: `TicketStatus`, `Classification`, `RequestType`, `Priority`, `Urgency`, `Level`, `DataScope`, `SlaKind`, `MouStatus`, `CreditKind`, `AuditAction`, `Language`.

> Menambah nilai enum = perubahan skema (`ALTER TYPE ... ADD VALUE`) → wajib `npm run db:generate`. Perhatikan juga tabel/label yang memetakan enum di UI (mis. `TICKET_STATUS` di `src/lib/ticket-status.ts`, lihat [06-alur-bisnis.md](06-alur-bisnis.md)).

---

## 3. Diagram ER (entitas utama)

Diagram di bawah hanya memuat tabel inti dan relasi FK utamanya. Tabel Better Auth, preferensi, dan tabel sistem dirinci di §4.

```mermaid
erDiagram
    organizations ||--o{ users : "org_id"
    roles ||--o{ users : "role_id"
    roles ||--o{ role_permissions : "role_id"
    organizations ||--o{ tickets : "org_id"
    users ||--o{ tickets : "reporter_id / assignee_id"
    modules ||--o{ tickets : "module_id"
    import_batches ||--o{ tickets : "import_batch_id"
    tickets ||--o{ ticket_messages : "ticket_id"
    ticket_messages ||--o{ ticket_message_mentions : "message_id"
    users ||--o{ ticket_message_mentions : "user_id"
    tickets ||--o{ ticket_events : "ticket_id"
    tickets ||--o{ sla_timers : "ticket_id"
    tickets ||--o{ ticket_fields : "ticket_id"
    organizations ||--o{ mous : "org_id"
    mous ||--o{ mou_items : "mou_id"
    tickets ||--o{ mou_items : "ticket_id (1 aktif)"
    mous ||--o{ mou_signatures : "mou_id"
    organizations ||--o{ credit_periods : "org_id"
    credit_periods ||--o{ credit_ledger : "period_id"
    mou_items ||--o{ credit_ledger : "mou_item_id"
    releases ||--o{ release_items : "release_id"
    tickets ||--o| release_items : "ticket_id (unik)"
    boards ||--o{ board_columns : "board_id"
    board_columns ||--o{ cards : "column_id"
    tickets ||--o| cards : "ticket_id"
    cards ||--o{ card_assignees : "card_id"
    users ||--o{ card_assignees : "user_id"
    cards ||--o{ card_checklist_items : "card_id"
    cards ||--o{ card_comments : "card_id"
    users ||--o{ notifications : "user_id"
    webhooks ||--o{ webhook_deliveries : "webhook_id"
```

Relasi **tanpa FK** (perlu dijaga di service):

| Kolom | Merujuk ke | Catatan |
|---|---|---|
| `tickets.replaces_ticket_id` | `tickets.id` | CR pengganti (PRD §11.5); diisi `createTicket(..., { replacesTicketId })` |
| `credit_ledger.release_id` | `releases.id` | Diisi `consumeItem(..., releaseId)` saat Publish Rilis |
| `attachments.owner_id` | tabel sesuai `owner_type` | Polimorfik; `0` = unggahan pending (belum ditautkan) |
| `cards.ticket_id` | `tickets.id` | Ada FK, tetapi "1 kartu per tiket" dijaga di `createCardForTicket()` (bukan unique index) |

---

## 4. Tabel per domain

Konvensi umum: PK integer `generatedByDefaultAsIdentity()` (kecuali tabel Better Auth yang memakai `text` id/UUID), timestamp selalu `timestamp with time zone`, kolom tanggal murni `date` dengan `mode: "string"` (dibaca sebagai `"YYYY-MM-DD"`). Mandays memakai `numeric(6,1)`:

```ts
/** Mandays disimpan numeric(6,1) - boleh setengah hari (0,5 md). Dibaca sebagai string → `Number()`. */
const mandays = () => numeric({ precision: 6, scale: 1 });
```

> Kolom numeric dikembalikan driver sebagai **string**. Selalu konversi dengan `Number(...)` sebelum aritmetika, dan tulis kembali dengan `.toFixed(1)` (lihat `credit.ts`, `mou.ts`).

### 4.1 Identitas & akses — `identity.ts`

| Tabel | Fungsi | Kolom kunci | Relasi / indeks |
|---|---|---|---|
| `organizations` | Pihak: DSSP (`customer`) dan Citius (`vendor`). PRD §14 | `name`, `short_name`, `type` (`org_type`) | — |
| `roles` | Role bawaan & custom. PRD §5.1 | `system_key` (unik; `pic`, `approver`, `l1`…`l4`, `super_admin`; null = custom), `name`, `description`, `org_type`, `is_system`, `is_locked` (Super Admin), `updated_by`, `created_at/updated_at` | — |
| `role_permissions` | Matriks izin per role × fitur | PK (`role_id`, `feature_key`); `can_view/create/update/delete/approve/export`, `data_scope` (default `all`) | FK `role_id` → `roles` **ON DELETE CASCADE** |
| `users` | Tabel `user` Better Auth **diperluas** kolom PMS (satu tabel, tanpa duplikasi) | `id` text, `name`, `email` (unik; sintetis `<username>@pms.local`), `username` (unik), `display_username`, `org_id`, `role_id`, `level` (`L1`–`L4`, null untuk customer), `job_title` (dicatat di tanda tangan MoU), `wa_number`, `wa_verified_at`, `language`, `is_active` | FK `org_id`, `role_id`; indeks `org_id`, `role_id` |
| `sessions` | Sesi Better Auth (90 hari bergulir) | `token` (unik), `expires_at`, `ip_address`, `user_agent`, `user_id` | FK → `users` CASCADE; indeks `user_id` |
| `accounts` | Kredensial Better Auth; password hash di `password` (provider `credential`) | `account_id`, `provider_id`, `user_id`, `password`, token OAuth (tidak dipakai) | FK → `users` CASCADE; indeks `user_id` |
| `verifications` | Tabel wajib Better Auth (tidak dipakai alur PMS) | `identifier`, `value`, `expires_at` | — |
| `user_notification_prefs` | Saklar WA per event opsional. **Baris tidak ada = aktif** | PK (`user_id`, `event_key`), `wa_enabled` | FK → `users` CASCADE |
| `user_table_prefs` | Preferensi tabel (kolom tampil, page size, sort). PRD §14 | `table_key`, `visible_columns` jsonb, `page_size`, `sort` jsonb | unique (`user_id`, `table_key`) |

Konfigurasi Better Auth atas tabel ini dijelaskan di [05-auth-rbac.md](05-auth-rbac.md).

### 4.2 Tiket — `tickets.ts`

| Tabel | Fungsi | Kolom kunci | Relasi / indeks |
|---|---|---|---|
| `modules` | Master modul Intraweb + kata kunci deteksi (PRD §8.2 opsi B) | `name` (unik), `keywords text[]`, `is_active`, `position` | — |
| `counters` | Penghitung nomor dokumen. Kunci `ticket` dan `mou`; **tidak reset per bulan** | `key` PK, `value` | Diakses `nextNumber()` (atomic `INSERT … ON CONFLICT DO UPDATE … RETURNING`) |
| `import_batches` | Satu baris per import Excel (PRD §7.8) | `org_id`, `file_name`, `file_url`, `uploaded_by`, `total_rows/success_rows/failed_rows`, `options` jsonb (`notifyGroup`, `createCards`, `audience`), `status` (`done`/`cancelled`), `cancelled_at` | FK `org_id`, `uploaded_by` |
| `tickets` | Tiket (PRD §14 + kolom tabel §7.7) | lihat tabel di bawah | FK `org_id`, `reporter_id`, `module_id`, `assignee_id`, `updated_by`, `import_batch_id`; indeks (`org_id`,`status`), `reporter_id`, `assignee_id`; **unique parsial** `legacy_number` `WHERE legacy_number is not null and deleted_at is null` |
| `ticket_fields` | Field tambahan bebas (key/value). PRD §14 | PK (`ticket_id`, `key`), `value` | FK → `tickets` CASCADE |
| `ticket_messages` | Thread diskusi; `is_internal = true` tidak pernah tampil ke customer | `author_id` (null = pesan sistem), `body`, `is_internal`, `kind` (`comment`, `system`, `uat_note`, `follow_up`, `answer`, `info_request`), `created_at` | FK → `tickets` CASCADE; indeks (`ticket_id`,`created_at`) |
| `ticket_message_mentions` | User yang di-mention `@Nama` di pesan (migrasi `0002`) | PK (`message_id`, `user_id`) | FK → `ticket_messages` CASCADE, → `users` CASCADE; indeks `user_id` |
| `ticket_events` | Timeline + jejak status (PRD §14) | `actor_id` (null = Sistem), `from_status`, `to_status`, `note`, `created_at` | FK → `tickets` CASCADE; indeks (`ticket_id`,`created_at`) |
| `ticket_drafts` | Draft halaman Buat Tiket, 1 per user (PRD §8.5 no. 5) | `user_id` (unik), `answers` jsonb, `step`, `updated_at` | FK → `users` CASCADE |
| `sla_timers` | Timer SLA per tiket per jenis (PRD §7.5) | `kind`, `started_at`, `due_at`, `target_minutes` (menit kerja, **dibekukan** saat timer dibuat), `paused_at`, `paused_minutes`, `completed_at`, `breached_at`, `reminders_sent text[]` (kunci reminder yang sudah terkirim) | FK → `tickets` CASCADE; indeks (`ticket_id`,`kind`), `due_at` |
| `attachments` | Lampiran (file di disk `STORAGE_DIR`) | `owner_type`, `owner_id` (0 = pending), `file_name`, `file_url` (path relatif), `mime`, `size`, `uploaded_by` | indeks (`owner_type`,`owner_id`) |
| `holidays` | Master hari libur (tab Jam Kerja, PRD §11.7) | `date` PK (`YYYY-MM-DD`), `name` | Dibaca `loadCalendar()` |

Kolom penting `tickets`:

| Kolom | Arti |
|---|---|
| `number` | Unik, format `C-YYMM/NNNN` (YYMM dari Tgl Lapor WIB, NNNN berjalan) — `nextTicketNumber()` |
| `reporter_id` / `reporter_name` | Pelapor user; `reporter_name` untuk pelapor import yang tidak cocok user (`"<nama> (eksternal)"`) |
| `reported_at` | Tgl & Jam Lapor |
| `status`, `status_before_info` | Status internal; status sebelum `NEED_INFO` dipulihkan saat customer membalas (PRD §7.4) |
| `classification`, `classification_stage` | Klasifikasi awal (L1) / final (L2) |
| `type_suggested` | Jenis yang dipilih customer (`request_type`) |
| `response_status`, `responded_at` | Status Respon vs SLA respon awal (PRD §7.7 kolom 10) |
| `priority`, `urgency` | Prioritas (tim) vs urgensi (customer) |
| `current_level` | `L1`…`L4` (text, bukan enum) |
| `assignee_id` | Penanggung jawab; untuk tiket berkartu = assignee kartu pertama |
| `sla_paused`, `customer_side_issue` | Tanda "Gangguan sisi DSSP" (PRD §7.2) — SLA tim dijeda |
| `baseline_ref`, `follow_up_note`, `developer_analysis`, `expected_result` | Kolom isian tim/customer (PRD §7.7) |
| `closed_at`, `close_reason` | Diisi otomatis saat masuk status final (`CLOSED`/`CANCELLED`/`TERMINATED`) |
| `replaces_ticket_id` | CR pengganti dari tiket lain (PRD §11.5) |
| `deleted_at` | Soft delete (lihat §6) |
| `legacy_number`, `import_batch_id` | Asal import (PRD §7.8) |

### 4.3 MoU, kredit, release, Kanban — `work.ts`

| Tabel | Fungsi | Kolom kunci | Relasi / indeks |
|---|---|---|---|
| `mous` | MoU untuk 1..n CR (PRD §11.1) | `number` (unik, `MOU-YYMM-NNNN`), `org_id`, `revision`, `total_mandays`, `schedule_start/end`, `signer_role` (`pic`/`approver`, ditetapkan saat dikirim), `status`, `terms`, `sent_at`, `sign_due_at`, `signed_at`, `pdf_url`, `doc_hash`, `created_by` | indeks (`org_id`,`status`) |
| `mou_items` | 1 baris per CR di MoU | `mou_id`, `ticket_id`, `scope`, `out_of_scope`, `mandays`, `schedule_start/end`, `removed_at` (item dikeluarkan, riwayat tetap), `position` | FK `mou_id` CASCADE, `ticket_id`; **unique parsial `mou_items_active_ticket_uq` (`ticket_id`) `WHERE removed_at is null`** = 1 CR hanya di 1 MoU aktif; indeks `mou_id` |
| `mou_signatures` | Jejak tanda tangan per revisi (PRD §11.2 no. 4) | `revision`, `user_id`, `signer_name`, `signer_title`, `decision`, `reason`, `ip`, `user_agent`, `doc_hash`, `signed_at` | FK `mou_id` CASCADE |
| `credit_periods` | Periode kredit per organisasi | `start_date`, `end_date`, `initial_mandays`, `carried_over`, `closed_at` (null = periode berjalan) | FK `org_id` |
| `credit_ledger` | Ledger kredit (PRD §11.4) | `kind`, `mandays` (bertanda: + untuk topup/carry_over, − untuk consume/expire; allocate/unallocate = besaran alokasi), `available_after` (saldo Tersedia berjalan), `mou_item_id`, `release_id`, `reference`, `note`, `created_by` | FK `org_id`, `period_id`, `mou_item_id`; indeks (`org_id`,`created_at`) |
| `releases` | Release Version (PRD §11.3) | `version` (unik), `release_date`, `summary`, `status`, `published_at`, `published_by`, `pdf_url` | — |
| `release_items` | Tiket dalam release | `release_id`, `ticket_id` (**unik global**: 1 tiket hanya di 1 release), `change_note` | FK `release_id` CASCADE, `ticket_id` |
| `boards` | Papan Kanban (MVP: satu papan, `DEFAULT_BOARD_ID = 1`) | `name` | — |
| `board_columns` | Kolom papan | `name`, `position`, `system_key` (`todo` = tujuan kartu baru/UAT gagal; `uat`, `done` terkunci) | FK `board_id` CASCADE |
| `cards` | Kartu Kanban (dari tiket atau internal) | `column_id`, `ticket_id` (null = kartu internal), `title`, `description`, `labels text[]`, `priority`, `due_date`, `mandays`, `position`, `uat_note`, `terminated` (CR dihentikan, terkunci di Done) | FK `board_id`, `column_id`, `ticket_id`; indeks (`column_id`,`position`), `ticket_id` |
| `card_assignees` | Assignee kartu | PK (`card_id`, `user_id`) | FK `card_id` CASCADE |
| `card_checklist_items` | Checklist kartu | `text`, `is_done`, `position` | FK `card_id` CASCADE |
| `card_comments` | Komentar internal kartu (tidak pernah ke customer) | `author_id`, `body`, `created_at` | FK `card_id` CASCADE |

### 4.4 Sistem — `system.ts`

| Tabel | Fungsi | Kolom kunci | Relasi / indeks |
|---|---|---|---|
| `settings` | Isi halaman Pengaturan, 1 baris per grup (`sla`, `workHours`, `mou`, `credit`, `ticket`, `whatsapp`, `general`, `ai`, `api`) | `key` PK, `value` jsonb, `updated_by`, `updated_at` | Skema & default di `src/lib/settings-schema.ts` |
| `audit_logs` | Audit Log (PRD §11.8). Tidak ada service yang meng-update baris | `actor_id` (null = Sistem), `actor_name`, `actor_role`, `module`, `entity`, `entity_id`, `action`, `old_value`/`new_value` jsonb, `ip`, `user_agent` | indeks `created_at`, (`module`,`action`) |
| `notifications` | Notifikasi in-app (lonceng) | `user_id`, `event`, `title`, `body`, `vars` jsonb (variabel template saat dikirim; migrasi `0001`), `link`, `read_at` | FK → `users` CASCADE; indeks (`user_id`,`created_at`) |
| `wa_outbox` | Antrean pesan WhatsApp (PRD §10.1) | `event`, `chat_id`, `recipient_user_id`, `message`, `status`, `attempts`, `last_error`, `dedupe_key`, `not_before`, `sent_at` | indeks (`status`,`not_before`), `dedupe_key` |
| `wa_templates` | Template per event & bahasa | `event`, `lang`, `name`, `body`, `is_active` | unique (`event`,`lang`) |
| `api_keys` | API key publik v1 | `org_id`, `name`, `description`, `prefix` (10 karakter awal), `key_hash` (SHA-256, unik), `scopes text[]`, `expires_at`, `last_used_at`, `revoked_at`, `created_by` | FK `org_id` |
| `webhooks` | Konfigurasi webhook keluar (praktiknya 1 baris) | `url`, `events text[]`, `secret_enc` (AES-256-GCM, bukan hash), `is_active` | — |
| `webhook_deliveries` | Antrean & log pengiriman webhook | `event`, `payload` jsonb, `status`, `attempts`, `response_code`, `last_error`, `sent_at` | FK `webhook_id` CASCADE |

Rincian pemakaian `notifications`, `wa_outbox`, `webhook_deliveries` ada di [07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md); `api_keys` & `webhooks` di [08-api-dan-webhook.md](08-api-dan-webhook.md).

---

## 5. Migrasi

| Perintah | Isi `package.json` | Kegunaan |
|---|---|---|
| `npm run db:generate` | `drizzle-kit generate` | Bandingkan `src/server/db/schema/index.ts` dengan snapshot terakhir di `drizzle/meta/` → tulis file SQL baru di `drizzle/` |
| `npm run db:migrate` | `tsx --env-file=.env src/server/db/migrate.ts` | Terapkan migrasi yang belum jalan (tabel `__drizzle_migrations`). Dipakai juga saat deploy |
| `npm run db:seed` | `tsx --env-file=.env src/server/db/seed.ts` | **Menghapus seluruh data** lalu mengisi data demo |
| `npm run db:reset` | `npm run db:migrate && npm run db:seed` | Migrasi + seed ulang |

```ts
// drizzle.config.ts
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/server/db/schema/index.ts",
  out: "./drizzle",
  casing: "snake_case",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
```

Riwayat migrasi yang ada:

| File | Isi |
|---|---|
| `0000_init.sql` | Semua enum, 41 tabel, FK, indeks awal |
| `0001_fantastic_magik.sql` | `ALTER TABLE "notifications" ADD COLUMN "vars" jsonb;` |
| `0002_rainy_tag.sql` | Tabel `ticket_message_mentions` + FK + indeks `user_id` |

Alur mengubah skema:

1. Ubah file di `src/server/db/schema/`.
2. `npm run db:generate` → periksa SQL yang dihasilkan (nama file acak dari drizzle-kit boleh dibiarkan).
3. `npm run db:migrate` di lokal, jalankan tes ([11-testing.md](11-testing.md)).
4. Commit **skema + file SQL + `drizzle/meta/*`** bersamaan. Jangan mengedit migrasi yang sudah ter-commit/ter-deploy; buat migrasi baru.

Catatan: `drizzle.config.ts` membaca `DATABASE_URL` dari environment — drizzle-kit tidak otomatis memuat `.env` seperti skrip `tsx --env-file`. Cara men-deploy migrasi di produksi: [13-deploy-operasional.md](13-deploy-operasional.md).

---

## 6. Seed (`src/server/db/seed.ts`)

```ts
/**
 * `npm run db:seed` - isi database dengan data awal + data contoh yang konsisten dengan mockup
 * (PRD §19 keputusan 06-12-2026). Data contoh dibentuk lewat service sungguhan sebagai persona
 * masing-masing, sehingga timeline, SLA, kartu, ledger kredit, dan audit log ikut terisi.
 *
 * PERINGATAN: menghapus seluruh isi database.
 */
```

`reset()` menjalankan `TRUNCATE ... RESTART IDENTITY CASCADE` untuk semua tabel di skema `public` kecuali `__drizzle_migrations`. Fungsi `seed()` juga diekspor (dipakai tes); bila file dijalankan langsung, `seed()` dieksekusi.

### Data master

| Data | Isi |
|---|---|
| Organisasi | `PT DSSP Power Sumsel` (`DSSP`, customer), `PT Citius Solusi Indonesia` (`Citius`, vendor) |
| Role | 7 role bawaan via `ensureSystemRoles()` + matriks default (`src/lib/rbac.ts`) |
| Modul (11) | SLP, Leave Permit, Overtime, Car Request, Medical, Training, ATK, Canteen, Helpdesk IT, Website, Workflow Approval — masing-masing dengan kata kunci (`"approval"` sengaja tidak dipakai agar "rubah flow approval SLP" terdeteksi SLP, PRD §16) |
| Hari libur | 8 tanggal (25–26 Des 2026 s.d. 17 Agu 2027) |
| Template WA | Semua event `NOTIFY_EVENTS` × `id`/`en` |
| Board | `id = 1` "Board Intraweb DSSP": To Do (`todo`), In Progress, Review / Testing, Siap UAT (`uat`), Done (`done`) |
| Kredit | Periode berjalan DSSP dibuat `currentPeriod()` dari default Pengaturan (60 md, tahunan, mulai 2026-12-01) |

### Akun demo (password semua: `citius123`)

| Username | Nama | Organisasi | Role | Level |
|---|---|---|---|---|
| `admin` | Super Admin Citius | Citius | Super Admin | — |
| `reza` | Reza Pratama | Citius | L1 – Operation | L1 |
| `maya` | Maya Anggraini | Citius | L1 – Operation | L1 |
| `sari` | Sari Wulandari | Citius | L2 – Project Supervisor | L2 |
| `dimas` | Dimas Saputra | Citius | L3 – Developer | L3 |
| `fajar` | Fajar Nugroho | Citius | L3 – Developer | L3 |
| `hendra` | Hendra Gunawan | Citius | L4 – Management | L4 |
| `budi.s` | Budi Santoso (IT Manager) | DSSP | Approver DSSP | — |
| `andi.w` | Andi Wijaya (HRGA Manager) | DSSP | Approver DSSP | — |
| `rina.o` | Rina Oktavia (HR Staff) | DSSP | PIC DSSP | — |
| `dewi.l` | Dewi Lestari (GA Staff – Kantin) | DSSP | PIC DSSP | — |

`admin` dibuat langsung oleh `bootstrapAdmin()` (belum ada pelaku untuk audit); user lain dibuat lewat `createUser()` atas nama admin. Semua nomor WA ditandai terverifikasi.

### Skenario contoh

Tiket dibentuk dengan memanggil service sebagai persona (mis. `respond(reza, …)`, `decide(sari, …)`, `signMou(budi, …)`), lalu `reported_at` di-backdate. Counter di-set agar nomor sesuai mockup.

| Tiket | Kondisi akhir |
|---|---|
| C-2612/0002 (Bug ATK), C-2612/0004 (CR Website) | `CLOSED`, dirilis di **v1.1** (published); 0004 lewat MoU yang di-rename menjadi `MOU-2611-0003` |
| C-2612/0006, C-2612/0014 (CR) | `MOU-2612-0002` disetujui Budi (4 md); kartu, 0014 di kolom In Progress |
| C-2612/0009 (Bug Helpdesk) | Lolos UAT → `READY_RELEASE` |
| C-2612/0018, 0022, 0026 (CR) | `MOU-2612-0007` menunggu tanda tangan Approver (6 md > batas 5) |
| C-2612/0025 (Bug Car Request) | `UAT` |
| C-2612/0027 (Pertanyaan Medical) | `NEED_INFO` |
| C-2612/0029 (Bug Training) | `TRIAGE`, klasifikasi awal BUG |
| C-2612/0031 (Canteen) | `NEW` |
| C-2612/0033, 0035 (CR) | `MOU-2612-0008` draft |
| Kartu internal | "Backup bulanan database Intraweb", assignee Dimas |

Di akhir, counter tiket di-set 35 dan **seluruh `wa_outbox` dihapus** agar seed tidak membanjiri nomor demo.

---

## 7. Soft delete (`deleted_at`)

Hanya tabel `tickets` yang memakai soft delete. Sumber `deleted_at` terisi:

| Sumber | Fungsi | Catatan |
|---|---|---|
| Hapus tiket (Super Admin/L4) | `deleteTicket()` di `tickets.ts` | Wajib alasan ≥ 10 karakter; ditolak bila tiket sudah punya kartu, item MoU aktif, atau release item; timer SLA diselesaikan; alasan dicatat di Audit Log (`newValue.reason`) |
| Batalkan batch import ≤ 24 jam | `cancelBatch()` di `import.ts` | Semua tiket batch di-soft-delete, timer diselesaikan, kartu batch **dihapus fisik** |

Aturan saat menulis query:

- `getTicketForUpdate()` / `getTicketByNumber()` (`ticket-core.ts`) melempar `NotFoundError` untuk tiket ber-`deleted_at`.
- Query daftar/laporan wajib menambah `isNull(schema.tickets.deletedAt)` (lihat `ticket-query.ts`, `reports.ts`, `release.ts`, `mou.ts`, `jobs.ts` `slaTick`).
- Unique index `legacy_number` bersyarat `deleted_at is null`, sehingga nomor lama bisa diimport ulang setelah batch dibatalkan. Nomor tiket (`number`) **tidak** dipakai ulang.

Tabel lain memakai pola berbeda: `mou_items.removed_at` (item keluar dari MoU), `api_keys.revoked_at`, `users.is_active`, `modules.is_active` (`deleteModule()` hanya menonaktifkan modul yang sudah dipakai tiket).

---

## 8. Zona waktu (WIB)

PRD §15: semua waktu ditampilkan WIB (Asia/Jakarta). Implementasinya:

| Lapisan | Perilaku |
|---|---|
| Penyimpanan | Semua instant `timestamp with time zone` (UTC di DB). Tanggal kalender (`due_date`, `schedule_*`, `release_date`, `holidays.date`, periode kredit) disimpan `date` string `YYYY-MM-DD` |
| Kalender kerja | `src/server/work-calendar.ts` memakai offset tetap `WIB_OFFSET_MS = 7 jam` (WIB tanpa DST); `wibDate()`, `addWorkMinutes()`, `workMinutesBetween()`, `isWithinWorkHours()` |
| Format tampilan | `src/lib/labels.ts`: `fmtDate`/`fmtTime` memakai `timeZone: "Asia/Jakarta"`; `fmtIso()` = tanggal WIB `YYYY-MM-DD`; `fmtLongDate()` = `12 Des 2026` |
| Input pengguna | Parsing eksplisit `+07:00`, mis. import `new Date(\`${yyyy}-${mm}-${dd}T${hh}:${mi}:00+07:00\`)`, filter audit `T00:00:00+07:00`, `monthRange()` di `reports.ts` |
| SQL | Agregasi per bulan memakai `at time zone 'Asia/Jakarta'` (tren di `teamSlaReport`) |
| Nomor dokumen | `YYMM` diambil dari `fmtIso()` (WIB) |
| Worker | Cron pg-boss dijadwalkan dengan `tz: "Asia/Jakarta"` |
| Nama file export | `stampName()` di `src/server/http.ts` (WIB) |

Hal yang perlu diwaspadai:

- Jangan memakai `new Date().toISOString().slice(0, 10)` untuk "hari ini" — itu tanggal UTC (salah antara 00.00–07.00 WIB). Gunakan `fmtIso(new Date())` atau `wibDate()`.
- Konversi "HK" (hari kerja) ke menit memakai panjang satu hari kerja dari Pengaturan: `dayMinutes(cal) = endMin - startMin` (default 08.00–17.00 = 540 menit). Detail SLA di [06-alur-bisnis.md](06-alur-bisnis.md).
