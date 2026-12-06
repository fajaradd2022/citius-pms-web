# 06 · Alur Bisnis (Domain Rules)

Bagaimana aturan PRD diimplementasikan di service backend: siklus tiket, SLA jam kerja, MoU multi-CR, kredit mandays, aturan CR, sinkronisasi Kanban, release, import, diskusi, laporan, pengaturan, dan audit.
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
  ANALYSIS: ["NEED_INFO", "IN_DEVELOPMENT", "MOU_DRAFTING", "CLOSED", "CANCELLED"],
  MOU_DRAFTING: ["MOU_WAITING_SIGN", "CANCELLED"],
  MOU_WAITING_SIGN: ["MOU_DRAFTING", "DISPUTE", "CLOSED", "WAITING_CREDIT", "IN_DEVELOPMENT", "CANCELLED"],
  DISPUTE: ["MOU_WAITING_SIGN", "MOU_DRAFTING", "CLOSED", "CANCELLED"],
  WAITING_CREDIT: ["IN_DEVELOPMENT", "CANCELLED"],
  IN_DEVELOPMENT: ["UAT", "TERMINATED"],
  UAT: ["IN_DEVELOPMENT", "READY_RELEASE", "TERMINATED"],
  READY_RELEASE: ["CLOSED", "TERMINATED"],
  CLOSED: [], CANCELLED: [], TERMINATED: [],
};
const PAUSING: TicketStatus[] = ["NEED_INFO", "MOU_WAITING_SIGN", "UAT", "WAITING_CREDIT"];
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
    NEW --> CANCELLED: pelapor cancelByReporter()
    NEW --> NEED_INFO: tim requestInfo()
    TRIAGE --> NEED_INFO: requestInfo()
    TRIAGE --> ANALYSIS: L1 escalate()
    TRIAGE --> CLOSED: confirmResolved() / auto-close confirm
    NEED_INFO --> NEW: customer membalas (statusBeforeInfo)
    NEED_INFO --> TRIAGE: customer membalas
    NEED_INFO --> ANALYSIS: customer membalas
    ANALYSIS --> NEED_INFO: requestInfo()
    ANALYSIS --> IN_DEVELOPMENT: L2 decide(BUG) + kartu
    ANALYSIS --> MOU_DRAFTING: L2 decide(CR)
    ANALYSIS --> CLOSED: confirmResolved() / auto-close
    ANALYSIS --> CANCELLED: cancelCR()
    MOU_DRAFTING --> MOU_WAITING_SIGN: sendMou()
    MOU_DRAFTING --> CANCELLED: cancelCR()
    MOU_WAITING_SIGN --> IN_DEVELOPMENT: signMou approve + kredit cukup
    MOU_WAITING_SIGN --> WAITING_CREDIT: signMou approve + kredit kurang
    MOU_WAITING_SIGN --> MOU_DRAFTING: reviseMou() setelah ditolak
    MOU_WAITING_SIGN --> DISPUTE: escalateDispute()
    MOU_WAITING_SIGN --> CLOSED: expireMou() (worker)
    MOU_WAITING_SIGN --> CANCELLED: cancelCR()
    DISPUTE --> MOU_DRAFTING: resolveDispute revise/resend
    DISPUTE --> CLOSED: resolveDispute close
    DISPUTE --> CANCELLED: cancelCR()
    WAITING_CREDIT --> IN_DEVELOPMENT: processWaitingCredit()
    WAITING_CREDIT --> CANCELLED: cancelCR()
    IN_DEVELOPMENT --> UAT: kartu ke "Siap UAT"
    IN_DEVELOPMENT --> TERMINATED: closeCR() / changeRequest()
    UAT --> READY_RELEASE: uatAccept() / auto-accept
    UAT --> IN_DEVELOPMENT: uatReject() / kartu ditarik
    UAT --> TERMINATED: closeCR()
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
| `MOU_DRAFTING` | Menyiapkan Penawaran (MoU) | blue | |
| `MOU_WAITING_SIGN` | Menunggu Persetujuan Anda | yellow | ✔ |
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
| `cancelByReporter` | `tickets.update`; customer hanya pelapor | `NEW → CANCELLED` | Alasan ≥ 10 karakter |
| `respond` (L1 "Respon Awal") | tim + `tickets.update` | `NEW → TRIAGE` | Respon pertama: `responseStatus` ON_TIME/LATE dibanding `dueAt` timer `response`, `respondedAt`, assignee default = perespon; selesaikan timer `response`; catatan → pesan `follow_up` |
| `classify` | tim + `classification.update` (atau `approve`) | — | Stage `final` bila punya `approve` dan status bukan NEW/TRIAGE; selesaikan timer `classify`; notifikasi `ticket_classified` bila klasifikasi berubah |
| `requestInfo` | tim + `tickets.update` | → `NEED_INFO` | Pertanyaan ≥ 10 karakter; pesan `info_request`; notifikasi `need_info` |
| `escalate` | tim + `classification.update` | `TRIAGE → ANALYSIS` | Ditolak saat `NEW` ("Beri respon awal…"); `currentLevel = L2`; notifikasi `escalate_l2` |
| `answer` (Jawab & Tutup) | tim + `tickets.update` | tetap `TRIAGE`/`ANALYSIS` | Hanya klasifikasi `QUESTION`/`DATA_MASTER`; pesan `answer`; timer `confirm` (`confirmDays` HK); selesaikan `classify` & `response`; notifikasi `ticket_confirm` |
| `confirmResolved` | pelapor (customer) | → `CLOSED` | Wajib ada timer `confirm` aktif; pesan sistem; notifikasi `ticket_closed` |
| `decide` | tim + `classification.approve` | `ANALYSIS → IN_DEVELOPMENT` (BUG) / `→ MOU_DRAFTING` (CR) | Klasifikasi final + `baselineRef`; BUG: `currentLevel = L3`, timer `fix` dari prioritas, **kartu Kanban** (due = tanggal `dueAt` timer), notifikasi `ticket_in_dev`; CR: timer `mou_draft`. Notifikasi `ticket_classified` bila berubah |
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

`nextNumber(tx, "ticket" | "mou")` menaikkan `counters.value` secara atomik (`INSERT … ON CONFLICT DO UPDATE SET value = value + 1 RETURNING`). Nomor **tidak reset per bulan**; `YYMM` diambil dari tanggal WIB:

- Tiket: `C-${yymm(reportedAt)}/${n.padStart(4)}` → `C-2612/0014`. Di URL `/` diganti `-` (`ticketSlug`/`ticketFromSlug` di `src/lib/labels.ts`).
- MoU: `MOU-${yymm(now)}-${n.padStart(4)}` → `MOU-2612-0007`.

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
| `mou_draft` | Penyusunan MoU | `mouDraftDays` HK (3) | `decide(CR)`, revisi MoU | `sendMou` / kirim ulang | ✔ |
| `mou_sign` | Tanda tangan MoU | `mouSignDays` HK (5) | MoU dikirim | `signMou` (setuju/tolak) | ✗ |
| `uat` | UAT | `uatDays` HK (5) | kartu masuk Siap UAT, import status UAT | `uatAccept`/`uatReject`/kartu ditarik | ✗ |
| `confirm` | Konfirmasi PIC | `confirmDays` HK (3) | `answer()` | tiket ditutup | ✗ |

```ts
export const TEAM_TIMERS: SlaKind[] = ["response", "classify", "fix", "mou_draft"];
```

- `startTimer(tx, ticketId, kind, targetMinutes, cal, at?, paused?)` menutup timer aktif sejenis dulu (satu timer aktif per jenis), lalu menyimpan `targetMinutes` dan `dueAt = addWorkMinutes(at, target)`. Karena target **disimpan per timer**, perubahan Pengaturan hanya berlaku untuk tahap yang dimulai setelahnya (PRD §11.7).
- `completeTimers(tx, ticketId, kinds?, at?)` mengisi `completedAt` (semua jenis bila `kinds` kosong).

### 2.3 Jeda (pause) & lanjut (resume)

PRD §7.5: SLA berhenti saat `NEED_INFO`, `MOU_WAITING_SIGN`, `UAT`, `WAITING_CREDIT`, atau "Gangguan sisi DSSP".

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
| `mou_draft` | sisa ≤ 1 HK → `sla_warning` "H-1" ke L2 + L3 | `sla_warning` ke L4 |
| `mou_sign` | Tiap hari di `mouSignReminders` (H+3, H+4) → `mou_sign_reminder` **sekali per MoU** ke PIC pelapor / Approver | `expireMou()`: MoU `expired`, semua tiket → `CLOSED`, item dikeluarkan |
| `uat` | Tiap hari di `uatReminders` (H+3) → `uat_reminder` ke pelapor | `autoAcceptUat()`: dianggap sesuai → `READY_RELEASE`, kartu ke Done |
| `confirm` | — | `autoCloseUnconfirmed()`: `TRIAGE`/`ANALYSIS → CLOSED` + `ticket_closed` |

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

## 4. MoU multi-CR — `mou.ts` (PRD §11.1–11.2)

### 4.1 Status MoU

```mermaid
stateDiagram-v2
    [*] --> draft: createMou (L2)
    draft --> waiting_sign: sendMou
    draft --> cancelled: item terakhir dikeluarkan
    waiting_sign --> signed: signMou approve + kredit cukup
    waiting_sign --> waiting_credit: signMou approve + kredit kurang
    waiting_credit --> signed: processWaitingCredit
    waiting_sign --> rejected: signMou reject
    waiting_sign --> expired: lewat mouSignDays (worker)
    rejected --> draft: reviseMou (revisi+1)
    rejected --> dispute: escalateDispute
    dispute --> draft: resolveDispute revise (revisi+1)
    dispute --> waiting_sign: resolveDispute resend
    dispute --> cancelled: resolveDispute close
    waiting_sign --> waiting_sign: CR dibatalkan → revisi+1 & kirim ulang
```

### 4.2 Penyusunan

| Fungsi | Izin | Aturan |
|---|---|---|
| `createMou(v, ticketIds)` | `mou.create` (L2) | `assertEligibleTickets`: semua CR berstatus `MOU_DRAFTING`, satu organisasi, belum ada di MoU aktif. Item dibuat urut pilihan; `scope` default = `expectedResult`; `baselineRef` default `CR <no MoU>`; notifikasi `mou_mandays_request` ke L3 (batas = `dueAt` timer `mou_draft` paling awal) |
| `addTickets` / `removeTicket` | `mou.create` | Hanya MoU `draft`; item keluar diberi `removedAt`; tanpa item → `cancelled` |
| `updateItem(v, itemId, patch)` | `scope`/`outOfScope` = `mou.create` (L2); `mandays`/jadwal = `mou.update` (L3) | Hanya `draft`; mandays 0 < x ≤ 999; mulai ≤ selesai; total & jadwal MoU dihitung ulang (`recomputeTotals`) |
| `updateTerms` | `mou.create` | Hanya `draft` |
| `remindL3Action` (Server Action `docs.ts`) | `mou.create` | Kirim ulang `mou_mandays_request` untuk MoU draft |

DB menjamin "1 CR hanya di 1 MoU aktif" lewat unique index parsial `mou_items_active_ticket_uq`.

### 4.3 Kirim & tanda tangan

`sendMou` → `dispatchForSigning`:

1. Semua item wajib punya ruang lingkup, mandays, dan jadwal.
2. `signerRole = total > mou.picMaxMandays (5) ? "approver" : "pic"`.
3. `docHash` = SHA-256 dari JSON kanonik (nomor, revisi, syarat, item: tiket/judul/lingkup/mandays/jadwal) — **hash isi dokumen**, bukan byte PDF.
4. `signDueAt = addWorkMinutes(now, mouSignDays HK)`; status `waiting_sign`.
5. Semua tiket bersamaan → `MOU_WAITING_SIGN`; timer `mou_draft` selesai, `mou_sign` mulai.
6. Notifikasi `mou_ready_sign`: Approver organisasi (`orgApprovers`) bila `approver`, atau pelapor setiap tiket bila `pic`.

```mermaid
sequenceDiagram
    actor C as Customer (PIC/Approver)
    participant A as signMouAction
    participant M as mou.signMou
    participant K as credit.ts
    participant B as board.ts
    participant N as notify / webhook
    C->>A: Setujui / Tidak Setuju (+alasan)
    A->>M: signMou(v, mouId, {decision, reason})
    M->>M: cek mou.approve, customer, org sama, status waiting_sign, signerRole
    M->>M: insert mou_signatures (nama, jabatan, IP, UA, docHash)
    M->>M: completeTimers(mou_sign), audit "approve"
    alt reject
        M->>M: status rejected, followUpNote tiket
        M->>N: mou_decided (L2 + grup)
    else approve
        M->>N: mou_decided + webhook mou.signed
        M->>K: getBalance → free
        alt total > free
            M->>M: status waiting_credit, tiket → WAITING_CREDIT
        else cukup
            M->>K: allocateItem per item (ALLOCATE)
            M->>M: tiket → IN_DEVELOPMENT (L3)
            M->>B: createCardForTicket (1 kartu per CR, due = scheduleEnd)
            M->>N: ticket_in_dev ke pelapor
        end
    end
```

Aturan penandatangan (`canSignTotal`): harus customer dengan `mou.approve`; MoU `approver` hanya bisa ditandatangani user ber-`roleKey === "approver"`; MoU `pic` bisa ditandatangani PIC maupun Approver (Approver punya semua hak PIC). Alasan tolak ≥ 10 karakter. IP & user-agent tanda tangan hanya ditampilkan ke tim. Customer tidak bisa melihat MoU `draft`.

### 4.4 Ditolak, revisi, sengketa, kedaluwarsa

| Fungsi | Pemicu | Efek |
|---|---|---|
| `reviseMou` | L2 (`mou.create`), MoU `rejected`/`dispute` | `toDraftRevision`: `revision + 1`, reset `signedAt/sentAt/signDueAt/docHash`, status `draft`, tiket → `MOU_DRAFTING`, timer `mou_draft` baru |
| `escalateDispute` | L2, MoU `rejected` | MoU `dispute`, tiket → `DISPUTE` (`currentLevel = L4`), notifikasi `dispute` ke L4 dengan alasan tolak terakhir |
| `resolveDispute(outcome, note)` | `mou.approve`, tim (L4), note ≥ 10 | `revise` → revisi draft; `resend` → tiket ke `MOU_DRAFTING` lalu langsung dikirim ulang (revisi sama); `close` → MoU `cancelled`, tiket `CLOSED` |
| `expireMou` | worker, `mou_sign` lewat | MoU `expired`, tiket `CLOSED` ("tidak ditandatangani dalam N hari kerja"), item `removedAt` |
| `reissueAfterRemoval` | `cancelCR` | Hitung ulang; tanpa item → `cancelled`; bila MoU `waiting_sign`/`dispute`/`rejected` → `revision + 1`, kirim ulang otomatis (PRD §11.5) |

Setelah customer menolak, tiket tetap berstatus `MOU_WAITING_SIGN` (hanya `followUpNote` berubah) sampai L2 memilih revisi atau sengketa.

### 4.5 Menunggu kredit

`processWaitingCredit(tx, orgId, actor)` memproses MoU `waiting_credit` urut `signedAt` terlama; berhenti di MoU pertama yang masih kurang. Dipanggil oleh `topUpAction` (setelah top-up) dan job harian `creditRollover`.

PDF MoU: `GET /api/mous/[number]/pdf` (lihat [08-api-dan-webhook.md](08-api-dan-webhook.md)).

---

## 5. Kredit mandays — `credit.ts` (PRD §11.4)

### 5.1 Tiga angka

```
Total     = Σ mandays (topup, carry_over, expire)   ← periode berjalan; expire bernilai negatif
Terpakai  = −Σ mandays (consume)                    ← periode berjalan
Tersedia  = Total − Terpakai
```

`getBalance(tx, orgId)` juga mengembalikan dua angka internal:

- `allocated` = `outstandingAllocation()` — alokasi MoU yang masih berjalan: `Σ allocate − Σ unallocate + Σ consume (bermandays negatif) yang punya mou_item_id`.
- `free` = `available − allocated` — dipakai **hanya** untuk cek kecukupan saat tanda tangan (`total MoU > free` → Menunggu Kredit), agar kredit tidak terpakai ganda.

### 5.2 Jenis ledger

| `kind` | Kapan | Fungsi | Tanda `mandays` | Ubah Tersedia? |
|---|---|---|---|---|
| `topup` | Saldo awal periode (otomatis) / top-up PO (manual, `credit.create`) | `currentPeriod`, `rolloverIfDue`, `topUp` | + | ✔ |
| `allocate` | MoU ditandatangani & kredit cukup, per item | `allocateItem` (idempoten) | + (besaran) | ✗ |
| `consume` | Publish Release / CR ditutup setelah tahap developer | `consumeItem` (idempoten; kembalikan md terpotong) | − | ✔ |
| `unallocate` | CR dibatalkan di tahap MoU | `unallocateItem` (hanya bila ter-alokasi & belum dipotong) | + (besaran) | ✗ |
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
const CANCELLABLE: TicketStatus[] = ["ANALYSIS", "MOU_DRAFTING", "MOU_WAITING_SIGN", "DISPUTE", "WAITING_CREDIT"];
const CLOSABLE: TicketStatus[] = ["IN_DEVELOPMENT", "UAT", "READY_RELEASE"];
```

Siapa boleh (`assertMayChangeCR`): pembaca tiket dengan `tickets.update`, dan **customer** (organisasi tiket) atau tim dengan `classification.approve` (L2). Hanya tiket berklasifikasi `CR`.

| Fungsi | Status asal | Hasil | Kredit |
|---|---|---|---|
| `cancelCR(v, id, reason)` | `CANCELLABLE` | `CANCELLED`; item MoU dikeluarkan; `reissueAfterRemoval` (revisi & kirim ulang bila perlu) | `unallocate` bila sudah dialokasikan → tidak ada potongan |
| `closeCR(v, id, reason, tx?)` | `CLOSABLE` | `TERMINATED`; kartu → Done, `terminated = true`, label "Dihentikan" | `consume` penuh sesuai mandays item MoU |
| `changeRequest(v, id, input)` | `CLOSABLE` | CR baru (`replacesTicketId`, langsung `ANALYSIS`, notifikasi `escalate_l2`) + `closeCR` lama dengan alasan "Diganti dengan <no baru>" — satu transaksi | `consume` CR lama |
| `closePreview(v, id)` | — | Rincian pop-up: `stage` (`developer`/`mou`/`closed`), `mouNumber`, `allocated`, `consumed`, `returned` | Dihitung backend; UI hanya menampilkan |

Alasan wajib ≥ 10 karakter. Semua jalur memanggil notifikasi `cr_changed` ke grup + L2 + assignee kartu. `getTicketDetail().actions.cancelCR / closeCR / changeRequest` memakai aturan yang sama untuk menampilkan tombol.

---

## 7. Kanban ↔ tiket — `board.ts` (PRD §9)

MVP memakai satu papan (`DEFAULT_BOARD_ID = 1`). Kolom sistem dicari lewat `system_key`: `todo`, `uat`, `done`.

### 7.1 Kartu otomatis

`createCardForTicket(tx, t, actor, { mandays?, dueDate? })` — idempoten (1 kartu per tiket):

| Pemicu | `dueDate` | `mandays` |
|---|---|---|
| `decide(BUG)` | Tanggal `dueAt` timer `fix` | — |
| MoU ditandatangani & kredit cukup (per CR) | `scheduleEnd` item MoU | mandays item |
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

Sinkron balik dari tiket ke kartu (`moveTicketCardTo`): UAT sesuai → Done; UAT belum sesuai → To Do posisi 0; Tutup CR → Done + `terminated`.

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

Soft delete (PRD §12.6 kolom Aksi), izin `tickets.delete` (bawaan Super Admin & L4), bukan customer, alasan ≥ 10 karakter. Ditolak (409) bila tiket sudah punya kartu, item MoU aktif, atau release item — selesaikan lewat Batalkan/Tutup CR agar jejak kredit & rilis utuh. Timer diselesaikan; audit `delete` dengan `{ deletedAt, reason }`. Detail perilaku query: [04-database.md §7](04-database.md#7-soft-delete-deleted_at).

---

## 9. Release — `release.ts` (PRD §11.3)

| Fungsi | Izin | Aturan |
|---|---|---|
| `releasableTickets` | `release.create` | Tiket `READY_RELEASE`, belum dihapus, belum di release lain |
| `createRelease(v, { version, summary?, releaseDate?, ticketIds })` | `release.create` | Versi unik (regex `^\S.{0,40}$`); min. 1 tiket; semua `READY_RELEASE` dan belum di release lain; `changeNote` default = `cards.uatNote`; status `draft` |
| `updateRelease` | `release.update` | Hanya `draft`; tambah/keluarkan tiket, ubah catatan per item |
| `deleteRelease` | `release.delete` | Hanya `draft` |
| `publishRelease(v, id, { deployedConfirmed })` | `release.approve` | Wajib centang "Sudah di-deploy" (PRD §12.8). Setiap tiket harus masih `READY_RELEASE` → `CLOSED` ("Dirilis di vX"); CR dengan item MoU → `consumeItem` (Bug tidak memotong kredit); status `published`, `pdfUrl = /api/releases/<id>/pdf`; notifikasi `release_published` ke grup + **per pelapor** (daftar tiket miliknya); webhook `release.published` |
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
| Status mengandung "MoU/persetujuan/penawaran" | error "Status MoU tidak bisa diimport – MoU wajib dibuat di sistem" |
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
| `customerHome(v)` | Beranda customer | Hitungan aktif / butuh aksi (`NEED_INFO`, `MOU_WAITING_SIGN`, `UAT`) / dikembangkan / selesai bulan ini (WIB); 10 tiket menunggu aksi; 6 terbaru; saldo kredit hanya bila `credit.view` (Approver) |
| `teamDashboard(v)` | Dashboard tim (`dashboard.view`) | Ringkasan tim |
| `myTasks(v)` | Tugas Saya & ringkasan harian WA | Kartu milik user (kecuali kolom `uat`/`done`) + tiket per level: L1 `NEW` (Respon awal) & `TRIAGE`; L2 `ANALYSIS` & `MOU_DRAFTING`; L3 `MOU_DRAFTING` (isi mandays); L4 `DISPUTE`; L2 juga MoU `rejected`. Diurutkan breached → warn → ok |
| `teamSlaReport(v, { from, to, moduleId?, level? })` | Laporan Tim SLA & Respon (tim saja) | KPI masuk/selesai/% respon tepat waktu/rata-rata respon (menit kerja)/kredit terpakai; kepatuhan per SLA (`response`, `classify`, `mou_draft`, `fix`); fix per prioritas; respon per anggota L1/L2; tren 12 bulan (WIB) |
| `monthlyReport(v, "YYYY-MM", orgIdForTeam?)` | Laporan bulanan customer (Approver) & API | **Tanpa SLA** (PRD §7.5): total/selesai/aktif/batal, per klasifikasi, per modul, daftar tiket, kredit terpakai bulan itu + saldo |

Export Excel/PDF laporan lewat `/api/export/sla-report` dan `/api/export/monthly` (bulanan: Excel saja).

---

## 12. Pengaturan — `src/server/settings.ts` & `src/lib/settings-schema.ts`

Setiap grup disimpan sebagai satu baris `settings` (key → jsonb). Skema Zod dan default ada di `settings-schema.ts` (aman diimpor client untuk form).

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
| `sla` | `responseMinutes` 60, `responseReminderMinutes` 45, `classifyDays` 1, `bugFix` {CRITICAL 4 jam, HIGH 2 HK, NORMAL 5 HK, `configured: false`}, `mouDraftDays` 3, `mouSignDays` 5, `mouSignAction` "close", `uatDays` 5, `uatAction` "accept", `confirmDays` 3, `mouSignReminders` [3, 4], `uatReminders` [3] |
| `workHours` | `days` [1..5] (ISO, 1 = Senin), `start` "08:00", `end` "17:00", `timezone` "Asia/Jakarta" |
| `mou` | `picMaxMandays` 5, `terms` (3 butir syarat default) |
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
- `AuditEntry`: `module` (mis. `Tiket`, `Klasifikasi`, `MoU`, `Kredit`, `Board`, `Release`, `Import`, `Master Data`, `Role & Hak Akses`, `Pengaturan`, `Akun`, `Auth`), `entity`, `entityId`, `action` (`create`/`update`/`delete`/`approve`/`login`), `oldValue`, `newValue`.
- Selalu panggil di transaksi yang sama dengan perubahan agar audit ikut rollback bila gagal.
- Pembacaan: `listAuditLogs(v, query)` (`admin.ts`, izin `audit_log.view`): filter modul, aksi, pelaku (`"system"` = null), rentang tanggal WIB, pencarian ≥ 3 karakter di nama/objek/nilai jsonb; maks. 100 per halaman.
- Retensi: job `housekeeping` menghapus baris > 730 hari (2 tahun, PRD §11.8). Tidak ada jalur lain yang mengubah/menghapus audit.

Yang wajib diaudit saat menambah fitur: perubahan status, klasifikasi, MoU, kredit, master data, pengaturan, role, API key/webhook, sesi, import (PRD §15). Checklist kontribusi: [14-konvensi-dan-kontribusi.md](14-konvensi-dan-kontribusi.md).
