# 06 · Alur Bisnis (Domain Rules)

Bagaimana aturan PRD diimplementasikan di service backend: siklus tiket, SLA jam kerja, ruang lingkup CR di dalam tiket, kredit mandays, aturan CR, sinkronisasi Kanban, release, import, diskusi, laporan, pengaturan, dan audit.

> **PRD v1.7:** dokumen MoU (menu, PDF, tab Pengaturan, layar C-D05/C-D08/C-M08/C-M14/T-D07/T-D07a/T-M09/T-M15/T-D11c/SA-M09, link `/mou/…`) **dihapus**. Ruang lingkup CR kini disusun, disetujui, dan dikunci **di dalam tiket CR** (§4). Link lama ke MoU sengaja dibiarkan 404 (tanpa redirect).
Semua aturan ada di `src/server/services/*.ts` — UI hanya menampilkan hasil (`actions`, `can`, label). Skema tabel: [04-database.md](04-database.md); izin: [05-auth-rbac.md](05-auth-rbac.md); notifikasi yang dipicu: [07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md).

## Prinsip implementasi

1. **Satu transaksi per aksi.** Service membuka `db.transaction()`; ubah data, timeline, audit, notifikasi in-app, antrean WA, dan webhook ditulis di transaksi yang sama.
2. **Semua perubahan status lewat `transition()`** (`ticket-core.ts`). Jangan `update tickets set status = …` langsung.
3. **Izin dicek di service** (`requirePermission`, `requireTeam`, `isCustomer`), bukan di Server Action.
4. **Angka aturan bisnis dari Pengaturan** (`getSetting(...)`), tidak di-hardcode.
5. **Error domain** dilempar sebagai `AppError` (400), `ForbiddenError` (403), `NotFoundError` (404), `ConflictError`/`AppError(…, 409)`; pesan bahasa Indonesia, diterjemahkan oleh `run()`/`handle()` (lihat [10-i18n.md](10-i18n.md)).

---

## 1. Siklus tiket (state machine)

### 1.1 `transition()` — `src/server/services/ticket-core.ts`

```ts
const TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  DRAFT: ["NEW"],
  NEW: ["TRIAGE", "CANCELLED", "NEED_INFO", "ANALYSIS"],
  TRIAGE: ["NEED_INFO", "ANALYSIS", "CLOSED", "CANCELLED"],
  NEED_INFO: ["NEW", "TRIAGE", "ANALYSIS", "CANCELLED"],
  ANALYSIS: ["NEED_INFO", "IN_DEVELOPMENT", "SCOPE_DRAFTING", "CLOSED", "CANCELLED"],
  SCOPE_DRAFTING: ["SCOPE_WAITING_APPROVAL", "DISPUTE", "CANCELLED"],
  SCOPE_WAITING_APPROVAL: ["SCOPE_APPROVED", "SCOPE_DRAFTING", "DISPUTE", "CANCELLED"],
  SCOPE_APPROVED: ["IN_DEVELOPMENT", "WAITING_CREDIT", "SCOPE_WAITING_APPROVAL", "SCOPE_DRAFTING", "CANCELLED"],
  DISPUTE: ["SCOPE_APPROVED", "SCOPE_DRAFTING", "CLOSED", "CANCELLED"],
  WAITING_CREDIT: ["IN_DEVELOPMENT", "SCOPE_WAITING_APPROVAL", "SCOPE_DRAFTING", "CANCELLED"],
  IN_DEVELOPMENT: ["UAT", "TERMINATED", "CLOSED"],   // → CLOSED: Jawab & Tutup Bug (§11.5a)
  UAT: ["IN_DEVELOPMENT", "READY_RELEASE", "TERMINATED", "CLOSED"],
  READY_RELEASE: ["CLOSED", "TERMINATED"],
  CLOSED: [], CANCELLED: [], TERMINATED: [],
};
export const PAUSING: TicketStatus[] = ["NEED_INFO", "SCOPE_WAITING_APPROVAL", "UAT", "WAITING_CREDIT"];
export const FINAL_STATUSES: TicketStatus[] = ["CLOSED", "CANCELLED", "TERMINATED"];
```

`transition(tx, t, to, actor, { note?, closeReason?, force?, extra? })`:

| Langkah | Detail |
|---|---|
| Validasi | `from === to` tanpa `extra` → no-op. Transisi di luar tabel → `AppError(..., 409, "invalid_transition")` kecuali `force: true` |
| Patch | `extra` + `status`, `updatedAt`, `updatedBy`; ke `NEED_INFO` menyimpan `statusBeforeInfo = from`; ke status final mengisi `closedAt` (+ `closeReason`) |
| Timeline | Insert `ticket_events` (from, to, note/closeReason) |
| Audit | `audit(module "Tiket", action "update", old {status}, new {status, note})` |
| Webhook | `emitWebhook("ticket.status_changed", { number, from, to, at })` |
| SLA tim | Final → `completeTimers` (semua jenis). Selain itu: masuk status `PAUSING` atau tiket ber-`customerSideIssue` → `pauseTeamTimers`; keluar dari `PAUSING` (dan tidak ada gangguan DSSP) → `resumeTeamTimers` |

Tabel `TRANSITIONS` hanya menjaga **urutan alur**. Service tingkat atas yang memeriksa **siapa** boleh memicu (lihat §1.4).

### 1.2 Diagram status

```mermaid
stateDiagram-v2
    [*] --> NEW: createTicket (customer / tim)
    [*] --> ANALYSIS: changeRequest (CR pengganti)
    NEW --> TRIAGE: L1 respond()
    NEW --> CANCELLED: cancelTicket()
    NEW --> NEED_INFO: tim requestInfo()
    TRIAGE --> NEED_INFO: requestInfo()
    TRIAGE --> ANALYSIS: L1 escalate()
    TRIAGE --> CLOSED: confirmResolved() / auto-close confirm
    TRIAGE --> CANCELLED: cancelTicket() (non-CR, §11.5a)
    NEED_INFO --> NEW: customer membalas (statusBeforeInfo)
    NEED_INFO --> TRIAGE: customer membalas
    NEED_INFO --> ANALYSIS: customer membalas
    NEED_INFO --> CANCELLED: cancelTicket() (non-CR)
    ANALYSIS --> NEED_INFO: requestInfo()
    ANALYSIS --> IN_DEVELOPMENT: L2 decide(BUG) + kartu
    ANALYSIS --> SCOPE_DRAFTING: L2 decide(CR)
    ANALYSIS --> CLOSED: confirmResolved() / auto-close
    ANALYSIS --> CANCELLED: cancelTicket() (Bug) / cancelCR()
    SCOPE_DRAFTING --> SCOPE_WAITING_APPROVAL: submitScope()
    SCOPE_DRAFTING --> DISPUTE: escalateScopeDispute()
    SCOPE_DRAFTING --> CANCELLED: cancelCR()
    SCOPE_WAITING_APPROVAL --> SCOPE_APPROVED: decideScope approve
    SCOPE_WAITING_APPROVAL --> SCOPE_DRAFTING: decideScope request_revision
    SCOPE_WAITING_APPROVAL --> DISPUTE: escalateScopeDispute()
    SCOPE_WAITING_APPROVAL --> CANCELLED: cancelCR()
    SCOPE_APPROVED --> IN_DEVELOPMENT: L3 setMandays() + kredit cukup
    SCOPE_APPROVED --> WAITING_CREDIT: L3 setMandays() + kredit kurang
    SCOPE_APPROVED --> SCOPE_WAITING_APPROVAL: cancel_approval / editScope()
    SCOPE_APPROVED --> SCOPE_DRAFTING: request_revision
    SCOPE_APPROVED --> CANCELLED: cancelCR()
    DISPUTE --> SCOPE_APPROVED: resolveScopeDispute approve
    DISPUTE --> SCOPE_DRAFTING: resolveScopeDispute revise
    DISPUTE --> CLOSED: resolveScopeDispute close
    DISPUTE --> CANCELLED: cancelCR()
    WAITING_CREDIT --> IN_DEVELOPMENT: processWaitingCredit()
    WAITING_CREDIT --> SCOPE_WAITING_APPROVAL: cancel_approval / editScope()
    WAITING_CREDIT --> SCOPE_DRAFTING: request_revision
    WAITING_CREDIT --> CANCELLED: cancelCR()
    IN_DEVELOPMENT --> UAT: kartu ke "Siap UAT"
    IN_DEVELOPMENT --> TERMINATED: closeCR() / changeRequest()
    IN_DEVELOPMENT --> CLOSED: Bug Jawab & Tutup + konfirmasi
    UAT --> READY_RELEASE: uatAccept() / auto-accept
    UAT --> IN_DEVELOPMENT: uatReject() / kartu ditarik
    UAT --> TERMINATED: closeCR()
    UAT --> CLOSED: Bug Jawab & Tutup + konfirmasi
    READY_RELEASE --> CLOSED: publishRelease()
    READY_RELEASE --> TERMINATED: closeCR()
    CLOSED --> [*]
    CANCELLED --> [*]
    TERMINATED --> [*]
```

`DRAFT` ada di enum tetapi tidak pernah disimpan di `tickets.status`: draft Buat Tiket disimpan di tabel `ticket_drafts`, dan `createTicket` hanya mencatat event timeline `DRAFT → NEW` (atau `DRAFT → ANALYSIS`). Tiket hasil import mencatat event `null → <status>`.

### 1.3 Label internal vs customer — `src/lib/ticket-status.ts`

Satu sumber label/warna untuk UI (PRD §7.3). Customer hanya melihat `customerLabel`; status ber-`awaitsCustomer` diurutkan paling atas (`compareTicketsDefault`).

| Status internal | `customerLabel` | Tone | Menunggu customer |
|---|---|---|---|
| `NEW` | Diterima | gray | |
| `TRIAGE` | Sedang Ditinjau | blue | |
| `NEED_INFO` | Butuh Info Anda | yellow | ✔ |
| `ANALYSIS` | Sedang Ditinjau | blue | |
| `SCOPE_DRAFTING` | Menyiapkan Ruang Lingkup | blue | |
| `SCOPE_WAITING_APPROVAL` | Menunggu Persetujuan Anda | yellow | ✔ |
| `SCOPE_APPROVED` | Ruang Lingkup Disetujui | blue | |
| `DISPUTE` | Sedang Ditinjau Manajemen | purple | |
| `WAITING_CREDIT` | Menunggu Kredit / Antre | gray | |
| `IN_DEVELOPMENT` | Under Development | navy | |
| `UAT` | Siap Dicek (UAT) | yellow | ✔ |
| `READY_RELEASE` | Menunggu Rilis | lime | |
| `CLOSED` | Selesai | green | |
| `CANCELLED` | Dibatalkan | gray | |
| `TERMINATED` | Dihentikan | dark | |

`reporterCanEdit(status)` = `NEW` atau `NEED_INFO` (PRD §7.6, §12.6c). Terjemahan label ke Inggris lewat katalog i18n ([10-i18n.md](10-i18n.md)).

### 1.4 Aksi tiket & siapa yang memicu

Semua fungsi ada di [`tickets.ts`](../src/server/services/tickets.ts) kecuali disebut lain.

| Fungsi | Pemicu (cek) | Status | Efek tambahan |
|---|---|---|---|
| `createTicket` | `tickets.create` | → `NEW` (atau `ANALYSIS` untuk CR pengganti) | Nomor `C-YYMM/NNNN`; judul otomatis bila kosong; tautkan lampiran pending; hapus draft; timer `response` + `classify` (NEW) / `classify` saja (ANALYSIS); notifikasi `ticket_created` (grup) + `l1_queue` (L1) atau `escalate_l2`; webhook `ticket.created` |
| `updateByReporter` | `tickets.update`; customer hanya pelapor | Hanya saat `NEW`/`NEED_INFO` | Judul 3–100 karakter; audit |
| `cancelTicket` (Batalkan Tiket) | `tickets.update` + `mayCancelTicket`: customer = pelapor atau Approver organisasi tiket; tim = siapa pun ber-`tickets.update` | → `CANCELLED` bila `cancellableAsTicket` (lihat §6.2) | Alasan ≥ 10 karakter, diposting ke Diskusi (`kind: "cancel"`); di luar `NEW` → notifikasi `ticket_cancelled` (ke L1 bila dibatalkan customer, ke pelapor bila dibatalkan tim). CR yang sudah diklasifikasi ditolak ("gunakan Batalkan CR") |
| `respond` (L1 "Respon Awal") | tim + `tickets.update` | `NEW → TRIAGE` | Respon pertama: `responseStatus` ON_TIME/LATE dibanding `dueAt` timer `response`, `respondedAt`, assignee default = perespon; selesaikan timer `response`; catatan → pesan `follow_up` |
| `classify` | tim + `classification.update` (atau `approve`) | — | Stage `final` bila punya `approve` dan status bukan NEW/TRIAGE; selesaikan timer `classify`; notifikasi `ticket_classified` bila klasifikasi berubah |
| `requestInfo` | tim + `tickets.update` | → `NEED_INFO` | Pertanyaan ≥ 10 karakter; pesan `info_request`; notifikasi `need_info` |
| `escalate` | tim + `classification.update` | `TRIAGE → ANALYSIS` | Ditolak saat `NEW` ("Beri respon awal…"); `currentLevel = L2`; notifikasi `escalate_l2` |
| `answer` (Jawab & Tutup) | tim; `mayAnswer` | tetap di status semula | `QUESTION`/`DATA_MASTER` saat `TRIAGE`/`ANALYSIS` (izin `tickets.update`), **atau Bug saat `IN_DEVELOPMENT`/`UAT`** yang ternyata sudah normal / bukan bug (`isBugAnswerable`, izin `tickets.update` atau `classification.update` → L2/L3, PRD §11.5a). Pesan `answer`; timer `confirm` (`confirmDays` HK); selesaikan `classify` & `response` (Bug: `uat`); notifikasi `ticket_confirm` |
| `confirmResolved` | pelapor (customer) | → `CLOSED` | Wajib ada timer `confirm` aktif; Bug di `IN_DEVELOPMENT`/`UAT` → kartu ke Done, tanpa UAT & tanpa Release (`afterAnsweredClose`); pesan sistem; notifikasi `ticket_closed` |
| `decide` | tim + `classification.approve` | `ANALYSIS → IN_DEVELOPMENT` (BUG) / `→ SCOPE_DRAFTING` (CR) | Klasifikasi final + `baselineRef`; BUG: `currentLevel = L3`, timer `fix` dari prioritas, **kartu Kanban** (due = tanggal `dueAt` timer), notifikasi `ticket_in_dev`; CR: `currentLevel = L2`, timer `scope_draft` (`scopeDraftDays` HK). Notifikasi `ticket_classified` bila berubah |
| `updateTeamFields` | tim; per kolom (lihat bawah) | — | Lihat §1.5 |
| `uatAccept` | customer | `UAT → READY_RELEASE` | Selesaikan timer `uat`; kartu → Done; pesan "Hasil UAT: Sesuai ✅" |
| `uatReject` | customer | `UAT → IN_DEVELOPMENT` | Catatan ≥ 10 karakter; kartu → To Do (posisi 0); notifikasi `ticket_reply` ke assignee kartu (atau L2) |
| `addMessage` | pembaca tiket | `NEED_INFO →` status sebelumnya bila customer membalas | Lihat §8 |
| `deleteTicket` | `tickets.delete`, bukan customer | soft delete | Lihat §8.3 |
| `autoAcceptUat`, `autoCloseUnconfirmed` | worker (`SYSTEM_ACTOR`) | lihat §2.4 | |

### 1.5 Kolom tim (`updateTeamFields`)

PRD §7.7 "Diisi oleh":

| Kolom | Izin |
|---|---|
| `baselineRef` (Acuan Baseline/CR) | `classification.approve` (L2) |
| `developerAnalysis` | `classification.update` (L3) |
| `followUpNote`, `priority`, `assigneeId`, `customerSideIssue` | `tickets.update` |

Efek samping: perubahan `followUpNote` juga diposting ke thread (`kind: "follow_up"`, PRD §7.7 kolom 12); perubahan `priority` disalin ke `cards.priority`; `customerSideIssue` menjeda/melanjutkan timer tim + `slaPaused` + pesan sistem **internal** ("Gangguan di sisi DSSP – SLA dihentikan sementara." / "Akses pulih – SLA dilanjutkan.").

### 1.6 Penomoran

`nextNumber(tx, "ticket")` menaikkan `counters.value` secara atomik (`INSERT … ON CONFLICT DO UPDATE SET value = value + 1 RETURNING`). Nomor **tidak reset per bulan**; `YYMM` diambil dari tanggal WIB:

- Tiket: `C-${yymm(reportedAt)}/${n.padStart(4)}` → `C-2612/0014`. Di URL `/` diganti `-` (`ticketSlug`/`ticketFromSlug` di `src/lib/labels.ts`).

Ruang lingkup CR tidak punya nomor dokumen sendiri — cukup nomor tiket + versi (`v1`, `v2`, …).

---

## 2. SLA dalam menit kerja

### 2.1 Kalender kerja — `src/server/work-calendar.ts`

`loadCalendar(tx)` membaca Pengaturan `workHours` (default Senin–Jumat, 08:00–17:00, `Asia/Jakarta`) dan seluruh `holidays`.

| Fungsi | Kegunaan |
|---|---|
| `addWorkMinutes(from, minutes, cal)` | Tambah N menit kerja, melompati jam/hari non-kerja & libur (guard 3660 hari; kalender tanpa hari kerja → throw) |
| `workMinutesBetween(a, b, cal)` | Menit kerja di antara dua instant |
| `dayMinutes(cal)` | Panjang 1 HK dalam menit (`endMin − startMin`, default 540) — konversi "N HK" |
| `durationToMinutes({ value, unit }, cal)` | `hours` → ×60; `days` → ×`dayMinutes` (target Bug fix) |
| `isWithinWorkHours(at, cal, startMin?, endMin?)` | Jam kirim reminder WA |
| `wibDate(d)` | Tanggal WIB `YYYY-MM-DD` |

WIB dihitung dengan offset tetap +7 jam (tidak ada DST).

### 2.2 Jenis timer — `src/server/services/sla.ts`

| `kind` | Label | Target (Pengaturan `sla`) | Mulai | Selesai | Timer tim (dijeda)? |
|---|---|---|---|---|---|
| `response` | Respon awal | `responseMinutes` (60) | `createTicket` NEW, import NEW | `respond()` pertama, `answer()` | ✔ |
| `classify` | Klasifikasi | `classifyDays` HK (1) | `createTicket` (NEW & ANALYSIS), import NEW | `classify()`, `decide()`, `answer()` | ✔ |
| `fix` | Perbaikan Bug | `bugFix[priority]` (CRITICAL 4 jam, HIGH 2 HK, NORMAL 5 HK; `configured: false` = belum diisi sesuai kontrak) | `decide(BUG)`, `ensureBugCard` (import) | kartu masuk Siap UAT | ✔ |
| `scope_draft` | Penyusunan ruang lingkup | `scopeDraftDays` HK (3) | `decide(CR)`, DSSP Minta Revisi, L4 putuskan revisi | `submitScope`, eskalasi sengketa, `cancelCR` | ✔ |
| `scope_approval` | Persetujuan ruang lingkup — **bukan SLA**, hanya jadwal pengingat | interval `scopeReminderDays` HK (5) | `submitScope`, Batalkan Persetujuan, edit tim saat menunggu / wajib disetujui ulang | `decideScope` (setuju / minta revisi), eskalasi sengketa, `cancelCR` | ✗ |
| `uat` | UAT | `uatDays` HK (5) | kartu masuk Siap UAT, import status UAT | `uatAccept`/`uatReject`/kartu ditarik, Jawab & Tutup Bug | ✗ |
| `confirm` | Konfirmasi PIC | `confirmDays` HK (3) | `answer()` | tiket ditutup | ✗ |

```ts
export const TEAM_TIMERS: SlaKind[] = ["response", "classify", "fix", "scope_draft"];
```

Timer `scope_approval` tidak punya batas waktu persetujuan dan tidak pernah menutup tiket (PRD v1.7 §11.2 no. 6): `activeTimers()` (`sla.ts`) menyembunyikannya dari badge SLA, dan laporan/kepatuhan SLA tim tidak menghitungnya. Timer ini juga tidak pernah diberi `breachedAt`.

- `startTimer(tx, ticketId, kind, targetMinutes, cal, at?, paused?)` menutup timer aktif sejenis dulu (satu timer aktif per jenis), lalu menyimpan `targetMinutes` dan `dueAt = addWorkMinutes(at, target)`. Karena target **disimpan per timer**, perubahan Pengaturan hanya berlaku untuk tahap yang dimulai setelahnya (PRD §11.7).
- `completeTimers(tx, ticketId, kinds?, at?)` mengisi `completedAt` (semua jenis bila `kinds` kosong).

### 2.3 Jeda (pause) & lanjut (resume)

PRD §7.5: SLA berhenti saat `NEED_INFO`, `SCOPE_WAITING_APPROVAL`, `UAT`, `WAITING_CREDIT`, atau "Gangguan sisi DSSP".

- `pauseTeamTimers` mengisi `pausedAt` pada timer tim aktif yang belum dijeda.
- `resumeTeamTimers` menghitung **sisa menit kerja** saat dijeda (`workMinutesBetween(pausedAt, dueAt)`), lalu `dueAt = addWorkMinutes(now, sisa)`, `pausedMinutes += menit kerja selama jeda`, `pausedAt = null`.
- Pemicu: `transition()` (status `PAUSING`) dan `updateTeamFields({ customerSideIssue })`. Saat gangguan DSSP dicabut, timer tidak dilanjutkan bila status tiket masih termasuk `PAUSING`.

### 2.4 Badge & tindakan otomatis

`slaBadge(timer, cal, now)` → `state`: `paused`, `breached` (lewat `dueAt`), `warn` (sisa ≤ 20% target), atau `ok`; `remainingMinutes` negatif bila lewat (PRD §9.3). Data SLA hanya dikirim ke tim (`getTicketDetail().team.sla`, board, laporan tim) — tidak pernah ke customer (PRD §7.5 "Visibilitas SLA").

Job `slaTick` (tiap menit, lihat [07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md)) menjalankan reminder & tindakan:

| Timer | Reminder / eskalasi | Saat lewat batas |
|---|---|---|
| `response` | `elapsed ≥ responseReminderMinutes` (45) → `sla_warning` ke L1 | `sla_warning` ke L2 |
| `classify` | — | `sla_warning` ke L2 |
| `fix` | — | `sla_warning` ke assignee kartu + L2 (+ L3 bila prioritas CRITICAL) |
| `scope_draft` | sisa ≤ 1 HK → `sla_warning` "H-1" ke L2 | `sla_warning` ke L4 |
| `scope_approval` | Bila `scopeReminderEnabled`: setiap kelipatan `scopeReminderDays` HK sejak diajukan → `sendScopeReminder()` = `scope_reminder` ke PIC tiket + Approver DSSP, tembusan L2 (kunci `w1`, `w2`, …) | **Tidak ada** — tanpa batas waktu & tanpa tutup otomatis |
| `uat` | Tiap hari di `uatReminders` (H+3) → `uat_reminder` ke pelapor | `autoAcceptUat()`: dianggap sesuai → `READY_RELEASE`, kartu ke Done |
| `confirm` | — | `autoCloseUnconfirmed()`: `TRIAGE`/`ANALYSIS`/`IN_DEVELOPMENT`/`UAT` → `CLOSED` (Bug: kartu ke Done) + `ticket_closed` |

Kunci reminder yang sudah terkirim dicatat di `sla_timers.reminders_sent` agar tidak dobel; timer tim yang lewat diberi `breachedAt`.

---

## 3. Buat tiket & deteksi kata kunci

### 3.1 Deteksi modul & jenis — `detect.ts` (PRD §8.2 opsi B, §8.6)

Tanpa AI:

1. `normalize(text, synonyms)`: huruf kecil, buang diakritik & tanda baca (kecuali `/` dan `-`), sinonim per kata (Pengaturan `ticket.synonyms`, mis. `rubah → ubah`, `gak → tidak`).
2. `hits()`: setiap kata kunci dinormalisasi dan dicocokkan **per batas kata** (`" slp "` tidak cocok di dalam `"help"`). Skor = jumlah kata frasa yang cocok (frasa panjang lebih yakin).
3. Modul: skor nama + `modules.keywords` untuk modul aktif. Satu pemenang → `module`; skor seri → `moduleCandidates` (UI menampilkan chips).
4. Jenis: `ticket.typeKeywords` (`BUG`, `CR`, `QUESTION`). Seri antar jenis → `type: null`.

`autoTitle(moduleName, description)` → `"[Modul] – Kalimat pertama"`, maks. 100 karakter.

Dipakai oleh `detectAction` (Server Action, form Buat Tiket) dan `POST /api/v1/tickets` (bila `module`/`type` kosong).

### 3.2 Validasi `createTicketInput`

`moduleId` (modul aktif), `type` (`BUG`/`CR`/`QUESTION`), `description` 5–5000 karakter, `expectedResult` (wajib ≥ 3 karakter kecuali `QUESTION`), `title` ≤ 100, `urgency` (default `NORMAL`), `attachmentIds` ≤ 20, `reporterId` opsional (tim membuat tiket atas nama pelapor). Bila pembuat adalah tim, `orgId` = organisasi pelapor atau `defaultCustomerOrg()`.

### 3.3 Draft & data awal halaman — `create-ticket-extra.ts`

- `saveDraft` / `getDraft` / `deleteDraft` (`tickets.ts`): satu draft per user; kedaluwarsa `ticket.draftExpiryDays` (7) — dihapus saat dibaca atau oleh `housekeeping`.
- `loadCreateTicketSetup(v, ganti?)` menyiapkan C-D02 / C-M03 / C-M04: daftar modul aktif, draft, dan mode **Ubah Permintaan** (`?ganti=<slug>`). Mode ini hanya valid bila `getTicketDetail().actions.changeRequest` true; angka kredit yang akan dipotong (`consumed`) dihitung backend via `closePreview`. Bila tidak valid, `replaceError: { code: "notChangeable" | "notFound" }` (teks diterjemahkan di UI).

---

## 4. Ruang lingkup CR di tiket — `scope.ts` (PRD v1.7 §11.1–11.2)

Pengganti MoU (dihapus di v1.7). Ruang lingkup satu CR hidup **di dalam tiket CR itu sendiri**: L2 menyusun & mengajukan, kartu Ruang Lingkup tampil di Diskusi, customer cukup klik satu tombol, lalu developer (L3) menentukan mandays & jadwal tanpa persetujuan customer.

### 4.1 Data & versi

| Hal | Implementasi |
|---|---|
| Versi | Tabel `ticket_scopes`: 1 baris per versi (`v1`, `v2`, …), `in_scope` / `out_of_scope` (`text[]`), `baseline_ref`, `note`, `edit_note`, `status` `draft` → `submitted` → `approved`; versi lama `superseded` (tetap bisa dilihat). Unique index parsial `ticket_scopes_active_uq` = **satu versi aktif per tiket** |
| Kartu di Diskusi | `ticket_messages.kind = 'scope'` + `scope_id` (diajukan / diedit), `scope_decision` (keputusan DSSP / L4 atas suatu versi), `mandays` (mandays & jadwal dari developer), `cancel` (alasan pembatalan) |
| Jejak keputusan | Tabel `scope_decisions` (append): user, nama, jabatan (`job_title` atau nama role), waktu, IP, user agent, versi, `decision`, `reason`. IP & perangkat hanya dikirim ke tim |
| Mandays & jadwal | Kolom tiket `mandays`, `schedule_start`, `schedule_end`, `mandays_set_by`, `mandays_set_at` |
| Kunci | `ticket_scopes.locked_at` diisi saat tiket masuk Under Development |

Validasi `scopeInput` (Zod): `inScope` 1–50 butir (masing-masing ≤ 500 karakter, "Isi minimal 1 item yang termasuk perubahan."), `outOfScope` ≤ 50 butir, `baselineRef` ≤ 200, `note` ≤ 2000.

Konstanta status (dipakai service & `getTicketDetail().actions`):

```ts
/** Ruang lingkup terkunci untuk DSSP. */
export const SCOPE_LOCKED: TicketStatus[] = ["IN_DEVELOPMENT", "UAT", "READY_RELEASE", "CLOSED", "TERMINATED"];
/** Tim boleh mengedit ruang lingkup yang sudah diajukan (versi baru). */
export const SCOPE_TEAM_EDITABLE: TicketStatus[] = ["SCOPE_WAITING_APPROVAL", "SCOPE_APPROVED", "WAITING_CREDIT", "DISPUTE", "IN_DEVELOPMENT", "UAT", "READY_RELEASE"];
/** Disetujui tapi belum dikerjakan - DSSP masih bisa Batalkan Persetujuan / Minta Revisi. */
const APPROVED_NOT_STARTED: TicketStatus[] = ["SCOPE_APPROVED", "WAITING_CREDIT"];
```

`scopeView(v, t)` menyusun data kartu untuk detail tiket: `locked`, `activeVersion`, `versions` (customer tidak melihat versi `draft`), `decisions` (IP/UA `null` untuk customer), `mandays`, `scheduleStart/End`, `mandaysSetBy/At`.

### 4.2 Alur status

```mermaid
stateDiagram-v2
    [*] --> SCOPE_DRAFTING: decide(CR) · timer scope_draft
    SCOPE_DRAFTING --> SCOPE_WAITING_APPROVAL: submitScope (L2)
    SCOPE_WAITING_APPROVAL --> SCOPE_APPROVED: DSSP Setujui
    SCOPE_WAITING_APPROVAL --> SCOPE_DRAFTING: DSSP Minta Revisi
    SCOPE_APPROVED --> SCOPE_WAITING_APPROVAL: Batalkan Persetujuan / edit tim (wajib setujui ulang)
    SCOPE_APPROVED --> SCOPE_DRAFTING: DSSP Minta Revisi
    SCOPE_APPROVED --> IN_DEVELOPMENT: L3 setMandays + kredit cukup
    SCOPE_APPROVED --> WAITING_CREDIT: L3 setMandays + kredit kurang
    WAITING_CREDIT --> IN_DEVELOPMENT: processWaitingCredit (top-up / periode baru)
    WAITING_CREDIT --> SCOPE_WAITING_APPROVAL: Batalkan Persetujuan / edit tim
    WAITING_CREDIT --> SCOPE_DRAFTING: DSSP Minta Revisi
    SCOPE_DRAFTING --> DISPUTE: L2 escalateScopeDispute
    SCOPE_WAITING_APPROVAL --> DISPUTE: L2 escalateScopeDispute
    DISPUTE --> SCOPE_APPROVED: L4 approve
    DISPUTE --> SCOPE_DRAFTING: L4 revise
    DISPUTE --> CLOSED: L4 close
    IN_DEVELOPMENT --> [*]: ruang lingkup & mandays terkunci untuk DSSP
```

Semua status sebelum Under Development juga bisa → `CANCELLED` lewat `cancelCR` (§6).

### 4.3 Penyusunan & pengajuan (L2)

| Fungsi (Server Action) | Izin | Aturan |
|---|---|---|
| `saveScopeDraft` (`saveScopeDraftAction`) | tim + `scope.create` | Hanya `SCOPE_DRAFTING`. `upsertDraft`: draft aktif ditimpa; bila versi aktif sudah pernah diajukan → di-`superseded` dan dibuat versi baru `draft`. Draft tidak terlihat customer. Audit `Ruang Lingkup CR` |
| `submitScope` (`submitScopeAction`) | tim + `scope.create` | Hanya `SCOPE_DRAFTING`. Versi → `submitted` (`submitted_at`); pesan `kind: "scope"` di Diskusi; `SCOPE_DRAFTING → SCOPE_WAITING_APPROVAL` (`followUpNote` "Ruang lingkup diajukan – mohon tinjau & setujui di Diskusi"); timer `scope_draft` selesai, timer pengingat `scope_approval` mulai; notifikasi `scope_submitted` ke PIC tiket + Approver DSSP organisasi tiket |

### 4.4 Keputusan DSSP — cukup klik tombol

`mayDecideScope(v, t)`: customer dengan `scope.approve`, organisasi sama dengan tiket, dan **pelapor tiket (PIC) atau ber-`roleKey === "approver"`**. Tidak ada batas mandays / penandatangan per total seperti MoU dulu.

`decideScope(v, ticketId, { decision, reason? })` (`decideScopeAction`); alasan wajib ≥ 10 karakter kecuali `approve`. Ditolak 409 `scope_locked` bila tiket sudah `SCOPE_LOCKED` ("Gunakan Ubah Permintaan atau Tutup CR").

| `decision` | Dari status | Efek |
|---|---|---|
| `approve` (Setujui) | `SCOPE_WAITING_APPROVAL` + versi `submitted` | Versi → `approved` (`approved_at/by`); baris `scope_decisions`; timer `scope_approval` selesai; tiket → `SCOPE_APPROVED` (`currentLevel = L3`); notifikasi `scope_decided` (L2 + L3 + grup) dan `scope_mandays_request` (L3); webhook `scope.approved`. **Belum** ada alokasi kredit & kartu |
| `request_revision` (Minta Revisi) | `SCOPE_WAITING_APPROVAL`, `SCOPE_APPROVED`, `WAITING_CREDIT` | Versi kembali `submitted`; alokasi dilepas bila ada; tiket → `SCOPE_DRAFTING` (`currentLevel = L2`), timer `scope_draft` baru; `scope_decided` ke tim. L2 lalu menyusun versi berikutnya |
| `cancel_approval` (Batalkan Persetujuan) | `SCOPE_APPROVED`, `WAITING_CREDIT` | Versi kembali `submitted`; alokasi dilepas bila ada; tiket → `SCOPE_WAITING_APPROVAL`, pengingat mulai lagi; `scope_decided` ke tim |

Setiap keputusan juga diposting ke Diskusi (`kind: "scope_decision"`) dan diaudit (`approve` untuk setuju, `update` untuk lainnya, termasuk IP).

```mermaid
sequenceDiagram
    actor C as PIC / Approver DSSP
    actor D as Developer (L3)
    participant S as scope.ts
    participant K as credit.ts
    participant B as board.ts
    participant N as notify / webhook
    C->>S: decideScope(approve)
    S->>S: mayDecideScope, status SCOPE_WAITING_APPROVAL, versi submitted
    S->>S: versi approved + scope_decisions (IP, UA, versi)
    S->>N: scope_decided, scope_mandays_request (L3), webhook scope.approved
    D->>S: setMandays(mandays, mulai, selesai)
    S->>S: simpan tickets.mandays + pesan "mandays"
    S->>K: getBalance → free
    alt mandays > free
        S->>S: tiket → WAITING_CREDIT
    else cukup
        S->>K: allocateTicket (ALLOCATE)
        S->>S: tiket → IN_DEVELOPMENT, ticket_scopes.locked_at
        S->>B: createCardForTicket (due = schedule_end)
        S->>N: ticket_in_dev ke pelapor (+ mandays & jadwal)
    end
```

### 4.5 Edit oleh tim Citius (L2/L3)

`editScope(v, ticketId, { ...scope, editNote })` (`editScopeAction`), izin `scope.update` atau `scope.create`, status `SCOPE_TEAM_EDITABLE`. Catatan perubahan wajib ≥ 10 karakter. Selalu membuat **versi baru** (versi lama `superseded`) + pesan `kind: "scope"` berisi catatan, audit lama → baru, notifikasi `scope_edited` ke PIC + L2 + L3 + grup.

| Status saat diedit | Hasil |
|---|---|
| `SCOPE_WAITING_APPROVAL` | Versi baru `submitted`; pengingat dimulai ulang |
| `SCOPE_APPROVED` / `WAITING_CREDIT` | **Wajib disetujui ulang** (keputusan bisnis 07-12-2026, menggantikan jawaban sementara di PRD §19): alokasi dilepas, tiket → `SCOPE_WAITING_APPROVAL` (`currentLevel = L2`), pengingat dimulai; `editScope` mengembalikan `reapprove: true` |
| `DISPUTE` | Versi baru `submitted`, status tetap |
| `IN_DEVELOPMENT` / `UAT` / `READY_RELEASE` | Versi baru langsung `approved` + `locked_at` — **berlaku tanpa persetujuan ulang** |

### 4.6 Mandays & jadwal oleh developer (L3)

`setMandays(v, ticketId, { mandays, scheduleStart, scheduleEnd })` (`setMandaysAction`), izin `scope.update`:

- Hanya setelah disetujui (`SCOPE_APPROVED` / `WAITING_CREDIT`); sejak Under Development ditolak 409 `mandays_locked` (keputusan 07-12-2026: mandays terkunci).
- Validasi `mandaysInput`: 0 < mandays ≤ 999, maks. 1 desimal (0,5); mulai ≤ selesai.
- Menyimpan kolom tiket + pesan `kind: "mandays"` ("2 md · 7 Des 2026 – 9 Des 2026") + audit. Tanpa persetujuan customer.
- `startIfCreditAvailable`: `mandays > getBalance().free` → `WAITING_CREDIT` (`status: "waiting_credit"`); cukup → `allocateTicket` (ALLOCATE), `IN_DEVELOPMENT` (`currentLevel = L3`), `locked_at` versi aktif, **1 kartu Kanban** (`mandays`, due = `schedule_end`), `ticket_in_dev` ke pelapor (`status: "started"`).

`processWaitingCredit(tx, orgId, actor)` memproses tiket `WAITING_CREDIT` ber-mandays urut `mandays_set_at` terlama; berhenti di tiket pertama yang masih kurang. Dipanggil `topUpAction` (setelah top-up) dan job harian `creditRollover`.

### 4.7 Sengketa (L2 → L4)

| Fungsi | Pemicu | Efek |
|---|---|---|
| `escalateScopeDispute(v, id, note)` (`escalateScopeDisputeAction`) | tim + `scope.create` (L2), status `SCOPE_DRAFTING`/`SCOPE_WAITING_APPROVAL`, catatan ≥ 10. Tombol hanya muncul bila sudah ada `request_revision` | Timer `scope_draft`/`scope_approval` selesai; tiket → `DISPUTE` (`currentLevel = L4`); `scope_dispute` ke L4 dengan alasan revisi terakhir dari customer |
| `resolveScopeDispute(v, id, { outcome, note })` (`resolveScopeDisputeAction`) | tim + `scope.approve` (L4), catatan ≥ 10 | Dicatat di `scope_decisions` (`dispute_approve` / `dispute_revise` / `dispute_close`). `approve` → versi `approved`, `SCOPE_APPROVED` + `scope_mandays_request` ke L3; `revise` → `SCOPE_DRAFTING` + timer `scope_draft`; `close` → `CLOSED`. `scope_decided` ke PIC + L2 + L3 + grup |

### 4.8 Tanpa batas waktu — pengingat mingguan

Tidak ada batas waktu persetujuan dan **tidak ada tutup otomatis**. Selama `SCOPE_WAITING_APPROVAL`, job `slaTick` mengirim `sendScopeReminder()` setiap `sla.scopeReminderDays` HK (default 5 HK = mingguan; bisa dimatikan `sla.scopeReminderEnabled`) ke PIC tiket + Approver DSSP, tembusan L2. Dashboard tim menampilkan daftar ruang lingkup yang menunggu persetujuan (terlama di atas).

---

## 5. Kredit mandays — `credit.ts` (PRD §11.4)

### 5.1 Tiga angka

```
Total     = Σ mandays (topup, carry_over, expire)   ← periode berjalan; expire bernilai negatif
Terpakai  = −Σ mandays (consume)                    ← periode berjalan
Tersedia  = Total − Terpakai
```

`getBalance(tx, orgId)` juga mengembalikan dua angka internal:

- `allocated` = `outstandingAllocation()` — alokasi CR yang masih berjalan: `Σ allocate − Σ unallocate + Σ consume (bermandays negatif) yang punya ticket_id`.
- `free` = `available − allocated` — dipakai **hanya** untuk cek kecukupan saat developer menyimpan mandays (`mandays > free` → Menunggu Kredit), agar kredit tidak terpakai ganda.

Ledger dicatat **per tiket** (`credit_ledger.ticket_id`); status alokasi/potong satu tiket dibaca dari baris ledger-nya (`ticketLedgerState`), besaran dari `tickets.mandays`.

### 5.2 Jenis ledger

| `kind` | Kapan | Fungsi | Tanda `mandays` | Ubah Tersedia? |
|---|---|---|---|---|
| `topup` | Saldo awal periode (otomatis) / top-up PO (manual, `credit.create`) | `currentPeriod`, `rolloverIfDue`, `topUp` | + | ✔ |
| `allocate` | Developer menyimpan mandays & kredit cukup (CR → Under Development) | `allocateTicket` (idempoten) | + (besaran) | ✗ |
| `consume` | Publish Release / Tutup CR / Ubah Permintaan setelah tahap developer | `consumeTicket` (idempoten; kembalikan md terpotong; tiket tanpa mandays → 0) | − | ✔ |
| `unallocate` | CR dibatalkan sebelum Under Development, persetujuan dibatalkan, minta revisi, atau edit tim yang wajib disetujui ulang | `unallocateTicket` (hanya bila ter-alokasi & belum dipotong) | + (besaran) | ✗ |
| `carry_over` | Pergantian periode, aturan `carry` | `rolloverIfDue` | + | ✔ |
| `expire` | Pergantian periode, sisa Tersedia | `rolloverIfDue` | − | ✔ |

`appendLedger()` (internal) memberi tanda sesuai jenis, menghitung `availableAfter` (saldo Tersedia berjalan periode), mengisi `periodId` dari periode berjalan, dan menulis audit (`module "Kredit"`).

### 5.3 Periode

- `currentPeriod(tx, orgId)`: periode tanpa `closedAt`; bila belum ada, dibuat dari Pengaturan `credit` (`startDate`, `period` monthly/yearly, `initialMandays`) + ledger `topup` "Saldo awal periode".
- `rolloverIfDue(tx, orgId, today = fmtIso(now))` (job `credit-rollover` 00.10 WIB): bila `today > endDate` → sisa Tersedia (> 0) di-`expire`, periode ditutup, periode baru dibuat mulai hari setelah `endDate` dengan `topup` saldo awal, lalu `carry_over` = `min(max(sisa, 0), carryMax)` bila `remainder = "carry"`.
- `listLedger(v, orgId?)`: customer hanya organisasinya; tim tanpa `orgId` → `defaultCustomerOrg()`. Mengembalikan saldo, baris ledger, dan aturan Pengaturan.

---

## 6. Aturan CR: batal, tutup, ubah — `cr.ts` (PRD §11.5)

```ts
/** Sebelum Under Development - bisa Batalkan CR, alokasi (jika ada) dilepas. */
export const CR_CANCELLABLE: TicketStatus[] = ["ANALYSIS", "SCOPE_DRAFTING", "SCOPE_WAITING_APPROVAL", "SCOPE_APPROVED", "DISPUTE", "WAITING_CREDIT"];
/** Sudah masuk tahap developer - hanya Tutup CR / Ubah Permintaan, kredit dipotong penuh. */
export const CR_CLOSABLE: TicketStatus[] = ["IN_DEVELOPMENT", "UAT", "READY_RELEASE"];
```

Siapa boleh (`assertMayChangeCR`): pembaca tiket dengan `tickets.update`, dan **customer** (organisasi tiket) atau tim dengan `classification.approve` (L2). Hanya tiket berklasifikasi `CR`.

### 6.1 Batalkan / Tutup / Ubah Permintaan

| Fungsi | Status asal | Hasil | Kredit |
|---|---|---|---|
| `cancelCR(v, id, reason)` | `CR_CANCELLABLE` | `CANCELLED`; timer `scope_draft`/`scope_approval` selesai; alasan diposting ke Diskusi (`kind: "cancel"`) | `unallocateTicket` bila sudah dialokasikan → tidak ada potongan |
| `closeCR(v, id, reason, tx?)` | `CR_CLOSABLE` | `TERMINATED`; kartu → Done, `terminated = true`, label "Dihentikan" | `consumeTicket` penuh sesuai mandays developer (`tickets.mandays`) |
| `changeRequest(v, id, input)` | `CR_CLOSABLE` | CR baru (`replacesTicketId`, langsung `ANALYSIS`, notifikasi `escalate_l2`) + `closeCR` lama dengan alasan "Diganti dengan <no baru>" — satu transaksi. CR baru menyusun ruang lingkupnya sendiri | `consume` CR lama |
| `closePreview(v, id)` | — | Rincian pop-up: `stage` (`developer`/`scope`/`closed`), `mandays`, `consumed`, `returned` | Dihitung backend; UI hanya menampilkan |

Alasan wajib ≥ 10 karakter. Semua jalur memanggil notifikasi `cr_changed` ke grup + L2 + assignee kartu. `getTicketDetail().actions.cancelCR / closeCR / changeRequest` memakai aturan yang sama untuk menampilkan tombol.

### 6.2 Batalkan tiket non-CR & Jawab & Tutup Bug (PRD §11.5a)

`cancellableAsTicket(t)` (`tickets.ts`) menentukan tombol **Batalkan Tiket** (`cancelTicket`, alasan wajib):

| Jenis (klasifikasi, atau jenis pilihan customer bila belum diklasifikasi) | Boleh dibatalkan saat |
|---|---|
| Semua | `NEW` (Diterima) |
| Pertanyaan / Data Master | `TRIAGE`, `NEED_INFO` |
| Bug | `TRIAGE`, `NEED_INFO`, `ANALYSIS` |
| CR terklasifikasi | Tidak — pakai `cancelCR` (§6.1) |

Bug di `IN_DEVELOPMENT`/`UAT` **tidak bisa dibatalkan** ("Bila sudah normal, tim menutupnya lewat Jawab & Tutup"). Sebagai gantinya L2/L3 memakai `answer()` (Jawab & Tutup): pelapor mengonfirmasi (`confirmResolved`) atau tiket ditutup otomatis setelah `confirmDays` HK → `CLOSED` tanpa UAT & tanpa Release, kartu ke Done.

---

## 7. Kanban ↔ tiket — `board.ts` (PRD §9)

MVP memakai satu papan (`DEFAULT_BOARD_ID = 1`). Kolom sistem dicari lewat `system_key`: `todo`, `uat`, `done`.

### 7.1 Kartu otomatis

`createCardForTicket(tx, t, actor, { mandays?, dueDate? })` — idempoten (1 kartu per tiket):

| Pemicu | `dueDate` | `mandays` |
|---|---|---|
| `decide(BUG)` | Tanggal `dueAt` timer `fix` | — |
| CR: developer menyimpan mandays & kredit cukup (`setMandays` / `processWaitingCredit`) | `tickets.schedule_end` | `tickets.mandays` |
| Import (Bug `IN_DEVELOPMENT` via `ensureBugCard`, atau Bug/CR `IN_DEVELOPMENT`/`UAT`) | dari timer `fix` / kosong | — |

Kartu masuk kolom To Do (paling bawah), label `[label klasifikasi, nama modul]`, prioritas = prioritas tiket.

**Aturan assignee kartu = L3 saja.** Assignee tiket otomatis menjadi assignee kartu **hanya jika** level user tersebut `L3`:

```ts
// Assignee kartu = developer (PRD §9.3, §10.2 #12). Penanggung jawab tiket bisa masih L1/L2 (mis. L1 yang
// memberi respon awal) - kartu dibiarkan tanpa assignee sampai L2 menugaskan developer.
if (t.assigneeId) {
  const [owner] = await tx.select({ level: schema.users.level }).from(schema.users).where(eq(schema.users.id, t.assigneeId));
  if (owner?.level === "L3") await tx.insert(schema.cardAssignees).values({ cardId: card.id, userId: t.assigneeId }).onConflictDoNothing();
}
```

### 7.2 Perpindahan kartu (`moveCard`, izin `board.update` + scope)

| Gerakan | Efek ke tiket |
|---|---|
| Ke kolom `uat` (Siap UAT) | Wajib `uatNote` ≥ 10 karakter → `sendTicketToUat`: `IN_DEVELOPMENT → UAT`, timer `fix` selesai, pesan `uat_note` "Siap dicek (UAT).\n…" ke thread customer, timer `uat`, notifikasi `ticket_uat` ke pelapor; `cards.uatNote` disimpan (default catatan Release) |
| Dari `uat` ke kolom lain saat tiket `UAT` | `UAT → IN_DEVELOPMENT` ("Kartu ditarik kembali…"), timer `uat` selesai |
| Ke `done` (manual) | **Ditolak** untuk kartu tiket — hanya otomatis setelah UAT sesuai |
| Kartu `terminated` | Tidak bisa dipindah |
| Antar kolom biasa | Hanya posisi (renumber) + audit |

Sinkron balik dari tiket ke kartu (`moveTicketCardTo`): UAT sesuai → Done; UAT belum sesuai → To Do posisi 0; Tutup CR → Done + `terminated`; Bug ditutup lewat Jawab & Tutup (dikonfirmasi / otomatis) → Done.

### 7.3 Lainnya

| Fungsi | Aturan |
|---|---|
| `setAssignees(v, cardId, userIds)` | Hanya user vendor aktif; `tickets.assigneeId` = assignee pertama; notifikasi `card_assigned` ke yang baru ditambahkan (kecuali diri sendiri) |
| `createInternalCard` | `board.create`; label `Internal`; tidak boleh di kolom `uat`; pembuat otomatis assignee |
| `updateCard` | `board.update` + scope |
| `deleteCard` | `board.delete`; kartu yang terhubung ke tiket tidak bisa dihapus |
| Checklist (`addChecklistItem`, `toggleChecklistItem`, `deleteChecklistItem`) | `board.update` + scope |
| `addCardComment` | Tim saja (komentar internal, PRD §9.3); notifikasi `card_comment` ke assignee lain |
| `addColumn` | Disisipkan **sebelum** Siap UAT |
| `renameColumn` / `deleteColumn` | `uat` & `done` terkunci; kolom sistem tidak bisa dihapus; kolom harus kosong |
| `getBoard(v, filters)` | Filter `mine`, `assigneeId`, `label`, `priority`, `moduleId`, `q` (≥ 3 karakter); badge SLA dari timer `fix`/`uat`; kolom `uat`/`done` ditandai `locked` |
| `linkCardAttachments` (`team-extra.ts`) | Tautkan lampiran pending `owner_type = card` milik uploader |

Scope `own` (default L3): `assertCardScope` hanya mengizinkan kartu yang ia di-assign atau buat.

---

## 8. Diskusi, mention, soft delete

### 8.1 Thread (`addMessage`)

- Pesan kosong ditolak kecuali ada lampiran; tiket final tidak bisa dibalas (409).
- `internal: true` hanya untuk tim; pesan internal tidak pernah dikirim ke customer (`getTicketDetail` memfilter `is_internal = false` untuk customer, termasuk lampirannya).
- Balasan customer saat `NEED_INFO` → `transition` ke `statusBeforeInfo` (default `TRIAGE`).
- Notifikasi `ticket_reply` dengan **digest**: `dedupeKey: "reply:<ticketId>"`, `delayMinutes: whatsapp.replyDigestMinutes` (15) → maks. 1 WA per jendela (PRD §10.2 no. 4). Customer membalas → assignee tiket atau L1/L2 sesuai `currentLevel`; tim membalas (non-internal) → pelapor, nama pengirim "Tim Citius".

### 8.2 Mention `@Nama` — `ticket_message_mentions`

`mentionCandidatesFor(tx, v, t, internal)` menentukan siapa yang boleh disebut (hanya orang yang bisa membaca pesannya):

| Penulis | Kandidat |
|---|---|
| Tim | Seluruh anggota vendor aktif + user organisasi tiket (kecuali pesan internal → tim saja) |
| Customer | Rekan seorganisasi + anggota tim yang **sudah pernah membalas non-internal** di tiket ini |

Saat simpan, mention hanya dicatat bila id ada di daftar kandidat **dan** teks `@<Nama>` benar-benar tertulis di body. Baris masuk `ticket_message_mentions`, lalu `notify("ticket_mention")` (event opsional) dengan cuplikan 120 karakter. Penerima mention tidak menerima lagi `ticket_reply` untuk pesan yang sama. Kandidat dimuat lewat `mentionCandidatesAction` saat user mengetik `@`.

### 8.3 Hapus tiket (`deleteTicket`)

Soft delete (PRD §12.6 kolom Aksi), izin `tickets.delete` (bawaan Super Admin & L4), bukan customer, alasan ≥ 10 karakter. Ditolak (409) bila tiket sudah punya kartu, ruang lingkup CR (baris `ticket_scopes`), atau release item — selesaikan lewat Batalkan/Tutup CR agar jejak kredit & rilis utuh. Timer diselesaikan; audit `delete` dengan `{ deletedAt, reason }`. Detail perilaku query: [04-database.md §7](04-database.md#7-soft-delete-deleted_at).

---

## 9. Release — `release.ts` (PRD §11.3)

| Fungsi | Izin | Aturan |
|---|---|---|
| `releasableTickets` | `release.create` | Tiket `READY_RELEASE`, belum dihapus, belum di release lain |
| `createRelease(v, { version, summary?, releaseDate?, ticketIds })` | `release.create` | Versi unik (regex `^\S.{0,40}$`); min. 1 tiket; semua `READY_RELEASE` dan belum di release lain; `changeNote` default = `cards.uatNote`; status `draft` |
| `updateRelease` | `release.update` | Hanya `draft`; tambah/keluarkan tiket, ubah catatan per item |
| `deleteRelease` | `release.delete` | Hanya `draft` |
| `publishRelease(v, id, { deployedConfirmed })` | `release.approve` | Wajib centang "Sudah di-deploy" (PRD §12.8). Setiap tiket harus masih `READY_RELEASE` → `CLOSED` ("Dirilis di vX"); CR → `consumeTicket` sebesar mandays developer (Bug tidak memotong kredit); status `published`, `pdfUrl = /api/releases/<id>/pdf`; notifikasi `release_published` ke grup + **per pelapor** (daftar tiket miliknya); webhook `release.published` |
| `listReleases` / `getRelease` | `release.view` | Customer hanya melihat release `published` dan hanya item organisasinya |

`createReleaseWithNotesAction` (`actions/docs.ts`) membuat draft lalu menimpa catatan per tiket dalam satu aksi.

---

## 10. Import tiket — `import.ts` (PRD §7.8)

| Batas | Nilai |
|---|---|
| Format | `.xlsx` (template resmi), maks. **5 MB**, maks. **1000 baris** |
| Akses | `ticket_import.create`; template versi tim hanya untuk vendor |

Dua template (`columnsFor(audience)`):

- **Tim**: No. Tiket Lama, Tgl Lapor (`DD-MM-YYYY`), Jam Lapor (`HH:mm`), Pelapor*, Modul*, Judul*, Deskripsi*, Hasil yang Diharapkan, Klasifikasi, Status Tiket, Prioritas, Acuan Baseline/CR, Catatan Tindak Lanjut, Analisis Developer.
- **Customer**: Pelapor*, Modul*, Jenis*, Judul*, Deskripsi*, Hasil yang Diharapkan, Urgensi.

Header dicocokkan dari judul kolom (tanda `*` diabaikan). Alur via `/api/import` ([08-api-dan-webhook.md](08-api-dan-webhook.md)): unggah → `parseWorkbook` + `validateRows` (pratinjau) → edit → `validate` ulang → `commit` → unduh baris gagal.

### Validasi per sel (`validateRows`)

| Cek | Hasil |
|---|---|
| Kolom wajib kosong | error "Wajib diisi" |
| Modul tidak ada di master (aktif) | error |
| Judul > 100 | error |
| Pelapor (username / email / no. WA → `62…`) tidak cocok | Tim: **peringatan**, disimpan sebagai "Pelapor (eksternal)"; Customer: error. Customer juga error bila pelapor dari organisasi lain |
| No. Tiket Lama sudah ada di DB / duplikat di file | error |
| Tgl/Jam tidak valid atau di masa depan | error |
| Klasifikasi / Prioritas / Jenis / Urgensi di luar daftar | error |
| Status mengandung "ruang lingkup/persetujuan/penawaran" (juga istilah lama "MoU") | error "Status ruang lingkup tidak bisa diimport – ruang lingkup CR wajib diajukan & disetujui di sistem" |
| Status Under Development/UAT tanpa Klasifikasi Bug/CR | peringatan (kartu tidak dibuat) |
| Hasil yang Diharapkan kosong (bukan Pertanyaan/Tanya) | error |

Status yang bisa diimport: Diterima (`NEW`), Sedang Ditinjau (`TRIAGE`), Under Development, Siap Dicek (UAT), Selesai (`CLOSED`), Dibatalkan. Import customer selalu `NEW`.

### Commit (`commitImport`)

- Hanya baris non-error; **diurutkan Tgl Lapor terlama** lalu urutan file, sehingga nomor `C-YYMM/NNNN` (YYMM dari Tgl Lapor) berurutan kronologis.
- Insert `import_batches` (opsi `notifyGroup`, `createCards`, `audience`), lalu tiket dengan `importBatchId`, event timeline `Import batch #<id>`.
- SLA dihitung **sejak waktu import**, bukan Tgl Lapor lama: `NEW` → timer `response` + `classify`; `UAT` → timer `uat`. Status selain `NEW` diberi `responseStatus = ON_TIME`.
- Kartu Kanban (default aktif untuk tim, `createCards`) untuk Bug/CR berstatus `IN_DEVELOPMENT`/`UAT`.
- Tidak ada WA per tiket; satu `import_done` ke grup (otomatis untuk customer, opsional `notifyGroup` untuk tim) + `import_done` **in-app saja** (`inAppOnly`) ke pengimport.
- `buildFailedRowsFile` → Excel baris gagal + kolom "Alasan Gagal".

### Batalkan batch (`cancelBatch`)

Pengunggah atau pemilik `ticket_import.delete`; maks. **24 jam** sejak import; ditolak bila ada tiket batch yang sudah diproses lanjut (punya event selain "Import batch…" atau pesan). Efek: tiket soft delete, timer selesai, kartu dihapus, batch `cancelled`. Nomor tiket tidak dipakai ulang.

---

## 11. Laporan — `reports.ts`

| Fungsi | Untuk | Isi |
|---|---|---|
| `customerHome(v)` | Beranda customer | Hitungan aktif / butuh aksi (`NEED_INFO`, `SCOPE_WAITING_APPROVAL`, `UAT`) / dikembangkan / selesai bulan ini (WIB); 10 tiket menunggu aksi; 6 terbaru; saldo kredit hanya bila `credit.view` (Approver) |
| `teamDashboard(v)` | Dashboard tim (`dashboard.view`) | Ringkasan tim, termasuk jumlah CR di tahap ruang lingkup (`SCOPE_DRAFTING` s.d. `WAITING_CREDIT`) |
| `myTasks(v)` | Tugas Saya & ringkasan harian WA | Kartu milik user (kecuali kolom `uat`/`done`) + tiket per level: L1 `NEW` (Respon awal) & `TRIAGE`; L2 `ANALYSIS` & `SCOPE_DRAFTING` (susun ruang lingkup); L3 `SCOPE_APPROVED` (isi mandays & jadwal); L4 `DISPUTE`. Diurutkan breached → warn → ok |
| `teamSlaReport(v, { from, to, moduleId?, level? })` | Laporan Tim SLA & Respon (tim saja) | KPI masuk/selesai/% respon tepat waktu/rata-rata respon (menit kerja)/kredit terpakai; kepatuhan per SLA (`response`, `classify`, `scope_draft`, `fix`); fix per prioritas; respon per anggota L1/L2; tren 12 bulan (WIB) |
| `monthlyReport(v, "YYYY-MM", orgIdForTeam?)` | Laporan bulanan customer (Approver) & API | **Tanpa SLA** (PRD §7.5): total/selesai/aktif/batal, per klasifikasi, per modul, daftar tiket, kredit terpakai bulan itu + saldo |

Export Excel/PDF laporan lewat `/api/export/sla-report` dan `/api/export/monthly` (bulanan: Excel saja).

---

## 12. Pengaturan — `src/server/settings.ts` & `src/lib/settings-schema.ts`

Setiap grup disimpan sebagai satu baris `settings` (key → jsonb). Halaman Pengaturan punya **8 tab** (grup `mou` dihapus di v1.7; migrasi `0003` menghapus barisnya). Skema Zod dan default ada di `settings-schema.ts` (aman diimpor client untuk form).

```ts
export async function getSetting<K extends SettingsKey>(key: K, tx: Tx = db): Promise<Settings[K]> {
  const [row] = await tx.select({ value: schema.settings.value }).from(schema.settings).where(eq(schema.settings.key, key));
  const merged = { ...DEFAULT_SETTINGS[key], ...((row?.value as object) ?? {}) };
  const parsed = settingsSchema[key].safeParse(merged);
  return (parsed.success ? parsed.data : DEFAULT_SETTINGS[key]) as Settings[K];
}
```

- Nilai tersimpan **di-merge di atas default** → menambah kunci baru di skema tidak butuh migrasi data. Nilai tidak valid → kembali ke default.
- `updateSetting(key, value, actor)` memvalidasi penuh (`parse`), upsert, dan mencatat audit (`module "Pengaturan"`, `entity settings.<key>`, lama → baru). Dipanggil `updateSettingAction` (izin `settings.update`).

| Key | Isi (default) |
|---|---|
| `sla` | `responseMinutes` 60, `responseReminderMinutes` 45, `classifyDays` 1, `bugFix` {CRITICAL 4 jam, HIGH 2 HK, NORMAL 5 HK, `configured: false`}, `scopeDraftDays` 3, `scopeReminderEnabled` true, `scopeReminderDays` 5, `uatDays` 5, `uatAction` "accept", `confirmDays` 3, `uatReminders` [3] |
| `workHours` | `days` [1..5] (ISO, 1 = Senin), `start` "08:00", `end` "17:00", `timezone` "Asia/Jakarta" |
| `credit` | `initialMandays` 60, `period` "yearly", `startDate` "2026-12-01", `remainder` "carry", `carryMax` 10 |
| `ticket` | `typeKeywords` {BUG, CR, QUESTION}, `synonyms` (rubah→ubah, …), `draftExpiryDays` 7 |
| `whatsapp` | `groupChatId` "", `reminderStart` "08:00", `reminderEnd` "17:00", `rateSeconds` 3, `replyDigestMinutes` 15 |
| `general` | `defaultLanguage` "id", `apkUrl` "/download/pms.apk", `apkVersion` "1.0.0" |
| `ai` | `enabled` false, `model` — hanya disimpan/ditampilkan; belum ada integrasi AI di service |
| `api` | `rateLimitPerMinute` 60 |

Hari libur (tab Jam Kerja) dikelola `saveHoliday` / `deleteHoliday` (`admin.ts`, izin `settings.update`, ber-audit).

---

## 13. Audit — `src/server/audit.ts` (PRD §11.8)

```ts
export type Actor = { userId: string | null; name: string; roleName?: string | null; ip?: string | null; userAgent?: string | null };
export const SYSTEM_ACTOR: Actor = { userId: null, name: "Sistem", roleName: null };

/** Tulis Audit Log (PRD §11.8). Append-only - tidak ada fungsi ubah/hapus. Panggil di dalam transaksi perubahan. */
export async function audit(tx: Tx, actor: Actor, e: AuditEntry) { /* insert audit_logs */ }
```

- `Actor` dari `actorOf(v)` (user login, membawa IP & user-agent), Viewer sintetis API key, atau `SYSTEM_ACTOR` untuk job otomatis (dicatat sebagai pengguna "Sistem").
- `AuditEntry`: `module` (mis. `Tiket`, `Klasifikasi`, `Ruang Lingkup CR`, `Kredit`, `Board`, `Release`, `Import`, `Master Data`, `Role & Hak Akses`, `Pengaturan`, `Akun`, `Auth`), `entity`, `entityId`, `action` (`create`/`update`/`delete`/`approve`/`login`), `oldValue`, `newValue`.
- Selalu panggil di transaksi yang sama dengan perubahan agar audit ikut rollback bila gagal.
- Pembacaan: `listAuditLogs(v, query)` (`admin.ts`, izin `audit_log.view`): filter modul, aksi, pelaku (`"system"` = null), rentang tanggal WIB, pencarian ≥ 3 karakter di nama/objek/nilai jsonb; maks. 100 per halaman.
- Retensi: job `housekeeping` menghapus baris > 730 hari (2 tahun, PRD §11.8). Tidak ada jalur lain yang mengubah/menghapus audit.

Yang wajib diaudit saat menambah fitur: perubahan status, klasifikasi, ruang lingkup CR (versi, keputusan, mandays), kredit, master data, pengaturan, role, API key/webhook, sesi, import (PRD §15). Checklist kontribusi: [14-konvensi-dan-kontribusi.md](14-konvensi-dan-kontribusi.md).
