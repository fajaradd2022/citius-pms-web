# PRD — Project Management System (PMS) Intraweb DSSP

| Item | Keterangan |
|---|---|
| Produk | **Citius PMS** — Tiketing & Task Board untuk Paket M&E Intraweb DSSP |
| Pemilik produk | PT Citius Solusi Indonesia (Vendor) |
| Pengguna | PT DSSP Power Sumsel (Customer) & Tim Citius (L1–L4) |
| Versi dokumen | v1.6 — 6 Desember 2026 (frontend hidup & responsif: **sidebar bisa disembunyikan/dimunculkan**, aturan **responsif lintas perangkat** (§12.7), standar **interaksi, transisi & dialog** (§12.8), kriteria penerimaan baru). v1.5 — 5 Desember 2026 (disesuaikan dengan mockup final: **Role & Hak Akses fleksibel**, **Audit Log**, tab **API & Webhook**, model kredit Total/Terpakai/Tersedia, SLA & respon awal khusus Tim, navigasi bottom nav maks 4 + menu ⋮, nomor WA di halaman Akun, daftar layar desktop ↔ mobile, prototype klik). Riwayat versi: lihat §21 |
| Status | Draft untuk review |
| Acuan | `SOP-Tiketing-DSSP.drawio` (Alur Tiket per Level L1–L4), `Refrensi Design - PT DSSP Power Sumsel` (UI Intraweb), mockup `design-mockup-dssp.pen` & prototype klik (§20) |

---

## 1. Deskripsi Singkat

Citius PMS adalah aplikasi sederhana (web + mobile) untuk **satu jalur komunikasi resmi** antara Customer (DSSP) dan Vendor (Citius) selama masa Maintenance & Enhancement Intraweb DSSP.

Aplikasi punya **2 fitur besar**:

1. **Tiketing (alur Waterfall)** — Customer menekan tombol **+**, lalu cukup mengetik permintaannya (contoh: *"rubah flow approval SLP"*) di halaman **Buat Tiket** bergaya chat. Sistem mengenali modul & jenisnya, menanyakan info wajib yang kurang, menampilkan **ringkasan untuk dikonfirmasi**, lalu tiket berjalan bertahap (Klasifikasi → Analisis → MoU → Development → UAT → Selesai) sesuai SOP L1–L4.
2. **Task Board Developer (Kanban, mirip Trello)** — Tiket yang sudah **jelas dan disetujui** otomatis menjadi kartu di papan developer. Selama kartu dikerjakan, Customer cukup melihat status **"Under Development"**.

**WhatsApp hanya untuk notifikasi** (via WAHA): setiap pesan berisi ringkasan + **link** ke aplikasi. Semua aksi (balas, approve, sign MoU, UAT) dilakukan di aplikasi, bukan di WA. Satu-satunya pengecualian: L1 boleh **japri manual** ke pelapor untuk menanyakan info tambahan yang tidak wajib, lalu mencatat jawabannya ke tiket.

> Prinsip: *"Customer tidak perlu belajar apa-apa."* Satu tombol utama, bahasa awam, status yang jelas, tidak perlu login berulang-ulang.

---

## 2. Latar Belakang & Masalah

| Masalah saat ini | Dampak |
|---|---|
| Permintaan masuk lewat chat WA pribadi/grup, tercecer | Sulit dilacak, tidak ada nomor tiket & SLA |
| Permintaan customer sering tidak lengkap ("tolong ubah approval") | Bolak-balik tanya, klasifikasi Bug vs CR lambat |
| Perubahan kecil dianggap "bug" padahal CR | Sengketa kredit mandays |
| MoU dikirim manual (email/PDF), tanda tangan lama | CR tertahan, SLA MoU 5 HK sering lewat |
| Tugas developer tidak terlihat oleh SPV/PM | Sulit memantau beban & progres |

## 3. Tujuan & Metrik Sukses

| Tujuan | Metrik | Target |
|---|---|---|
| Semua permintaan tercatat | % permintaan masuk via PMS (bukan chat langsung) | ≥ 90% dalam 1 bulan |
| Tiket langsung lengkap | % tiket dibuat tanpa ditanya ulang oleh L1 | ≥ 70% |
| Respon awal cepat | Respon awal L1 | ≤ 1 jam (jam kerja) |
| Klasifikasi cepat | Tiket diklasifikasi | ≤ 1 HK |
| MoU cepat ditandatangani | Median waktu sign MoU | ≤ 2 HK |
| Mudah dipakai customer | Waktu buat tiket di halaman Buat Tiket (sampai klik Konfirmasi) | ≤ 2 menit |
| Transparan | Customer bisa cek status tanpa tanya via WA | Keluhan "statusnya gimana?" turun ≥ 50% |

---

## 4. Boundary (Ruang Lingkup)

### 4.1 In Scope (MVP)

| # | Fitur | Catatan |
|---|---|---|
| 1 | Login sekali (**username + password**), sesi panjang (web & app) | Tidak perlu login berulang-ulang (lihat §11.6) |
| 2 | **Halaman Buat Tiket** (1 form gaya percakapan, dibuka dari tombol **+**) | Deteksi kata kunci (tanpa AI), tanya hanya field wajib, **Kartu Ringkasan bisa diedit + tombol Konfirmasi** (§8) |
| 3 | Bahasa **Indonesia & Inggris** | Pilihan bahasa per user (UI & template WA) |
| 4 | Tiketing alur waterfall sesuai SOP L1–L4 | Bug, CR, Pertanyaan, Data Master |
| 5 | Diskusi per tiket (thread komentar + lampiran) | Satu-satunya tempat komunikasi resmi |
| 6 | Timeline status tiket (stepper) di sisi customer | Status disederhanakan |
| 7 | **MoU CR**: susun, kirim, **sign digital cukup klik tombol** | **1 MoU bisa untuk beberapa CR**; link sign dikirim via WA japri (§11.1–11.2) |
| 8 | Saldo **kredit mandays** (ledger sederhana) | Tampil sebagai **Total · Terpakai · Tersedia**; MoU hanya *dialokasikan*, kredit dipotong saat Release dipublish / CR ditutup (§11.4) |
| 9 | **Kanban Board developer** | Drag & drop, assignee, checklist, due date, label |
| 10 | Sinkron otomatis Kartu ↔ Tiket | Status tiket ikut pergerakan kartu |
| 11 | **Notifikasi WA via WAHA** | Grup (tiket baru) & japri (MoU, tugas per layer) |
| 12 | Notifikasi in-app (lonceng) | Cadangan jika WA gagal |
| 13 | SLA timer & reminder otomatis | Semua angka SLA diatur Super Admin di **halaman Pengaturan** (§11.7) |
| 14 | Dashboard ringkas & export laporan bulanan (**Excel saja**) | Customer: jumlah tiket, jenis, modul, kredit. **Kepatuhan SLA & respon awal hanya di Laporan Tim** (§7.5) |
| 15 | Master data: user, modul Intraweb, hari libur, template pesan WA, status WAHA | Oleh Super Admin |
| 16 | Tampilan **mobile (Capacitor)** + **desktop (web responsif)** | Satu codebase Next.js |
| 17 | **Standar tabel data** di semua tabel | Toolbar Kolom/Excel/PDF/Print/Show rows/Refresh, search min 3 karakter, **search banyak tiket dengan `;`**, kolom aksi (lihat §7.7 & §12.6) |
| 18 | **Import tiket massal** (**Excel saja**) | Tim Citius & customer; template, validasi & pratinjau, nomor tiket baru dari sistem (§7.8) |
| 19 | **Release Version** (Dokumen Version Release) | **1 Release bisa untuk beberapa CR/Bug**, PDF Release Doc otomatis (§11.3) |
| 20 | **Aturan batal & ubah CR** | CR hanya bisa dibatalkan selama tahap MoU; setelah Under Development hanya bisa ditutup dengan potong kredit (§11.5) |
| 21 | **Halaman Pengaturan** (Super Admin) | 9 tab: SLA, Jam Kerja, MoU, Kredit, Tiket, WhatsApp, Umum, AI (opsional), **API** (§11.7) |
| 22 | **Link WA pintar** | HP Android → buka APK / tawarkan install / lanjut browser; desktop → browser (§10.5) |
| 23 | **Role & Hak Akses fleksibel** | Super Admin mengatur akses **setiap role ke setiap menu/fitur** (Lihat/Buat/Ubah/Hapus/Setujui/Export + cakupan data), bisa membuat role baru (§5.1) |
| 24 | **Audit Log** | Jejak semua perubahan data & pengaturan, hanya-baca, bisa difilter & export Excel (§11.8) |
| 25 | **API key & Webhook** | Integrasi dengan sistem lain (mis. Intraweb DSSP) untuk membuat tiket, membaca status/laporan, dan menerima event (§11.7) |
| 26 | **Halaman Akun** per user | Nomor WhatsApp (+ kirim tes), preferensi notifikasi WA, bahasa, ubah password, sesi aktif (§11.6) |

### 4.2 Out of Scope (tidak dikerjakan di versi ini)

| # | Tidak termasuk | Alasan / alternatif |
|---|---|---|
| 1 | Membalas / approve / membuat tiket **lewat WA** (chatbot WA 2 arah) | WA hanya notifikasi + link. Japri L1 untuk info tambahan dilakukan manual dari WA L1, jawabannya dicatat ke tiket |
| 2 | Tanda tangan elektronik tersertifikasi (PSrE: PrivyID, Peruri, dll.), OTP, atau tanda tangan gambar | Sign MoU cukup **klik tombol** + jejak audit (§11.2) |
| 3 | Integrasi Git (GitHub/GitLab), CI/CD, time tracking detail | Kanban cukup manual |
| 4 | Gantt chart, sprint/scrum, story point | Cukup Kanban |
| 5 | Billing/invoice & pembayaran top-up kredit | Top-up dicatat manual oleh Admin (berdasarkan PO) |
| 6 | Push notification native (FCM/APNs) | WA + in-app sudah cukup |
| 7 | Mode offline penuh | Hanya layar "tidak ada koneksi" |
| 8 | Multi-customer/multi-project kompleks | Desain data siap multi-organisasi, UI fokus 1 project (DSSP) |
| 9 | Chat real-time (typing indicator, dll.) | Thread komentar biasa sudah cukup |
| 10 | Bahasa selain Indonesia & Inggris | — |
| 11 | Monitoring server/uptime otomatis membuat tiket | Fase berikutnya |
| 12 | Aplikasi **iOS** & distribusi Play Store | Pengguna iPhone memakai browser; Android memakai APK yang diunduh dari server Citius |
| 13 | AI intake di Fase 1 | Diganti deteksi kata kunci; AI opsional nanti (§8.2) |
| 14 | Login OTP / email / SSO | Cukup username + password |

### 4.3 Asumsi

- Hanya ada 1 nomor WhatsApp pengirim (dikelola WAHA) dan 1 grup WA Support. Anggota grup: **1 perwakilan DSSP**, sisanya tim operasional Citius.
- Domain aplikasi, server hosting, WAHA, dan file APK **seluruhnya milik & dikelola Citius**.
- Nomor WA setiap user tercatat dan valid (format `62xxx`).
- Jam kerja SLA: Senin–Jumat 08.00–17.00 WIB, kecuali hari libur nasional (master hari libur).
- Modul Intraweb DSSP (SLP, Leave Permit, Overtime, Car Request, Medical, Training, Consumable/ATK, Canteen, Helpdesk IT, Website, Workflow Approval, dll.) menjadi master pilihan "Modul".

---

## 5. Pengguna & Peran

| Peran | Pihak | Yang bisa dilakukan |
|---|---|---|
| **PIC DSSP** (Pelapor) | Customer | Buat tiket, import tiket massal, balas pertanyaan, lihat status, UAT, sign MoU ≤ batas mandays (default 5), batalkan/ubah CR sesuai aturan §11.5 |
| **Approver DSSP** | Customer | Semua hak PIC + sign MoU > 5 mandays, lihat saldo kredit |
| **L1 – Tim Operation** | Citius | Terima tiket, beri prioritas, klasifikasi awal, jawab pertanyaan/data master, tutup tiket L1 |
| **L2 – SPV (Project Supervisor)** | Citius | Analisis vs Baseline, putuskan Bug/CR, susun ruang lingkup MoU, pantau SLA, kelola board |
| **L3 – Senior Developer / Developer** | Citius | Kerjakan kartu Kanban, beri bobot mandays & jadwal MoU, perbaiki bug |
| **L4 – Management (PM & AM)** | Citius | Putuskan sengketa klasifikasi/bobot kredit, lihat semua dashboard |
| **Super Admin** | Citius | Kelola user, **role & hak akses**, master data, template WA, koneksi WAHA, **halaman Pengaturan** (SLA, kredit, MoU, bahasa, API), lihat **Audit Log** |

> Customer **tidak pernah melihat Kanban** dan istilah internal (L1–L4). Customer hanya melihat tiket, status, diskusi, MoU, UAT, riwayat rilis, dan laporan bulanan (Approver).
>
> Tabel di atas adalah **hak akses bawaan (default)**. Semua hak akses bisa diubah Super Admin per role per menu/fitur di **Master Data → Role & Hak Akses** (§5.1).

**Nomor WhatsApp setiap user** (customer, L1–L4, Super Admin) diisi sendiri oleh user di halaman **Akun** (dengan tombol *Kirim tes* untuk verifikasi) dan bisa juga diubah Super Admin di **Master Data → User**. Nomor ini dipakai untuk semua WA japri (tugas, eskalasi sesuai layer, MoU, UAT).

### 5.1 Role & Hak Akses (fleksibel, diatur Super Admin)

Hak akses **tidak dikunci per paket/peran**. Setiap role punya matriks izin per menu/fitur yang bisa diedit Super Admin tanpa ubah kode.

**Halaman:** Desktop **Master Data → tab Role & Hak Akses** (T-D10d); Mobile Super Admin **⋮ → Master Data → Role & Hak Akses** (SA-M17 daftar role → SA-M18 edit hak akses).

| Elemen | Ketentuan |
|---|---|
| Daftar role | Role bawaan: PIC DSSP, Approver DSSP, L1 – Operation, L2 – Project Supervisor, L3 – Developer, L4 – Management, Super Admin. Ditampilkan per pihak (Tim Citius / Customer) beserta jumlah user & jumlah izin aktif (mis. `31/48 izin`) |
| Role baru (custom) | Tombol **+ Role baru**: isi nama, deskripsi, pihak (Tim Citius / Customer), lalu atur izin — bisa mulai dari **Salin dari role…**. Contoh: *Auditor DSSP* (hanya lihat & export) |
| Aksi per role | Ubah nama/deskripsi, **Duplikat**, **Reset ke default** (khusus role bawaan), **Hapus** (khusus role custom dan hanya jika tidak ada user di role tersebut) |
| Izin per menu/fitur | **Lihat · Buat · Ubah · Hapus · Setujui · Export** (centang). Izin yang tidak relevan untuk suatu menu ditampilkan "—" dan tidak bisa dicentang |
| Arti khusus "Setujui" / "Buat" | MoU: *Setujui* = tanda tangan MoU · Release: *Setujui* = Publish Rilis · Klasifikasi & Analisis: *Setujui* = tetapkan klasifikasi final · Kredit: *Buat* = top-up manual |
| Cakupan data | Per menu: **Semua** / **Organisasi sendiri** / **Milik sendiri** (mis. Tugas Saya = milik sendiri; role customer selalu maks. *Organisasi sendiri*) |
| Super Admin | **Terkunci** (selalu semua izin) agar sistem tidak pernah kehilangan admin. Menu **Role & Hak Akses** hanya bisa diakses Super Admin |
| Efek ke tampilan | Menu tanpa izin **Lihat** otomatis **disembunyikan** dari sidebar, bottom nav, dan menu ⋮; tombol tanpa izin disembunyikan (bukan di-disable) |
| Penegakan | Izin dicek di **server** (API & export), bukan hanya di UI |
| Berlaku | Saat user membuka/refresh aplikasi berikutnya. Setiap perubahan izin tercatat di **Audit Log** (role, menu, izin lama → baru) |
| Batas aman | Aturan bisnis tetap berlaku di atas izin: mis. role customer tidak pernah bisa melihat Kanban, komentar internal, Analisis Developer, dan kepatuhan SLA, walaupun dicentang |

**Daftar menu/fitur di matriks** (dikelompokkan):

| Grup | Menu / fitur |
|---|---|
| Operasional | Dashboard · Tiket/Inbox · Import Tiket · Klasifikasi & Analisis · Board Kanban · Tugas Saya |
| Dokumen & Kredit | MoU · Kredit Mandays · Release · Laporan (SLA & respon / laporan bulanan) |
| Administrasi | Master Data – User · Master Data – Modul/Template WA · Role & Hak Akses · Pengaturan · Audit Log |

**Hak akses bawaan (ringkas)** — L = Lihat, B = Buat, U = Ubah, H = Hapus, S = Setujui, E = Export:

| Menu | PIC DSSP | Approver DSSP | L1 | L2 | L3 | L4 | Super Admin |
|---|---|---|---|---|---|---|---|
| Dashboard | L | L | L E | L E | L | L E | Semua |
| Tiket / Inbox | L B U¹ (org) | L B U¹ (org) | L B U E | L B U E | L | L E | Semua |
| Import Tiket | L B (org) | L B (org) | L B | L B | — | — | Semua |
| Klasifikasi & Analisis | — | — | L U (awal) | L U S | L U | L S | Semua |
| Board Kanban | — | — | L | L B U H | L B U (milik sendiri) | L | Semua |
| Tugas Saya | — | — | L U (milik sendiri) | L U (milik sendiri) | L U (milik sendiri) | — | Semua |
| MoU | L S² (org) | L S (org) | L | L B U E | L U³ | L S⁴ | Semua |
| Kredit Mandays | — | L E (org) | L | L E | — | L E | Semua |
| Release | L E (org) | L E (org) | L | L B U S E | L | L | Semua |
| Laporan | — | L E (bulanan, org) | L E (SLA) | L E (SLA) | — | L E (SLA) | Semua |
| Master Data – User | — | — | — | L | — | L | Semua |
| Master Data – Modul/Template WA, Role & Hak Akses, Pengaturan, Audit Log | — | — | — | — | — | — | Semua |

¹ Ubah tiket sendiri selama *Diterima*/*Butuh Info*; Batalkan/Tutup/Ubah CR sesuai §11.5. ² PIC hanya untuk total MoU ≤ batas mandays (default 5). ³ L3 mengisi mandays & jadwal per item. ⁴ L4 memutuskan sengketa.

---

## 6. Glosarium

| Istilah | Arti |
|---|---|
| **Tiket** | Permintaan dari customer (pertanyaan, data master, bug, atau CR) |
| **Task / Kartu** | Unit pekerjaan developer di Kanban, berasal dari tiket |
| **Bug** | Kesalahan pada Baseline v1.0 atau CR yang sudah dirilis. **Tidak memotong kredit** |
| **CR (Change Request)** | Perubahan sekecil apa pun (approver, urutan approval, nama departemen, aturan, laporan). **Wajib MoU & memotong kredit** |
| **MoU** | Dokumen kesepakatan **satu atau beberapa CR**: ruang lingkup, estimasi mandays, jadwal |
| **Release Version** | Dokumen rilis ke production (mis. Baseline v1.1) yang berisi **satu atau beberapa tiket** CR/Bug |
| **Kredit mandays** | Saldo hari kerja developer dalam paket M&E |
| **HK** | Hari kerja |
| **Baseline** | Versi aplikasi yang disepakati (v1.0, v1.1, …), naik setiap Release dipublish |
| **UAT** | User Acceptance Test oleh PIC DSSP |
| **Dibatalkan** | Tiket/CR dihentikan **sebelum dikerjakan** — tidak memotong kredit |
| **Dihentikan** | CR ditutup **saat/selesai dikerjakan** (Under Development dst.) — **kredit dipotong penuh sesuai MoU** |

---

## 7. Fitur 1 — Tiketing (Alur Waterfall)

### 7.1 Jenis Tiket

| Jenis | Ditangani oleh | Potong kredit? | Jalur |
|---|---|---|---|
| Pertanyaan | L1 | Tidak | Dijawab → tutup |
| Data Master | L1 (panduan), dikerjakan Admin HR DSSP | Tidak | Panduan → tutup |
| Bug / Gangguan | L2 → L3 | Tidak | Kanban → UAT → tutup |
| CR | L2 → L3 → MoU | **Ya** | MoU → Kanban → UAT → Rilis → tutup |

### 7.2 Alur Waterfall (sesuai SOP L1–L4)

```
[Customer] + Buat Tiket ──► Konfirmasi ──► Tiket Dibuat ──► WA Grup Support
                              │
                       L1: Terima, nomor, prioritas, respon awal (≤ 1 jam)
                              │
                       L1: Klasifikasi awal (≤ 1 HK)
                     ┌────────┴─────────┐
              Selesai di L1?          Tidak
              (Pertanyaan/DM)           │
                     │            L2: Analisis vs Baseline & CR dirilis
              PIC konfirmasi      ┌─────┴──────┐
              → TUTUP (tanpa      Bug          CR
                kredit)           │            │
                                  │      L2: Susun ruang lingkup MoU (1 MoU = 1..n CR)
                                  │      L3: Bobot mandays & jadwal (total ≤ 3 HK)
                                  │            │
                                  │      Customer: Setuju klasifikasi & bobot?
                                  │        ├─ Tidak → L4 Sengketa (putuskan final)
                                  │        └─ Ya → Sign MoU (≤ 5 HK)
                                  │              ├─ Tidak dijawab 5 HK → TUTUP
                                  │              └─ Ya → cek saldo kredit
                                  │                    ├─ Kurang → Top-up / antre periode berikut
                                  │                    └─ Cukup
                                  ▼                    ▼
                          ═══ KARTU MASUK KANBAN (Under Development) ═══
                                              │
                                   Customer UAT (≤ 5 HK)
                                     ├─ Gagal → kembali ke Kanban
                                     └─ OK → Menunggu Rilis
                                              │
                                   L2: Release Version (1 rilis = banyak tiket)
                                              (CR: potong kredit, Release Doc PDF)
                                              │
                                            TUTUP
```

Gangguan dari **sisi DSSP** (internet/listrik/perangkat): L1 informasikan ke IT DSSP, **SLA dihentikan sementara** sampai akses pulih.

### 7.3 Status Tiket — Internal vs Tampilan Customer

Customer melihat status **sederhana** (maks 7 langkah di stepper). Tim melihat status detail.

| # | Status internal (Tim) | Tampilan Customer | Warna | Siapa bertindak |
|---|---|---|---|---|
| 1 | `DRAFT` (halaman Buat Tiket belum dikonfirmasi) | — (tidak tampil) | — | Customer |
| 2 | `NEW` | **Diterima** | Abu | L1 |
| 3 | `TRIAGE` | **Sedang Ditinjau** | Biru | L1 |
| 4 | `NEED_INFO` | **Butuh Info Anda** ⚠️ | Kuning | Customer |
| 5 | `ANALYSIS` | **Sedang Ditinjau** | Biru | L2 |
| 6 | `MOU_DRAFTING` | **Menyiapkan Penawaran (MoU)** | Biru | L2 + L3 |
| 7 | `MOU_WAITING_SIGN` | **Menunggu Persetujuan Anda** ⚠️ | Kuning | PIC / Approver |
| 8 | `DISPUTE` | **Sedang Ditinjau Manajemen** | Ungu | L4 |
| 9 | `WAITING_CREDIT` | **Menunggu Kredit / Antre** | Abu | Admin |
| 10 | `IN_DEVELOPMENT` | **Under Development** 🛠 | Biru tua | L3 (Kanban) |
| 11 | `UAT` | **Siap Dicek (UAT)** ⚠️ | Kuning | Customer |
| 12 | `READY_RELEASE` | **Menunggu Rilis** | Hijau muda | L2 (Release) |
| 13 | `CLOSED` | **Selesai** ✅ | Hijau | — |
| 14 | `CANCELLED` | **Dibatalkan** | Abu | — (tanpa potong kredit) |
| 15 | `TERMINATED` | **Dihentikan** | Abu gelap | — (CR: kredit dipotong sesuai MoU, §11.5) |

> ⚠️ = status yang menunggu aksi customer → tampil di atas daftar dengan tombol aksi jelas ("Jawab", "Tanda Tangani MoU", "Mulai UAT").

### 7.4 Aturan Transisi Utama

| Dari → Ke | Pemicu | Syarat |
|---|---|---|
| DRAFT → NEW | Customer klik **Konfirmasi & Kirim** di Kartu Ringkasan | Field wajib (Modul, Jenis, Deskripsi, Hasil yang Diharapkan) lengkap |
| NEW → CANCELLED | Pelapor klik **Batalkan** | Hanya selama status masih `NEW` |
| NEW → TRIAGE | L1 buka & beri prioritas | Prioritas: Kritis / Tinggi / Normal |
| TRIAGE → CLOSED | L1 jawab (Pertanyaan/Data Master) + PIC konfirmasi | Jika PIC tidak konfirmasi 3 HK → tutup otomatis |
| TRIAGE/ANALYSIS → NEED_INFO | Tim minta info tambahan (di thread tiket atau japri L1) | Wajib isi pertanyaan; jawaban japri dicatat ke tiket |
| NEED_INFO → status sebelumnya | Customer balas | — |
| TRIAGE → ANALYSIS | L1 eskalasi ke L2 | — |
| ANALYSIS → IN_DEVELOPMENT | L2 tetapkan **Bug** | Kartu Kanban dibuat otomatis |
| ANALYSIS → MOU_DRAFTING | L2 tetapkan **CR** | — |
| MOU_DRAFTING → MOU_WAITING_SIGN | MoU lengkap (lingkup + mandays + jadwal) dikirim | ≤ 3 HK sejak ANALYSIS; **semua tiket dalam MoU berubah bersamaan** |
| MOU_WAITING_SIGN → MOU_DRAFTING / DISPUTE | Customer klik "Tidak setuju" + alasan | L2 revisi MoU (→ MOU_DRAFTING) atau eskalasi sengketa ke L4 (→ DISPUTE) |
| DISPUTE → MOU_WAITING_SIGN / CLOSED | L4 putuskan | Keputusan final tercatat |
| MOU_WAITING_SIGN → CLOSED | Tidak ada respon **N HK** (Pengaturan, default 5) | Otomatis; reminder H+3 & H+4 |
| MOU_WAITING_SIGN → WAITING_CREDIT | Signed tapi saldo kurang | — |
| MOU_WAITING_SIGN → IN_DEVELOPMENT | Signed & saldo cukup | **1 kartu Kanban per CR** dibuat otomatis; mandays tiap CR **dialokasikan** (`ALLOCATE`, belum mengurangi saldo Tersedia — §11.4) |
| IN_DEVELOPMENT → UAT | Kartu dipindah ke kolom **"Siap UAT"** | Wajib isi catatan rilis/cara tes |
| UAT → IN_DEVELOPMENT | Customer klik "Belum Sesuai" + catatan | Kartu kembali ke "To Do" |
| UAT → READY_RELEASE | Customer klik "Sesuai" | Tidak ada respon dalam **N HK** (Pengaturan, default 5) → **otomatis dianggap OK** |
| ANALYSIS / MOU_DRAFTING / MOU_WAITING_SIGN / DISPUTE / WAITING_CREDIT → CANCELLED | Customer atau L2 klik **Batalkan CR** | Hanya selama tahap MoU; kredit tidak dipotong (§11.5) |
| IN_DEVELOPMENT / UAT / READY_RELEASE → TERMINATED | Customer atau L2 klik **Tutup CR** atau **Ubah Permintaan** | CR **tidak bisa dibatalkan**; kredit dipotong penuh sesuai MoU; Ubah Permintaan membuat CR baru (§11.5) |
| READY_RELEASE → CLOSED | L2 **Publish Release** yang memuat tiket ini (1 Release = banyak tiket) | CR: kredit dipotong final; No. Release tercatat di tiket |

### 7.5 SLA & Reminder

Semua angka di bawah adalah **nilai default** dan dapat diubah Super Admin di **halaman Pengaturan** (§11.7).

| SLA | Target (default) | Mulai hitung | Reminder / eskalasi |
|---|---|---|---|
| Respon awal | 1 jam kerja | Tiket NEW | 45 mnt → WA japri L1; lewat → WA L2 |
| Klasifikasi | 1 HK | Tiket NEW | Lewat → WA L2 |
| Bug Kritis | **Diisi di Pengaturan** (sesuai kontrak M&E) | IN_DEVELOPMENT | Lewat → eskalasi L3 + SPV update PIC |
| Bug Tinggi / Normal | **Diisi di Pengaturan** (sesuai kontrak M&E) | IN_DEVELOPMENT | Lewat → SPV wajib update PIC |
| Penyusunan MoU | 3 HK | MOU_DRAFTING | H-1 → WA L2 & L3 |
| Sign MoU | 5 HK | MOU_WAITING_SIGN | H+3, H+4 → WA japri PIC/Approver; H+5 → tutup |
| UAT | 5 HK | UAT | H+3 → WA japri PIC; lewat → **otomatis dianggap OK** |

SLA **berhenti** saat status `NEED_INFO`, `MOU_WAITING_SIGN`, `UAT`, `WAITING_CREDIT`, atau ditandai "Gangguan sisi DSSP".

**Visibilitas SLA:** waktu **respon awal**, **Status Respon**, timer/badge SLA, dan **kepatuhan SLA** adalah informasi **internal Tim Citius**. Ditampilkan di Inbox Tiket, detail tiket (panel tim), Board, Dashboard Tim, dan **Laporan Tim (SLA & Respon)** — tidak ditampilkan di halaman customer (desktop maupun mobile), laporan bulanan customer, maupun export customer.

**Laporan Tim (SLA & Respon)** (desktop T-D12, mobile T-M13): filter periode · modul · layer (L1–L4); KPI tiket masuk, selesai, % respon awal tepat waktu, rata-rata respon awal, kredit terpakai; tabel kepatuhan per SLA (respon awal, klasifikasi, penyusunan MoU, perbaikan Bug Kritis/Tinggi/Normal); respon awal per anggota L1/L2; tren tiket per bulan; export Excel.

### 7.6 Halaman Detail Tiket

**Tampilan Customer (mobile):**
1. Header: No. tiket (`C-2612/0001`), judul, badge status.
2. **Stepper status** horizontal: Diterima → Ditinjau → (MoU) → Under Development → Cek (UAT) → Menunggu Rilis → Selesai.
3. Kartu "Yang perlu Anda lakukan" (jika ada) dengan 1 tombol besar.
   Tombol sekunder sesuai aturan: **Batalkan** (tiket *Diterima*, atau CR di tahap MoU), **Tutup CR** & **Ubah Permintaan** (CR yang sudah Under Development).
4. Ringkasan tiket (modul, jenis, deskripsi, lampiran).
5. Thread diskusi (gaya chat) + kotak balas + lampiran.

**Tampilan Tim (desktop):** sama + panel kanan: prioritas, level penanggung jawab, klasifikasi, **respon awal & SLA timer** (khusus tim), link ke kartu Kanban, riwayat audit, tombol aksi sesuai peran (mis. *Tanya via WA*, *Eskalasi ke L2*, *Butuh Info*, *Jawab & Tutup*).

> Customer tidak melihat Status Respon, waktu respon awal, maupun timer SLA (§7.5).

### 7.7 Tabel Tiket — Kolom Minimum

Tabel tiket (Inbox Tiket tim & Daftar Tiket customer) **wajib** memiliki kolom berikut. Baris "Diisi oleh" menentukan siapa yang berhak mengisi/mengubah kolom tersebut. Kolom lain hanya dibaca.

| # | Kolom | Diisi oleh | Isi / aturan |
|---|---|---|---|
| 1 | **No. Tiket** | Sistem | Otomatis, **format Citius `C-YYMM/NNNN`** (mis. `C-2612/0014`): `C` = prefix Citius, `YYMM` = tahun-bulan lapor, `NNNN` = nomor urut berjalan yang **dimulai ulang dari `0001` saat go-live** (tidak melanjutkan nomor sistem lama) dan tidak reset per bulan. Unik, tidak bisa diubah. Di URL, `/` diganti `-` (mis. `/t/C-2612-0014`) |
| 2 | **Tgl Lapor** | Sistem | Tanggal tiket dikirim (`DD-MM-YYYY`) |
| 3 | **Jam Lapor** | Sistem | Jam tiket dikirim (`HH:mm` WIB) — dasar hitung SLA |
| 4 | **Modul** | PIC DSSP | Pilihan dari master modul Intraweb (SLP, Leave Permit, Overtime, dll.); terdeteksi/dipilih di halaman Buat Tiket |
| 5 | **Judul Tiket** | PIC DSSP | Maks 100 karakter; dibuat otomatis dari kalimat pertama, bisa diubah di Kartu Ringkasan |
| 6 | **Deskripsi Masalah** | PIC DSSP | Apa yang terjadi / apa yang diminta |
| 7 | **Hasil yang Diharapkan** | PIC DSSP | Kondisi akhir yang diinginkan (untuk CR = kondisi yang diinginkan) |
| 8 | **Acuan Baseline / CR** | L2 – SPV | Rujukan dokumen: mis. `Baseline v1.0 – SLP §3.2` atau `CR MOU-2611-0003` |
| 9 | **Lampiran** | PIC DSSP | Ikon 📎 + jumlah file; klik → pratinjau. Tim juga bisa menambah lampiran di diskusi |
| 10 | **Status Respon** | L1 – Tim Operation | `Belum Direspon` / `Direspon – Tepat Waktu` / `Direspon – Terlambat` (otomatis dibandingkan SLA 1 jam saat L1 klik "Respon Awal"). **Khusus Tim — tidak tampil ke customer** |
| 11 | **Status Tiket** | L1 – Tim Operation (+ otomatis oleh sistem) | Lihat §7.3. Tim melihat status internal, customer melihat label sederhana |
| 12 | **Catatan Tindak Lanjut** | L1 – Tim Operation | Catatan terakhir yang ditampilkan ke customer; setiap perubahan juga diposting ke thread diskusi |
| 13 | **Update Terakhir** | Sistem | Waktu & nama pengubah terakhir (`05-12-2026 17:28 · Reza`) |
| 14 | **Klasifikasi** | L1 (awal) → L2 – SPV (final) | `Pertanyaan` / `Data Master` / `Bug` / `CR`. Nilai dari L1 berlabel "awal"; setelah L2 menetapkan berlabel "final" |
| 15 | **Analisis Developer** | L3 – Sr. Developer | Penyebab, dampak, rencana perbaikan/estimasi. **Internal — tidak pernah tampil ke customer** (tidak ada di tabel, detail tiket, export, maupun notifikasi WA customer). Info yang perlu diketahui customer disampaikan L1 lewat Catatan Tindak Lanjut |

**Kolom tambahan (opsional, tersembunyi default, bisa ditampilkan lewat tombol "Kolom"):** Prioritas, Urgensi, Penanggung Jawab (level & nama), Assignee Developer, Durasi (umur tiket, mis. "3 hari 2 jam"), SLA (sisa/lewat), No. MoU, No. Release / Versi, Mandays, Pelapor, **No. Tiket Lama** (hasil import).

**Tampilan per peran:**
| Peran | Kolom yang tampil |
|---|---|
| Customer (PIC/Approver) | No. 1–9 dan 11–14 (**tanpa Status Respon & Analisis Developer**), status versi sederhana. Kolom opsional SLA tidak tersedia untuk customer |
| Tim Citius (L1–L4) | Semua kolom (tetap dibatasi izin Role & Hak Akses, §5.1) |

### 7.8 Import Tiket Massal

Untuk memindahkan tiket lama (mis. dari Excel/sistem tiket sebelumnya) atau mendaftarkan banyak permintaan sekaligus.

| Item | Ketentuan |
|---|---|
| Siapa | **Tim Citius** (L1, L2, Super Admin) dan **Customer** (PIC & Approver DSSP) |
| Lokasi | Selalu di **menu Tiket**: tombol **⬆ Import** di toolbar Inbox Tiket (tim) dan Daftar Tiket (customer desktop, di samping *Unduh Template*); di mobile customer tombol **Import** di header halaman Tiket (C-M06 → C-M18) |
| Format | **Excel `.xlsx` saja** dari **template resmi** (tombol "Unduh Template"); maks **1.000 baris** & 5 MB per file |
| Nomor tiket | **Semua tiket hasil import mendapat nomor baru dari sistem** (format `C-YYMM/NNNN`), diurutkan dari Tgl Lapor terlama. `YYMM` mengikuti Tgl Lapor. Nomor dari sistem lama disimpan di kolom **No. Tiket Lama** (bisa di-search, termasuk search multi `;`) |
| Notifikasi WA | Default **tidak dikirim per tiket**. Opsi: kirim 1 pesan ringkasan ke grup ("45 tiket berhasil diimport") |
| Kanban | Opsi (default aktif): tiket Bug/CR berstatus *Under Development* otomatis dibuatkan kartu di kolom To Do |
| SLA | Tiket `CLOSED`/`CANCELLED` tidak dihitung SLA. Tiket aktif mulai dihitung SLA **sejak waktu import** (bukan dari Tgl Lapor lama) |
| Import oleh customer | Template versi customer hanya berisi kolom milik customer (Pelapor, Modul, Jenis, Judul, Deskripsi, Hasil yang Diharapkan, Urgensi). Semua tiket masuk sebagai **Diterima** dan mengikuti alur normal; Pelapor harus user dari organisasi customer sendiri; otomatis 1 pesan ringkasan ke grup WA |

**Kolom template:**

| Kolom | Wajib | Validasi |
|---|---|---|
| No. Tiket Lama | Tidak | Tidak boleh duplikat (di file maupun di database) |
| Tgl Lapor / Jam Lapor | Tidak | Format `DD-MM-YYYY` / `HH:mm`; tidak boleh di masa depan. Kosong → waktu import |
| Pelapor | Ya | Dicocokkan ke user (email / no. WA). Tidak cocok → disimpan sebagai teks "Pelapor (eksternal)" + peringatan |
| Modul | Ya | Harus ada di master modul (tidak peka huruf besar/kecil) |
| Judul Tiket | Ya | Maks 100 karakter |
| Deskripsi Masalah | Ya | — |
| Hasil yang Diharapkan | Ya (kecuali Pertanyaan) | — |
| Klasifikasi | Tidak | `Pertanyaan` / `Data Master` / `Bug` / `CR` |
| Status Tiket | Tidak (default *Diterima*) | Hanya: Diterima, Sedang Ditinjau, Under Development, Siap Dicek (UAT), Selesai, Dibatalkan. Status MoU **tidak bisa** diimport — MoU wajib dibuat di sistem |
| Prioritas | Tidak | Kritis / Tinggi / Normal |
| Acuan Baseline / CR, Catatan Tindak Lanjut, Analisis Developer | Tidak | Teks bebas |

**Alur import (4 langkah, satu layar wizard):**
1. **Unduh template** → isi di Excel.
2. **Upload file** (drag & drop).
3. **Pratinjau & validasi**: tabel pratinjau dengan baris hijau (valid), kuning (peringatan), merah (error + pesan per sel). Ringkasan: `120 baris · 115 valid · 5 error`. Setiap baris punya aksi **✎ Edit** (perbaiki isi sel langsung di pratinjau, validasi ulang otomatis) dan **🗑 Hapus** (keluarkan baris dari import) — tidak perlu upload ulang untuk kesalahan kecil. Tombol **Ganti file** untuk mengunggah file lain.
4. **Import** → hanya baris valid yang masuk; tampil hasil `115 berhasil · 5 gagal` + tombol **Unduh baris gagal** (file Excel dengan kolom "Alasan Gagal") untuk diperbaiki & diupload ulang.

**Audit & pembatalan:** setiap import tercatat sebagai 1 **batch** (siapa, kapan, file asli, jumlah berhasil/gagal). Batch bisa **dibatalkan dalam 24 jam** selama tiketnya belum diproses lanjut (soft delete; nomor tiket yang sudah terpakai tidak dipakai ulang).

---

## 8. Fitur 1a — Halaman Buat Tiket (Form Gaya Percakapan)

### 8.1 Konsep

- **Hanya ada 1 form tiket**: halaman **Buat Tiket**, dibuka dari tombol **+** (tombol mengambang di mobile, tombol **+ Buat Tiket** di desktop). Tidak ada chatbox mengambang dan tidak ada form cadangan terpisah.
- Tampilannya seperti chat: pertanyaan muncul **satu per satu**, customer menjawab dengan mengetik atau menekan **chips** pilihan.
- **Sebelum tiket dibuat selalu tampil Kartu Ringkasan** yang semua isinya bisa diedit, dengan tombol utama **Konfirmasi & Kirim**.
- Info yang tidak wajib **tidak ditanyakan** di form. Jika dibutuhkan, **L1 menanyakan langsung via WA japri** ke pelapor (lihat §8.5).

### 8.2 Apakah Bisa Tanpa AI? — Ya. Alternatif & Rekomendasi

| Opsi | Cara kerja | Kelebihan | Kekurangan |
|---|---|---|---|
| **A. Form percakapan berbasis aturan** | Pertanyaan tetap & berurutan (Modul → Jenis → Cerita masalah → Hasil yang diharapkan → Lampiran) dengan chips | Tanpa biaya, hasil pasti/konsisten, cepat, data tidak keluar ke pihak ketiga | Customer selalu menjawab 4 langkah |
| **B. Opsi A + deteksi kata kunci** | Customer mengetik bebas dulu (*"rubah flow approval SLP"*). Sistem mencocokkan **kata kunci** dari master modul (mis. SLP: `slp, saldo leave, cuti tahunan`) dan kata jenis (`error, gagal, tidak bisa` → Ada masalah; `ubah, rubah, tambah, ganti` → Minta perubahan). Yang terdeteksi langsung terisi, sisanya ditanyakan | Terasa "pintar" seperti AI, **tanpa biaya**, mudah diatur Super Admin | Tidak bisa memahami kalimat rumit; "Hasil yang diharapkan" tetap ditanyakan |
| C. AI intake (LLM) | AI membaca teks bebas & mengisi semua field | Paling fleksibel | Ada biaya per permintaan, data dikirim ke penyedia AI, perlu cadangan saat AI gangguan |

> **Rekomendasi: Opsi B** di Fase 1 (tanpa AI). Opsi C bisa ditambahkan nanti sebagai **saklar di halaman Pengaturan** — memakai halaman & Kartu Ringkasan yang sama, AI hanya membantu mengisi otomatis.

### 8.3 Field Tiket

| Field | Wajib | Cara diisi |
|---|---|---|
| Modul | Ya | Terdeteksi dari kata kunci; jika tidak → chips daftar modul + kotak cari |
| Jenis permintaan | Ya | Chips bahasa awam: **Ada error / tidak jalan** (→ Bug) · **Minta perubahan / tambahan** (→ CR) · **Tanya / minta panduan** (→ Pertanyaan). Final tetap ditetapkan L1/L2. *Data Master* ditetapkan oleh L1 |
| Deskripsi Masalah | Ya | Teks pertama yang diketik customer |
| Hasil yang Diharapkan | Ya (kecuali *Tanya*) | Ditanya: *"Hasil akhirnya ingin seperti apa?"* |
| Judul | Otomatis | `[Modul] – kalimat pertama deskripsi` (maks 100 karakter), bisa diedit di Kartu Ringkasan |
| Urgensi | Otomatis (default Normal) | Bisa diubah di Kartu Ringkasan: Mendesak / Normal / Tidak mendesak |
| Lampiran | Tidak | Tombol 📎 (kamera/galeri/file) kapan saja, atau langkah opsional "Ada screenshot? [Lampirkan] [Lewati]" |
| Pelapor, organisasi, no. WA, Tgl & Jam Lapor | Otomatis | Dari sesi login & sistem |

### 8.4 Contoh Alur

```
Sistem   : Halo Pak Budi 👋 Apa yang bisa kami bantu?
Customer : rubah flow approval SLP
Sistem   : (terdeteksi) Modul: SLP ✓  ·  Jenis: Minta perubahan ✓   [ubah]
           Hasil akhirnya ingin seperti apa?
Customer : atasan langsung → dept head → HR
Sistem   : Ada screenshot/dokumen pendukung?   [📎 Lampirkan]  [Lewati]
Customer : (Lewati)
Sistem   : ┌──────────────────────────────────────────────┐
           │ Ringkasan Tiket                     ✎ Edit   │
           │ Judul    : SLP – Rubah flow approval SLP     │
           │ Modul    : SLP                          ▾    │
           │ Jenis    : Minta perubahan              ▾    │
           │ Masalah  : rubah flow approval SLP           │
           │ Harapan  : atasan langsung → dept head → HR  │
           │ Urgensi  : Normal                       ▾    │
           │ Lampiran : —                         [+ 📎]  │
           │                                              │
           │        [ Konfirmasi & Kirim ✓ ]              │
           └──────────────────────────────────────────────┘
Customer : (klik Konfirmasi & Kirim)
Sistem   : ✅ Tiket C-2612/0014 berhasil dibuat.
           Tim kami merespon maks. 1 jam kerja.
           [Lihat Tiket]   [+ Buat Tiket Lain]
```

Jika kata kunci tidak menemukan modul/jenis, sistem langsung menampilkan chips pilihan — customer cukup menekan satu tombol.

### 8.5 Aturan Perilaku

1. Hanya menanyakan field **wajib**; satu pertanyaan per langkah, kalimat pendek, bahasa awam.
2. **Kartu Ringkasan wajib tampil** sebelum tiket dibuat. Semua field bisa diedit langsung di kartu (inline edit / dropdown).
3. Tiket baru dibuat setelah customer menekan **Konfirmasi & Kirim** → status `NEW` → notifikasi WA grup terkirim.
4. Setelah dibuat, pelapor masih bisa **Ubah** atau **Batalkan** tiket selama status masih *Diterima* (aturan khusus CR lihat §11.5).
5. Jawaban tersimpan otomatis sebagai draft (`DRAFT`, kedaluwarsa 7 hari); jika halaman ditutup, lanjut dari langkah terakhir.
6. Tombol **Kembali** di setiap langkah untuk mengubah jawaban sebelumnya.
7. Kata kunci per modul & per jenis dikelola Super Admin di master Modul / halaman Pengaturan.

**Info tambahan oleh L1 via WA japri:**
- Di detail tiket (tampilan tim) ada tombol **"Tanya via WA"** → membuka WhatsApp L1 ke nomor pelapor (`wa.me/62xxx`) dengan teks awal otomatis:
  `Halo Pak/Bu {nama}, terkait tiket {no_tiket} – {judul}, kami perlu info tambahan: …`
- Selama menunggu jawaban, L1 boleh menandai status **Butuh Info Anda** (`NEED_INFO`, SLA berhenti).
- Jawaban dari japri **wajib dicatat L1 ke tiket** (Catatan Tindak Lanjut / lampiran screenshot chat).

### 8.6 Implementasi (ringkas)

- Halaman Next.js biasa (client component) dengan state langkah; validasi field memakai **Zod**.
- Deteksi kata kunci di server: normalisasi teks (huruf kecil, hapus tanda baca, sinonim `rubah→ubah`) lalu cocokkan ke `modules.keywords` & kata kunci jenis di Pengaturan.
- Draft disimpan di tabel `ticket_drafts`.
- **AI (opsional, fase berikutnya)**: jika saklar AI aktif di Pengaturan, teks pertama dikirim ke Claude API (structured output) untuk mengisi field — hasil tetap masuk ke Kartu Ringkasan yang sama untuk dikonfirmasi customer.

---

## 9. Fitur 2 — Task Board Developer (Kanban)

### 9.1 Konsep

Papan & kartu seperti Trello, **khusus tim Citius**. Kartu dibuat **otomatis** saat tiket "oke dan jelas":
- **Bug** → saat L2 menetapkan klasifikasi Bug.
- **CR** → saat MoU ditandatangani dan kredit cukup.

Tim juga bisa membuat kartu **internal** (tanpa tiket), mis. "Upgrade library", "Backup bulanan".

### 9.2 Kolom Default

| Kolom | Arti | Efek ke tiket (customer) |
|---|---|---|
| **To Do** | Siap dikerjakan | Under Development |
| **In Progress** | Sedang dikerjakan | Under Development |
| **Review / Testing** | Code review & tes internal | Under Development |
| **Siap UAT** | Sudah di server UAT | **Siap Dicek (UAT)** + WA japri ke PIC |
| **Done** | UAT OK | **Menunggu Rilis** → *Selesai* saat Release dipublish |

Kolom bisa ditambah/diubah nama oleh L2, tetapi **kolom "Siap UAT" dan "Done" terkunci** (dipakai sinkronisasi).

CR yang **Dihentikan** (§11.5): kartunya otomatis dipindah ke Done dengan label merah **Dihentikan** dan tidak bisa dipindah lagi.

### 9.3 Isi Kartu

| Elemen | Keterangan |
|---|---|
| Judul & deskripsi | Default dari tiket (bisa diedit, tidak mengubah tiket) |
| Link tiket | `C-2612/0014` (klik → detail tiket) |
| Label | Bug / CR / Internal + modul |
| Prioritas | Kritis / Tinggi / Normal (warna tepi kartu) |
| Assignee | 1+ anggota tim (avatar) |
| Due date | Default dari jadwal MoU / target SLA |
| Checklist | Sub-tugas dengan progres (3/5) |
| Estimasi mandays | Dari MoU (CR) |
| Komentar internal | Tidak terlihat customer |
| Lampiran | File/screenshot |
| Badge SLA | Hijau / kuning (≤ 20% sisa) / merah (lewat) |

### 9.4 Interaksi

- Drag & drop antar kolom (desktop); di mobile: geser horizontal antar kolom + tombol "Pindah ke…".
- Filter: Saya / Assignee / Label / Prioritas / Modul; pencarian judul & no. tiket.
- Tampilan alternatif: **List** (tabel) untuk desktop.
- Memindahkan kartu ke **Siap UAT** wajib isi "Catatan UAT" (apa yang berubah & cara mengecek) → otomatis diposting ke thread tiket customer.
- Board ter-refresh otomatis (polling 15 detik atau SSE) agar perubahan rekan terlihat.

### 9.5 Notifikasi Tugas per Layer

Setiap layer menerima **WA japri** untuk tugas yang menjadi tanggung jawabnya (lihat §10.2), misalnya: L1 untuk tiket baru, L2 untuk eskalasi & MoU, L3 untuk kartu yang di-assign, L4 untuk sengketa. Nomor tujuan diambil dari nomor WA di halaman **Akun** user; setiap user bisa mematikan/menyalakan jenis notifikasi pribadinya (kartu baru, komentar pada kartu, pengingat tenggat H-1, eskalasi SLA, ringkasan harian 08.00).

### 9.6 Tugas Saya vs Board

| | **Tugas Saya** | **Board (Kanban)** |
|---|---|---|
| Sifat | Daftar **pribadi** — semua yang harus dikerjakan user yang login | Papan **bersama** seluruh tim |
| Isi | Lintas sumber: kartu yang di-assign ke saya, tiket yang menunggu tindakan layer saya (respon awal, klasifikasi, analisis, mandays MoU), tenggat terdekat | Semua kartu pengerjaan Bug/CR/Internal per kolom (To Do → Done) |
| Urutan | Berdasarkan tenggat / sisa SLA | Berdasarkan kolom & posisi kartu |
| Pemakai utama | Setiap anggota tim (L1–L3) setiap hari | L2 untuk mengatur beban kerja, L3 untuk memindahkan kartu |
| Tab mobile | **Tugas** | **Board** |

---

## 10. Notifikasi WhatsApp (WAHA)

### 10.1 Prinsip

- WA **hanya notifikasi satu arah**. Setiap pesan wajib berisi **link** ke halaman terkait.
- Pesan masuk ke **antrian (outbox)** → dikirim worker → status `queued / sent / failed` + retry 3x (backoff).
- Jika WA gagal, notifikasi in-app tetap ada.
- Template pesan dapat diedit Super Admin **per bahasa (Indonesia / Inggris)**; pesan dikirim sesuai bahasa penerima (variabel: `{no_tiket}`, `{judul}`, `{link}`, dll.).
- Batasi laju kirim (mis. 1 pesan / 3 detik) & jam kirim reminder hanya jam kerja untuk mengurangi risiko nomor diblokir.

### 10.2 Matriks Event Notifikasi

| # | Event | Penerima | Kanal |
|---|---|---|---|
| 1 | **Tiket dibuat** | Grup WA Support (DSSP + Citius) | Grup |
| 2 | Tiket diklasifikasi (Bug/CR/Pertanyaan) | Pelapor | Japri |
| 3 | Tim butuh info (NEED_INFO) | Pelapor | Japri |
| 4 | Ada balasan baru di tiket | Pelapor / penanggung jawab tim | Japri (digabung maks 1 per 15 menit) |
| 5 | Tiket baru masuk antrian L1 | Tim L1 | Japri |
| 6 | Eskalasi ke L2 | SPV (L2) | Japri |
| 7 | Permintaan bobot mandays MoU | Senior Developer (L3) | Japri |
| 8 | **MoU siap ditandatangani** | PIC (≤ 5 md) / Approver (> 5 md) | **Japri** |
| 9 | Reminder sign MoU (H+3, H+4) | PIC / Approver | Japri |
| 10 | MoU ditandatangani / ditolak | L2 + Grup | Japri + Grup |
| 11 | Sengketa | L4 (PM & AM) | Japri |
| 12 | **Kartu di-assign ke developer** | Developer (L3) | Japri |
| 13 | Due date kartu H-1 / lewat | Assignee + L2 | Japri |
| 14 | Tiket **Under Development** | Pelapor | Japri |
| 15 | **Siap UAT** | Pelapor | Japri |
| 16 | Reminder UAT (H+3) | Pelapor | Japri |
| 17 | Tiket selesai di luar Release (Pertanyaan/Data Master) | Pelapor | Japri |
| 18 | SLA hampir/lewat | Level berikutnya (L2/L4) | Japri |
| 19 | Ringkasan harian tugas (08.00 WIB) | Setiap anggota tim Citius | Japri |
| 20 | **Release dipublish** (berisi beberapa tiket) | Grup + pelapor tiap tiket | Grup + Japri |
| 21 | Import tiket selesai | Pengimport (in-app); 1 pesan ringkasan ke grup (opsional untuk tim, otomatis untuk import customer) | In-app / Grup |
| 22 | CR dibatalkan / dihentikan / diganti CR baru | Grup + L2 + assignee kartu | Grup + Japri |

### 10.3 Contoh Template Pesan

**Tiket dibuat (Grup):**
```
🎫 *Tiket Baru* C-2612/0014
Modul : SLP
Judul : Ubah flow approval SLP
Dari  : Budi (HRGA DSSP)
Urgensi: Normal

Lihat: https://pms.citius.id/t/C-2612-0014
```

**Sign MoU (Japri ke Customer):**
```
Halo Pak Andi,
MoU *MOU-2612-0007* siap ditinjau (3 CR · total 6 mandays):
• C-2612/0018 – Tambah kolom NIK di laporan Overtime (1 md)
• C-2612/0022 – Ubah aturan saldo Leave Permit (3 md)
• C-2612/0026 – Tampilkan sisa saldo SLP di form pengajuan (2 md)
Target selesai: 23 Des 2026

Mohon tinjau & tanda tangani maks. *12 Des 2026*:
https://pms.citius.id/mou/MOU-2612-0007
```

**Tugas developer (Japri):**
```
🛠 Tugas baru untuk Anda
C-2612/0014 · Ubah flow approval SLP (CR · 2 md)
Due: 16 Des 2026

Buka board: https://pms.citius.id/board?card=482
```

### 10.4 Konfigurasi WAHA

| Item | Keterangan |
|---|---|
| Deployment | WAHA self-hosted (Docker) di server yang sama/terpisah |
| Endpoint | `POST /api/sendText` (`chatId`: `62xxx@c.us` untuk japri, `xxx@g.us` untuk grup) |
| Keamanan | API key WAHA disimpan di env server; WAHA tidak diekspos publik |
| Monitoring | Halaman admin: status sesi WAHA (connected/QR perlu scan), log 100 pesan terakhir |
| Risiko | WAHA adalah API **tidak resmi** → risiko nomor diblokir. Mitigasi: nomor khusus, rate limit, isi pesan wajar. Desain outbox dibuat agar mudah diganti ke WhatsApp Business API resmi |

### 10.5 Perilaku Link di Pesan WA (HP vs Laptop)

Semua pesan WA memakai **satu jenis link** yang sama, mis. `https://pms.citius.id/t/C-2612-0014`. Perilakunya menyesuaikan perangkat:

| Dibuka dari | Kondisi | Hasil |
|---|---|---|
| **HP Android** | APK PMS **sudah terpasang** | Langsung terbuka **di aplikasi** pada halaman yang dituju, tanpa login ulang |
| **HP Android** | APK **belum terpasang** | Tampil layar singkat: *"Lebih nyaman pakai aplikasi PMS"* → **[Install Aplikasi]** (unduh APK + panduan 3 langkah) atau **[Lanjut di Browser]** → halaman tujuan terbuka di browser. Pilihan "Lanjut di Browser" diingat 30 hari agar tidak ditawari terus |
| **HP iPhone** | — | Langsung terbuka di browser (tidak ada aplikasi iOS) |
| **Laptop / Desktop** | — | Langsung terbuka di browser |

**Cara kerja teknis:**
- **Android App Links**: file `https://pms.citius.id/.well-known/assetlinks.json` berisi sidik jari (SHA-256) sertifikat penandatangan APK + `intent-filter` `autoVerify="true"` di `AndroidManifest.xml`. Jika APK terpasang, Android membuka link langsung di aplikasi (berlaku juga untuk APK yang diinstal di luar Play Store).
- Di aplikasi, plugin `@capacitor/app` (event `appUrlOpen`) mengarahkan WebView ke path link tersebut.
- Layar tawaran install hanya muncul jika: perangkat Android **dan** halaman tidak dibuka dari dalam aplikasi (aplikasi menambahkan penanda `CitiusPMS-App` pada user-agent). Di laptop/iPhone layar ini tidak pernah muncul.
- Di layar tawaran juga ada tombol kecil **"Sudah install? Buka di aplikasi"** (memakai `intent://`) untuk kasus link dibuka dari browser bawaan aplikasi lain.
- APK diunduh dari `https://pms.citius.id/download/pms.apk` (server Citius). Karena memakai strategi Capacitor Opsi A (§13.2), isi aplikasi selalu terbaru tanpa perlu update APK.

---

## 11. MoU, Release Version, Kredit, Login, Pengaturan & Audit Log

### 11.1 MoU untuk Satu atau Beberapa CR

- **1 MoU dapat berisi beberapa tiket CR** (min. 1). Semua tiket harus berklasifikasi CR, berstatus `MOU_DRAFTING`, dan dari organisasi yang sama.
- **1 tiket CR hanya boleh ada di 1 MoU aktif.**
- Cara membuat: di Inbox Tiket centang beberapa tiket CR → **"Buat MoU dari tiket terpilih"**, atau dari menu **MoU → Daftar MoU** (tabel standar §12.6, filter status: Draft / Menunggu TTD / Disetujui / Revisi-Sengketa / Kedaluwarsa) → **Buat MoU**, atau tambahkan tiket ke MoU draft yang sudah ada. Selama MoU masih draft, L2 bebas menambah/mengeluarkan tiket.
- Customer melihat **Daftar MoU** (desktop C-D08, mobile tab **MoU** C-M14) dengan MoU yang menunggu persetujuannya di paling atas.

**Isi MoU (template):**

| Bagian | Isi | Diisi oleh |
|---|---|---|
| Header | No. MoU (`MOU-YYMM-NNNN`), tanggal, revisi ke-, penandatangan | Sistem |
| Tabel item (1 baris per CR) | No. Tiket, Judul, Modul, **ruang lingkup**, di luar lingkup | L2 |
| | **Mandays** & **jadwal** (mulai–selesai) per item | L3 |
| Total | **Total mandays = jumlah mandays semua item**; jadwal keseluruhan | Sistem |
| Kredit | Saldo sebelum, total MoU, saldo sesudah | Sistem |
| Syarat | UAT 5 HK, ketentuan bug fix, dll. | Template |

**Aturan penandatangan memakai total MoU:** total ≤ batas (default **5 mandays**, diatur di Pengaturan) → PIC tiket DSSP; total > batas → Approver DSSP.

**SLA penyusunan MoU (3 HK)** tetap dihitung per tiket sejak tiket masuk `MOU_DRAFTING`. Saat menggabungkan tiket, sistem menampilkan peringatan jika ada tiket yang SLA-nya akan lewat.

### 11.2 Alur Sign MoU — Cukup Klik Tombol

1. Customer buka link dari WA → langsung masuk (sesi masih aktif) → halaman MoU: ringkasan (jumlah CR, total mandays, jadwal) + daftar item; dokumen lengkap bisa dibuka.
2. Dua tombol, keputusan berlaku untuk **seluruh MoU**: **Setujui & Tanda Tangani** (tombol utama) / **Tidak Setuju** (wajib alasan, bisa menyebut item yang tidak disetujui).
3. **Setujui = tanda tangan digital.** Cukup klik tombol, lalu satu pop-up konfirmasi *"Setujui MOU-2612-0007 (6 mandays)?" [Ya, Setujui]* untuk mencegah salah sentuh. **Tanpa OTP, tanpa mengetik nama, tanpa tanda tangan gambar.**
4. Sistem mencatat jejak audit: user yang login, nama & jabatan, waktu, IP, perangkat, dan hash dokumen MoU.
5. Tidak Setuju → MoU kembali ke L2: **revisi** (ubah item / keluarkan item ke MoU lain, lalu kirim ulang sebagai revisi berikutnya) atau **eskalasi sengketa ke L4**.
6. PDF final MoU ber-stempel *"Disetujui secara elektronik oleh … pada …"* bisa diunduh.

**Efek ke tiket:** status semua tiket di dalam MoU berubah **bersamaan** (Menunggu Persetujuan → Under Development / Menunggu Kredit / Ditutup jika 5 HK tidak dijawab). Setelah ditandatangani, **setiap CR mendapat kartu Kanban sendiri** dan berjalan sendiri-sendiri sampai UAT (satu CR gagal UAT tidak menahan CR lain).

### 11.3 Release Version untuk Beberapa Tiket

**Dokumen Version Release** (mis. `Baseline v1.1`) adalah catatan rilis ke production. **1 Release dapat berisi beberapa tiket** — CR (dari MoU yang sama maupun berbeda) dan juga Bug fix.

| Item | Ketentuan |
|---|---|
| Isi Release | Versi (mis. `v1.1`, unik), tanggal rilis, ringkasan, daftar item: No. Tiket, Judul, Modul, Jenis, No. MoU, Mandays, catatan perubahan (default dari Catatan UAT) |
| Syarat tiket | Hanya tiket yang **UAT-nya sudah OK** (status `READY_RELEASE` / *Menunggu Rilis*) |
| Aturan | 1 tiket hanya masuk ke 1 Release. Tiket dari satu MoU boleh dirilis di Release yang berbeda. CR **Dihentikan** tidak masuk Release |
| Dibuat oleh | L2 – SPV |
| Dokumen | PDF Release Doc dibuat otomatis + lampiran tambahan (opsional) |

**Alur:**
1. Menu **Release** → **Daftar Release** (tabel standar §12.6: versi, tanggal, jumlah tiket, status Draft/Dipublish, PDF) → **Buat Release** (atau dari Inbox: centang tiket → *Buat Release dari terpilih*) → centang tiket berstatus *Menunggu Rilis* → simpan sebagai draft.
2. Lengkapi versi, ringkasan, catatan per item.
3. Setelah deploy ke production → klik **Publish Rilis**:
   - Semua tiket di dalamnya → `CLOSED` (*Selesai*), tercatat No. Release-nya.
   - Kredit setiap CR dipotong final (`CONSUME`); Bug tidak memotong kredit.
   - PDF Release Doc terbit; WA ke grup ("Rilis v1.1 — 5 tiket") + japri ke pelapor masing-masing tiket.
4. Customer dapat melihat **Riwayat Rilis** dan mengunduh PDF Release Doc.

### 11.4 Kredit Mandays (ledger)

**Model saldo sederhana — hanya 3 angka:** **Total** (saldo awal + top-up + carry over − hangus) · **Terpakai** (jumlah `CONSUME`) · **Tersedia** = Total − Terpakai. Mandays yang baru *dialokasikan* ke MoU **tetap dihitung di Tersedia** (tidak ada angka "Ter-reserve" terpisah) sampai benar-benar dipotong.

| Transaksi (label di layar) | Kapan | Efek ke saldo Tersedia |
|---|---|---|
| `TOPUP` | Saldo awal periode (otomatis dari Pengaturan) / PO tambahan (manual, tombol **Top-up (PO)**) | **+** |
| `ALLOCATE` (**ALOKASI MoU**) | MoU ditandatangani (per item CR) | **Tidak berubah** — hanya catatan alokasi (ditampilkan "—" di kolom mandays) |
| `CONSUME` | Release dipublish **atau** CR ditutup/dihentikan setelah masuk tahap developer (per item CR) | **−** sebesar mandays CR di MoU |
| `UNALLOCATE` (**LEPAS ALOKASI**) | CR dibatalkan selama tahap MoU / dikeluarkan dari MoU / MoU kedaluwarsa | Tidak berubah — alokasi dilepas |
| `CARRY_OVER` / `EXPIRE` | Pergantian periode | **+ / −** sesuai aturan sisa kredit di Pengaturan |

- **Saldo awal, periode (bulanan/tahunan), dan aturan sisa kredit (dibawa ke periode berikutnya atau hangus, beserta batas maksimalnya) diatur di halaman Pengaturan** (§11.7).
- Saat MoU ditandatangani, sistem mengecek **total MoU ≤ Tersedia − alokasi MoU lain yang masih berjalan** (perhitungan internal agar kredit tidak terpakai ganda); jika tidak cukup, seluruh MoU berstatus *Menunggu Kredit* (atau L2 merevisi MoU dengan mengeluarkan sebagian CR).
- Halaman **Kredit Mandays** (tim: T-D08 / T-M10) menampilkan kartu **Saldo awal · Terpakai · Tersedia** (+ % dari saldo), info periode & aturan sisa kredit, dan tabel ledger standar (Tanggal, Jenis, Mandays, Referensi, Keterangan, **Saldo Tersedia** berjalan, Oleh).
- Customer (Approver) melihat ringkasan kredit yang sama (Total, Terpakai, Tersedia, periode berjalan) di Beranda & Laporan Bulanan.

### 11.5 Aturan Pembatalan & Perubahan CR

| Posisi CR | Bisa dibatalkan? | Yang terjadi | Kredit |
|---|---|---|---|
| Analisis / Penyusunan MoU (`ANALYSIS`, `MOU_DRAFTING`) | **Ya** | Status *Dibatalkan*; jika ada di MoU draft, item dikeluarkan | Tidak dipotong |
| Menunggu tanda tangan / sengketa (`MOU_WAITING_SIGN`, `DISPUTE`) | **Ya** | Status *Dibatalkan*; item dikeluarkan dari MoU. Jika MoU masih berisi CR lain → MoU otomatis menjadi revisi baru & dikirim ulang untuk ditandatangani | Tidak dipotong |
| Sudah ditandatangani tapi antre kredit (`WAITING_CREDIT`) | **Ya** (belum dikerjakan) | Status *Dibatalkan* | Tidak dipotong |
| **Under Development / Siap UAT / Menunggu Rilis** | **Tidak bisa dibatalkan** | Hanya bisa **Tutup CR** → status *Dihentikan*, kartu Kanban ke Done berlabel *Dihentikan*, tidak masuk Release | **Dipotong penuh sesuai mandays CR tersebut di MoU** (`CONSUME`) |

Untuk posisi yang bisa dibatalkan (tahap MoU), alokasi mandays CR **dilepas** (`UNALLOCATE`) sehingga saldo Tersedia tidak berkurang.

**Pop-up Tutup CR** (desktop & mobile, hanya untuk CR yang sudah masuk tahap developer) menampilkan: no. CR, kalimat *"Pekerjaan dihentikan. CR sudah masuk tahap developer, jadi kredit dipotong penuh sesuai MoU. Tidak ada yang dikembalikan ke saldo."*, rincian **Dialokasikan di MoU** · **Dipotong dari saldo** · **Dikembalikan ke saldo** (contoh: 2 md · 2 md · 0 md), kolom **Alasan penutupan** (wajib), tombol *Batal* / *Tutup CR*. Untuk CR di tahap MoU yang dipakai adalah dialog **Batalkan CR** (alokasi dilepas, tidak ada potongan). Perhitungan angka dilakukan di backend sesuai tabel di atas; frontend hanya menampilkan hasilnya.

**Perubahan CR saat Under Development** (mis. customer ingin flow approval diubah lagi):
1. Customer (PIC/Approver) atau L2 klik **Ubah Permintaan** di detail tiket.
2. Pop-up konfirmasi: *"CR C-2612/0014 akan ditutup dan kredit 2 mandays dipotong sesuai MoU. Perubahan Anda akan dibuat sebagai CR baru."* → **[Lanjutkan]**.
3. Sistem otomatis:
   - CR lama → *Dihentikan* (alasan: "Diganti dengan C-2612/0031"), kredit dipotong (`CONSUME`).
   - Halaman Buat Tiket terbuka dengan isi CR lama (Modul, Jenis = Minta perubahan) → customer mengedit di Kartu Ringkasan → **Konfirmasi & Kirim**.
   - CR baru tercatat **"Pengganti dari C-2612/0014"** dan langsung masuk antrian analisis L2 → MoU baru.
4. Notifikasi WA ke grup, L2, dan developer yang memegang kartu lama.

### 11.6 Login & Sesi Panjang (Better Auth)

- Login **username + password** saja (tanpa OTP/email). Akun dibuat oleh Super Admin/L1; lupa password → direset oleh Super Admin/L1.
- Memakai **Better Auth** (plugin `username` & `admin`), sesi disimpan di database (PostgreSQL via Drizzle).
- **Sesi 90 hari, bergulir**: setiap kali aplikasi/website dibuka, masa sesi diperpanjang (`expiresIn` 90 hari, `updateAge` 1 hari). Selama aktif dipakai, user **tidak perlu login berulang-ulang**.
- Cookie sesi `httpOnly`, `Secure`, `SameSite=Lax`. Di aplikasi Android (Capacitor Opsi A) cookie tersimpan di WebView sehingga tetap login setelah aplikasi ditutup.
- Aplikasi Android dan browser adalah sesi terpisah — masing-masing cukup login **sekali**.
- Super Admin bisa **cabut sesi** per user/perangkat (mis. HP hilang, karyawan resign); user juga bisa mencabut sesinya sendiri di halaman Akun.
- Pembatasan percobaan login (rate limit) bawaan Better Auth.

**Halaman Akun** (customer: C-D11 / C-M10; tim: T-D13 dibuka dari kotak user di sidebar / T-M07 dari menu ⋮):

| Bagian | Isi |
|---|---|
| Profil | Nama, email/username, role & layer; untuk tim: ringkasan kartu aktif, selesai bulan ini, % tepat waktu |
| **Nomor WhatsApp** | Diisi/diubah user sendiri + tombol **Kirim tes**; status nomor (*Terverifikasi lewat pesan tes · tanggal*). Super Admin juga bisa mengubah di Master Data → User |
| Notifikasi WhatsApp | Saklar per jenis notifikasi pribadi (tim: kartu baru, komentar kartu, pengingat tenggat H-1, eskalasi SLA, ringkasan harian 08.00). Notifikasi wajib (MoU, UAT untuk customer) tidak bisa dimatikan |
| Bahasa | Indonesia / English |
| Keamanan | Ubah password; daftar **Sesi aktif** (perangkat, terakhir aktif) + tombol *Cabut*; **Keluar** |
| Customer | Tambahan menu: Notifikasi, Riwayat Rilis, Laporan Bulanan (Approver), Bantuan, unduh APK |

### 11.7 Halaman Pengaturan (Super Admin)

Semua angka aturan bisnis **tidak di-hardcode** — Super Admin mengisinya di menu **Pengaturan**:

| Tab | Pengaturan | Default |
|---|---|---|
| **SLA** | Respon awal | 1 jam kerja |
| | Klasifikasi | 1 HK |
| | **Target perbaikan Bug per prioritas** — Kritis / Tinggi / Normal (angka + satuan jam kerja / HK) | **Wajib diisi sebelum go-live** sesuai kontrak M&E |
| | Penyusunan MoU | 3 HK |
| | Batas tanda tangan MoU + tindakan jika lewat | 5 HK → tiket ditutup |
| | **Batas UAT + tindakan jika lewat** | **5 HK → dianggap OK** |
| | Batas konfirmasi tiket Pertanyaan/Data Master | 3 HK → ditutup |
| | Jadwal reminder (hari sebelum/sesudah batas) | H+3, H+4 |
| **Jam Kerja** | Hari & jam kerja, master hari libur | Sen–Jum 08.00–17.00 WIB |
| **MoU** | Batas mandays tanda tangan PIC vs Approver | 5 mandays |
| **Kredit** | Saldo awal per periode (mandays) | — (wajib diisi) |
| | Periode kredit: **Bulanan / Tahunan** + tanggal mulai | — |
| | Sisa kredit: **dibawa ke periode berikutnya / hangus** + maks. yang dibawa | — |
| **Tiket** | Kata kunci jenis permintaan (untuk deteksi di halaman Buat Tiket) | daftar awal |
| **WhatsApp** | ID grup WA Support, jam kirim reminder, batas laju kirim, template pesan (ID/EN) | — |
| **Umum** | Bahasa default (Indonesia / Inggris), link & versi APK | Indonesia |
| **AI (opsional)** | Saklar AI intake + API key | Nonaktif |
| **API** | **API key** untuk sistem lain (mis. Intraweb DSSP): nama, akses/scope (`tickets:write`, `tickets:read`, `reports:read`), tanggal kedaluwarsa (opsional), terakhir dipakai, status Aktif/Dicabut; aksi ubah, **putar ulang (rotate)**, cabut. Key hanya ditampilkan **sekali** saat dibuat (disimpan ter-hash) | — |
| | **Webhook**: URL endpoint, pilihan event (`ticket.created`, `ticket.status_changed`, `mou.signed`, `release.published`), signing secret (header `X-PMS-Signature`, HMAC-SHA256) + tombol *Buat ulang* | Nonaktif |
| | Batas permintaan API | 60 req/menit per key |
| | Link dokumentasi API (OpenAPI) di `/api/docs` | — |

Halaman Pengaturan punya **9 tab** dengan urutan di atas (desktop T-D11–T-D11i; mobile Super Admin ⋮ → Pengaturan → daftar tab SA-M06 → halaman edit SA-M07–SA-M15). Master hari libur dikelola di tab **Jam Kerja**.

- Setiap perubahan tercatat di **Audit Log** (siapa, kapan, nilai lama → baru) — §11.8.
- Perubahan angka SLA **berlaku untuk tiket/tahap yang dimulai setelah perubahan**; tiket yang sedang berjalan tetap memakai nilai lama.
- API publik memakai izin yang sama dengan scope key; data customer hanya dari organisasi pemilik key. Event webhook dikirim lewat antrian (retry 3x) dan tercatat statusnya.

### 11.8 Audit Log (Super Admin)

Halaman khusus untuk menelusuri **siapa mengubah apa**. Desktop: menu sidebar **Audit Log** (T-D14); mobile Super Admin: ⋮ → **Audit Log** (SA-M16).

| Item | Ketentuan |
|---|---|
| Yang dicatat | Perubahan Pengaturan, **Role & Hak Akses**, Master Data (user, modul, template WA, hari libur), status & klasifikasi tiket, MoU (termasuk tanda tangan), kredit (top-up, alokasi, potong), Release, API key & webhook, login/cabut sesi, import batch |
| Kolom | Waktu · Pengguna (nama + role) · Modul · Aksi (BUAT / UBAH / HAPUS / SETUJUI / LOGIN, badge warna) · Objek · **Sebelum** · **Sesudah** · IP / perangkat. Perubahan otomatis tercatat sebagai pengguna *Sistem* |
| Filter | Cari (pengguna, objek, nilai) · modul · aksi · pengguna · rentang tanggal; **Export Excel** |
| Sifat | **Hanya-baca** — tidak bisa diubah atau dihapus siapa pun; disimpan **2 tahun** |
| Akses | Default hanya Super Admin; bisa diberikan (lihat/export) ke role lain lewat Role & Hak Akses (§5.1) |

---

## 12. UI/UX — Clear Minimalist

### 12.1 Prinsip Desain

1. **Satu aksi utama per layar** (tombol besar, warna primer).
2. Bahasa awam, tanpa jargon internal (L1–L4, enum status).
3. **Status selalu terlihat** dengan warna + ikon + teks (tidak hanya warna).
4. Hal yang menunggu customer selalu di **paling atas**.
5. Ruang kosong lega, maks 2 level hierarki teks per kartu.
6. **Mobile-first**, lalu diperluas ke desktop.
7. Empty state yang ramah: *"Belum ada tiket. Ada yang bisa kami bantu?"* + tombol **+ Buat Tiket**.
8. Semua teks tersedia dalam **Bahasa Indonesia & Inggris** (pilih di menu Akun).

### 12.2 Design Token (selaras Intraweb DSSP)

| Token | Nilai |
|---|---|
| Font | Inter (fallback system-ui) |
| Primary | Merah DSSP `#DC2626` (hover `#B91C1C`, tint `#FEE2E2`) |
| Teks utama / sekunder | `#111827` / `#6B7280` |
| Latar / garis | `#F9FAFB` atau putih / `#E5E7EB` |
| Info / Sukses / Peringatan / Bahaya | `#3B82F6` / `#16A34A` / `#F59E0B` / `#DC2626` |
| Radius | 12px kartu, 999px chips & badge |
| Spasi dasar | 4px (skala 4–8–12–16–24–32) |
| Ukuran sentuh minimum | 44×44 px |
| Mode gelap | Opsional (fase 2) |

### 12.3 Navigasi

**Aturan umum mobile:** bottom nav **maksimal 4 tab**; menu lain lewat ikon **⋮ di pojok kanan atas** (header). Semua menu yang tampil mengikuti izin **Lihat** di Role & Hak Akses (§5.1). **Setiap halaman desktop punya padanan di mobile** (daftar di §12.4).

**Customer — Mobile (bottom nav 4 tab + tombol +):**
| Tab / tombol | Isi |
|---|---|
| **Beranda** | Kartu "Perlu tindakan Anda" (MoU, UAT, Butuh Info), tiket aktif, saldo kredit (Approver) |
| **Tiket** | Semua tiket dalam bentuk kartu (filter Aktif/Selesai), pencarian (mendukung `;`), tombol **Import** di header |
| **MoU** | Daftar MoU (menunggu persetujuan di atas) → tinjau & setujui |
| **UAT** | Daftar tiket yang perlu dicek + yang sudah dicek |
| **+ (mengambang)** | Tombol bulat merah di kanan bawah, **sedikit di atas bottom nav** (gaya tombol chat baru WhatsApp) → halaman Buat Tiket |
| **⋮ (kanan atas)** | Akun, Bantuan. Dari halaman Akun: Notifikasi, Riwayat Rilis, Laporan Bulanan (Approver), Keluar. Ikon 🔔 di header membuka Notifikasi |

**Customer — Desktop:** sidebar: Beranda · Tiket · MoU · UAT · Rilis · Laporan (Approver) · Akun + tombol **+ Buat Tiket** di atas; lonceng notifikasi (dropdown) & pilihan bahasa ID/EN di topbar.

**Tim Citius — Desktop (utama):** sidebar: Dashboard · Tugas Saya · Inbox Tiket · Board · MoU · Kredit · Release · Laporan · Master Data · Pengaturan · **Audit Log**. Halaman **Akun** dibuka dari kotak user di bawah sidebar. Topbar: pencarian global (Ctrl K), bahasa, lonceng.

**Sidebar desktop bisa disembunyikan & dimunculkan (Customer & Tim):**

| Lebar layar | Perilaku |
|---|---|
| ≥ 1024px | Sidebar menempel di kiri. Tombol di kepala sidebar (atau **Ctrl+B**) **menciutkan** sidebar menjadi rel ikon ±76px (label, badge & kotak user disembunyikan; ikon tetap, tooltip nama menu, badge merah jadi titik). Klik lagi untuk melebarkan. Pilihan **diingat per browser** dan dipulihkan tanpa kedip saat halaman dibuka |
| < 1024px | Sidebar tersembunyi; tombol **☰** di topbar membuka sidebar sebagai **drawer** dari kiri dengan latar gelap. Drawer tertutup lewat ✕, klik latar, Esc, atau saat pindah halaman |

Sidebar & topbar **menempel** saat konten di-scroll; topbar memakai latar semi-transparan dengan blur.
- **Master Data** (tab): User · Role & Hak Akses · Modul & Kata Kunci · Hari Libur (→ Pengaturan › Jam Kerja) · Template WA · Status WAHA.
- **Pengaturan** (tab): SLA · Jam Kerja · MoU · Kredit · Tiket · WhatsApp · Umum · AI (opsional) · API.

**Tim Citius — Mobile:** bottom nav **Dashboard · Tugas · Tiket · Board**. Menu **⋮**: Akun · MoU · Kredit · Release · Laporan · Notifikasi · Keluar.

**Super Admin — Mobile:** sama dengan Tim + bagian **SUPER ADMIN** di menu ⋮: **Master Data ›** (User & Peran, Role & Hak Akses, Modul & Kata Kunci, Template WA & Status WAHA, Hari Libur) · **Pengaturan ›** (9 tab) · **Audit Log**. Pola: ⋮ → menu → submenu → halaman edit (tombol Simpan menempel di bawah).

### 12.4 Daftar Layar

Kode layar mengacu ke mockup `design-mockup-dssp.pen` (C = Customer, T = Tim, SA = Super Admin, D = Desktop, M = Mobile, P = Pop-up). Total **101 layar**.

**Customer**

| Layar | Desktop | Mobile |
|---|---|---|
| Login (username + password) | C-D00 | C-M01 |
| Beranda ("Perlu tindakan Anda", tiket aktif, kredit) | C-D01 | C-M02 |
| **Buat Tiket** (chat + Kartu Ringkasan + berhasil) | C-D02 | C-M03 · C-M04 · C-M05 |
| Daftar Tiket (tabel standar / kartu) | C-D03 | C-M06 |
| Detail Tiket + diskusi + stepper | C-D04 | C-M07 |
| MoU – Tinjau & Tanda Tangan (multi-CR) | C-D05 | C-M08 |
| Daftar MoU | C-D08 | C-M14 |
| UAT – Cek Hasil | C-D06 | C-M09 |
| Daftar UAT | C-D12 | C-M15 |
| Riwayat Rilis (+ unduh PDF) | C-D07 | C-M16 |
| Laporan Bulanan (Approver, Excel) | C-D09 | C-M17 |
| **Import Tiket** – pratinjau & validasi (edit/hapus per baris) | C-D10 | C-M18 |
| Akun & Bahasa | C-D11 | C-M10 |
| Notifikasi in-app | Dropdown lonceng (P-02) | C-M11 |
| Menu ⋮ | — | C-M00 |
| Tawaran install aplikasi (dari link WA) · Tidak ada koneksi | — | C-M12 · C-M13 |

**Tim Citius (L1–L4)**

| Layar | Desktop | Mobile |
|---|---|---|
| Dashboard Tim | T-D01 | T-M14 |
| Tugas Saya | T-D06 | T-M01 |
| Inbox Tiket (15 kolom + aksi massal) | T-D02 | T-M02 |
| Detail Tiket Tim (panel aksi / triage, diskusi & progres) | T-D03 | T-M06 · T-M17 · T-M17b (sheet tindakan L1) |
| Board Kanban | T-D04 | T-M03 · T-M04 (sheet *Pindah ke…*) |
| Detail Kartu | T-D05 | T-M05 |
| Daftar MoU | T-D07a | T-M09 |
| Editor MoU (multi-CR, isi mandays) | T-D07 | T-M15 |
| Kredit Mandays (ledger) | T-D08 | T-M10 |
| Daftar Release | T-D09a | T-M11 |
| Buat Release (multi-tiket) | T-D09 | T-M12 |
| Laporan Tim (SLA & Respon) | T-D12 | T-M13 |
| Akun Tim (nomor WA, notifikasi, sesi) | T-D13 | T-M07 |
| Notifikasi in-app | Dropdown lonceng (P-02) | T-M16 |
| Menu ⋮ | — | T-M08 |

**Super Admin**

| Layar | Desktop | Mobile |
|---|---|---|
| Menu ⋮ (bagian Super Admin) · submenu Master Data | — | SA-M00 · SA-M01 |
| Master Data – User & Peran (daftar · edit user) | T-D10 | SA-M02 · SA-M03 |
| **Role & Hak Akses** (daftar role · edit izin) | T-D10d | SA-M17 · SA-M18 |
| Master Data – Modul & Kata Kunci | T-D10b | SA-M04 |
| Master Data – Template WA & Status WAHA | T-D10c | SA-M05 |
| **Pengaturan** (9 tab: SLA, Jam Kerja, MoU, Kredit, Tiket, WhatsApp, Umum, AI, API) | T-D11 · T-D11b–T-D11i | SA-M06 (daftar tab) · SA-M07–SA-M15 |
| **Audit Log** | T-D14 | SA-M16 |

**Pop-up, notifikasi & state:** P-01 dialog konfirmasi desktop (Setujui/Tidak Setuju MoU, Tutup CR, Ubah Permintaan, Batalkan Tiket, Hapus, UAT Belum Sesuai, Publish Release) · P-02 toast, dropdown lonceng & contoh pesan WA · P-03 interaksi tabel standar · P-04 empty, loading, error, 404, sesi berakhir · P-05 bottom sheet, dialog & toast mobile.

### 12.5 Komponen UI (referensi 21st.dev + shadcn/ui)

| Kebutuhan | Komponen |
|---|---|
| Halaman Buat Tiket | Komponen chat 21st.dev (bubble, quick-reply chips, attachment) + kartu ringkasan editable |
| Kanban | Kanban board 21st.dev / shadcn kanban + **dnd-kit** |
| Stepper status | Stepper/timeline |
| Daftar & tabel | shadcn `Table` / `DataTable` (TanStack Table) |
| Form | shadcn `Form` + React Hook Form + Zod |
| Dialog & sheet | shadcn `Dialog`, `Sheet` (bottom sheet di mobile) |
| Badge status, avatar, toast | shadcn `Badge`, `Avatar`, `Sonner` |

### 12.6 Standar Tabel Data (berlaku untuk SEMUA tabel)

Semua tabel di aplikasi — Inbox Tiket, Daftar Tiket/MoU/UAT customer, Daftar MoU & Daftar Release tim, Buat Release (pilih tiket), Kredit (ledger), Kanban tampilan List, Tugas Saya, User, Modul, API key, Audit Log, Log WA, Laporan — memakai **satu komponen tabel yang sama** dengan susunan berikut:

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [Kolom ▾] [Excel] [PDF] [Print] [Show 10 rows ▾] [⟳ Refresh]   [Cari… (min 3 karakter)] │
├───────────┬───────────┬─────────────┬─────┬──────────────────────────┬────────────┤
│ NO. TIKET⇅│ TGL LAPOR⇅│ MODUL ⇅     │ ... │ STATUS TIKET ⇅           │    AKSI    │
├───────────┼───────────┼─────────────┼─────┼──────────────────────────┼────────────┤
│ C-2612/00…│ 05-12-2026│ SLP         │ ... │ Under Development        │ 👁 ✎ 🗑 💡 📄 │
├───────────┴───────────┴─────────────┴─────┴──────────────────────────┴────────────┤
│ Menampilkan 1–10 dari 245 data                              « ‹ [1] 2 3 … 25 › »   │
└──────────────────────────────────────────────────────────────────────────────┘
```

> **Tidak ada kolom "Lihat cepat" di kiri** — detail selalu dibuka lewat 👁 di kolom Aksi kanan atau klik baris.

#### a. Toolbar atas (kiri → kanan, urutan tetap)

| Tombol | Warna | Fungsi |
|---|---|---|
| **Kolom ▾** | Teal | Dropdown checklist untuk tampil/sembunyikan kolom + "Reset default". Pilihan **disimpan per user per tabel** |
| **Excel** | Hijau | Unduh `.xlsx` — kolom yang sedang tampil, **semua baris hasil filter/search** (bukan hanya halaman aktif), maks 10.000 baris. Nama file: `Tiket_2026-12-05_1430.xlsx` |
| **PDF** | Merah | Unduh PDF A4 landscape: logo, judul tabel, info filter/search, dicetak oleh & waktu cetak, nomor halaman |
| **Print** | Abu | Buka dialog cetak browser dengan tata letak cetak yang rapi (tanpa sidebar & tombol) |
| **Show 10 rows ▾** | Kuning | Pilihan 10 / 25 / 50 / 100 baris per halaman; tersimpan per user |
| **⟳ Refresh** | Biru | Muat ulang data **tanpa menghapus** filter, search, sort, dan halaman; tampil keterangan "Diperbarui 14:30" |
| **Kotak Cari** (kanan) | — | Placeholder `Cari… (min 3 karakter)`; aturan lengkap di poin d |

> Hak akses: tombol yang tidak boleh dipakai suatu peran **disembunyikan**, bukan di-disable.
>
> Tabel yang mendukung aksi massal menambah tombol di ujung kanan toolbar (sebelum kotak Cari): **⬆ Import** (Inbox Tiket), **Buat MoU dari terpilih** & **Buat Release dari terpilih** (muncul saat ada baris dicentang). Tabel tersebut juga punya kolom **checkbox** di paling kiri.

#### b. Header & isi tabel

- Setiap kolom yang bisa diurutkan memiliki ikon **⇅**; klik → naik → turun → kembali default.
- Default urutan Inbox Tiket: status yang butuh tindakan di atas, lalu **Tgl/Jam Lapor terbaru**.
- Teks panjang (Deskripsi, Catatan, Analisis) dipotong 2 baris + tooltip/expand.
- Badge berwarna untuk Status Tiket, Status Respon (khusus tim), Klasifikasi.
- Baris zebra tipis + highlight saat hover; klik baris membuka detail; header tabel menempel (sticky) saat scroll vertikal; kolom **Aksi (kanan) menempel** saat scroll horizontal.

#### c. Kolom Aksi

Satu kolom **Aksi di kanan** (kolom aksi kiri / "Lihat cepat" dihapus):

| Tombol | Fungsi | Peran (default, bisa diubah di §5.1) |
|---|---|---|
| 👁 **Detail** (hijau) | Buka halaman detail | Semua |
| ✎ **Edit** (biru) | Ubah field sesuai kolom "Diisi oleh" (§7.7) | Pelapor (selama `NEW`/`NEED_INFO`), L1, L2 |
| 🗑 **Hapus** (merah) | **Soft delete** dengan konfirmasi + alasan; tercatat di Audit Log | Super Admin / L4 saja |
| 💡 **Analisis** (kuning) | Isi/ubah Klasifikasi, Acuan Baseline/CR, Analisis Developer | L2, L3 |
| 📄 **Dokumen** (abu) | Lampiran, MoU, catatan UAT, dokumen rilis | Semua (sesuai hak) |

Tabel lain memakai pola yang sama (Detail / Edit / Hapus + aksi khusus tabelnya, mis. ⟲ Reset password di tabel User, ⟲ Rotate di tabel API key). Tombol yang tidak diizinkan untuk role user **disembunyikan**.

#### d. Pencarian (Search) — tunggal & banyak tiket

**Mode tunggal (teks biasa)**
- Mulai mencari setelah **≥ 3 karakter**, jeda ketik 400 ms; kurang dari 3 karakter → hint "Ketik minimal 3 karakter".
- Mencari (mengandung, tidak peka huruf besar/kecil) di: No. Tiket, Judul, Modul, Deskripsi, Hasil yang Diharapkan, Catatan Tindak Lanjut, Pelapor.
- Pencarian dilakukan di **server** (seluruh data), bukan hanya di halaman yang tampil.

**Mode banyak tiket (pemisah `;`)**
- Jika input mengandung `;`, contoh `C-2612/0014;C-2612/0020;0031`, sistem masuk mode multi:
  1. Input dipecah per `;`, spasi dibuang, duplikat & token kosong diabaikan.
  2. Tiap token minimal 3 karakter; maks **100 token**.
  3. Tiap token dicocokkan ke **No. Tiket** — kecocokan persis diutamakan, lalu "mengandung" (mis. `0031` atau `2612/0031` menemukan `C-2612/0031`).
  4. Hasil digabung (**OR**): semua tiket yang cocok dengan salah satu token tampil.
- Di bawah toolbar tampil bar info:
  `Mencari 3 tiket · 2 ditemukan · Tidak ditemukan: C-2612/0020` dengan **chip per token** (bisa dihapus satu per satu) + tombol "Hapus semua".
- Tempel (paste) daftar dari kolom Excel (dipisah baris baru atau koma) otomatis dikonversi menjadi pemisah `;`.
- Hasil search multi tetap bisa di-sort, dipaginasi, dan **di-export Excel/PDF/Print**.

**Umum**
- Search, sort, jumlah baris, dan halaman tersimpan di URL (`?q=…&page=…`) sehingga tombol Back dan link yang dibagikan ke rekan tim menghasilkan tampilan yang sama.
- Tombol ✕ di kotak cari untuk mengosongkan pencarian.

#### e. Bagian bawah tabel

- Kiri: `Menampilkan 1–10 dari 245 data` (+ `(difilter dari 1.020 data)` jika ada search).
- Kanan: paginasi `« ‹ 1 2 3 … 25 › »`.
- Tabel kosong: pesan ramah sesuai konteks (mis. "Tidak ada tiket yang cocok dengan pencarian").

#### f. Tampilan mobile

- Lebar < 768px: tabel berubah menjadi **daftar kartu** (No. Tiket, Judul, Modul, Status, Tgl Lapor); tap kartu → detail.
- Kotak cari tetap di atas (lebar penuh, mendukung `;`).
- Tombol Kolom/Excel/PDF/Print/Show rows/Refresh digabung dalam menu **⋯**; Refresh juga lewat tarik-ke-bawah (pull to refresh).
- Aksi baris lewat menu **⋯** di kartu.

#### g. Implementasi

- Satu komponen `<DataTable>` reusable: **TanStack Table** (mode server-side) + shadcn/ui.
- API standar: `GET /api/{resource}?q=&page=&size=&sort=&dir=&cols=`; export: `GET /api/{resource}/export?format=xlsx|pdf&…` (memakai parameter yang sama).
- Excel: `exceljs` di server; PDF: `@react-pdf/renderer`; Print: CSS `@media print`.
- PostgreSQL: mode multi → `number = ANY($tokens) OR number ILIKE ANY($patterns)`; mode tunggal memakai index **pg_trgm** pada kolom teks agar cepat.
- Preferensi kolom & jumlah baris disimpan di tabel `user_table_prefs`.

### 12.7 Responsif & Perilaku Lintas Perangkat

Breakpoint mengikuti §15 (mobile < 768px, tablet 768–1023px, desktop ≥ 1024px).

| Area | Aturan |
|---|---|
| Lebar halaman desktop | **Mengikuti lebar jendela** (tidak terkunci 1440px). Konten tidak boleh terpotong di 800px, 1024px, maupun 1280px |
| Tabel lebar | Header & baris tabel **digeser horizontal di dalam kartu tabel** (halaman tidak ikut melebar); di tabel tiket, kolom **Aksi menempel di kanan** saat digeser (§12.6b). Toolbar tabel turun ke baris berikutnya bila tidak muat, kotak Cari tetap di kanan |
| Tata letak 2 kolom | Panel samping (detail tiket, MoU, pengaturan, dll.) **turun ke bawah** konten utama pada lebar < 1280px |
| Kartu ringkasan (KPI) | Baris kartu **membungkus** ke baris berikutnya bila tidak muat |
| Tab menu (Pengaturan, Master Data, filter chip) | **Digeser horizontal** bila tidak muat (tanpa scrollbar terlihat) |
| Teks panjang | Kalimat panjang **membungkus**, tidak terpotong; nilai pendek (no. tiket, tanggal, badge) tetap satu baris |
| HP (< 768px) membuka halaman desktop | **Otomatis pindah** ke layar mobile padanannya (daftar pasangan §12.4). Tambahkan `?view=desktop` untuk memaksa versi desktop. Saat review, tersedia tombol **Versi desktop / Versi mobile** |
| Layar mobile | Memenuhi lebar & tinggi layar HP (`viewport-fit=cover`, safe area). **Status bar, header halaman, dan bottom nav menempel** saat di-scroll; bilah aksi bawah (Simpan, Setujui, kotak balas) menempel di bawah. Tombol **+** mengambang selalu di kanan bawah, sedikit di atas bottom nav, di semua layar customer yang memakai bottom nav |
| Carousel mobile | Kartu "Perlu tindakan Anda" & baris kartu berlebar tetap dapat **digeser (swipe)** dengan snap per kartu |

### 12.8 Interaksi, Transisi & Umpan Balik

| Elemen | Standar |
|---|---|
| Transisi halaman | Konten berganti dengan **fade + naik halus (±250ms)**; sidebar & bottom nav **tetap di tempat** (tidak ikut beranimasi). Memakai View Transitions; browser tanpa dukungan tetap berfungsi tanpa animasi |
| Hover / tekan / fokus | Semua tombol & link punya efek **hover**, **tekan** (sedikit mengecil), dan **cincin fokus** merah untuk navigasi keyboard |
| Gerak dikurangi | Semua animasi **dimatikan** bila pengguna mengaktifkan *reduce motion* di perangkatnya |
| Dialog konfirmasi | Muncul di tengah dengan latar gelap + blur; ditutup lewat **Batal**, **✕**, **Esc**, atau klik latar. Fokus pindah ke dialog lalu kembali ke tombol pemicu. Scroll halaman terkunci selama dialog terbuka |
| Alasan wajib | Untuk aksi berdampak (Tutup CR, Batalkan, Hapus, Tidak Setuju MoU, UAT Belum Sesuai, Butuh Info, Jawab & Tutup, Catatan UAT): tombol konfirmasi **nonaktif sampai alasan diisi min. 10 karakter**; tersedia **pilihan alasan cepat** (chip) yang mengisi kolom alasan |
| Checklist wajib | **Publish Rilis** hanya aktif setelah "Sudah di-deploy ke server produksi" dicentang; **Kirim MoU** setelah "Mandays & jadwal semua item sudah diisi L3" dicentang |
| Ubah Permintaan | Setelah konfirmasi, langsung membuka halaman **Buat Tiket** untuk CR pengganti (§11.5) |
| Bottom sheet (mobile) | Aksi tiket (⋮): Lihat detail, Balas, Ubah permintaan, **Salin nomor tiket**, **Bagikan link** (disalin ke clipboard), Batalkan tiket — muncul dari bawah dengan animasi |
| Toast | Setiap aksi berhasil/gagal menampilkan toast kanan-atas (desktop) / atas layar (mobile), hilang otomatis **4 detik**, bisa ditutup manual; maks. 3 sekaligus |
| Tombol proses | Tombol yang memproses (Simpan, Kirim tes, Refresh) menampilkan status sibuk (spinner/redup) dan tidak bisa diklik ganda |
| Kontrol form | Saklar, kotak centang, dan chip pilihan beranimasi saat berubah; klik pada kontrol di dalam baris tabel **tidak** membuka detail baris |
| Dropdown | Kolom, Show rows, lonceng notifikasi: tertutup lewat klik di luar atau Esc |
| Pencarian global | **Ctrl K** memfokuskan kotak cari topbar; Enter membuka Daftar/Inbox Tiket dengan kata kunci (min. 3 karakter) |
| Bahasa | Pilihan **ID / EN** berlaku langsung dan diingat per perangkat (selain disimpan di profil user, §11.6) |
| Notifikasi in-app | Lonceng membuka panel; **Tandai semua dibaca** menghapus titik merah |

---

## 13. Tech Stack & Arsitektur

### 13.1 Stack

| Lapisan | Teknologi |
|---|---|
| Framework | **Next.js** (App Router, TypeScript) |
| UI | **React**, Tailwind CSS, **shadcn/ui**, komponen dari **21st.dev**, lucide-react |
| Dokumentasi saat develop | **Context7** (MCP) untuk referensi API Next.js, Capacitor, Drizzle, Better Auth terbaru |
| Database | **PostgreSQL** |
| ORM | **Drizzle ORM** + `drizzle-kit` (migrasi) |
| Validasi | Zod (form, API, import Excel) — terintegrasi dengan skema Drizzle (`drizzle-zod`) |
| Auth | **Better Auth** (plugin `username`, `admin`) — username + password, sesi rolling 90 hari; otorisasi memakai **RBAC dinamis** dari tabel `roles` & `role_permissions` (diatur di halaman Role & Hak Akses) |
| Bahasa (i18n) | `next-intl` — Indonesia & Inggris |
| Antrian job (WA, SLA, reminder) | **pg-boss** (berbasis PostgreSQL, tanpa Redis) |
| WA Gateway | **WAHA** (self-hosted Docker) |
| Deteksi tiket | Kata kunci (tanpa AI). **Opsional nanti:** Claude API (structured output) |
| File/lampiran | Penyimpanan S3-compatible (MinIO) atau disk server |
| Dokumen | PDF MoU & Release Doc: `@react-pdf/renderer`; Excel (laporan bulanan, import, export tabel): `exceljs` |
| Mobile | **Capacitor** — Android saja (APK), strategi **Opsi A** |
| Deployment | **Server milik Citius** — Docker Compose: `app` (Next.js), `worker`, `postgres`, `waha`, `minio`, reverse proxy (Nginx/Caddy) + HTTPS |

### 13.2 Strategi Capacitor + Next.js — **Opsi A (diputuskan)**

- Aplikasi Android (Capacitor) memuat web app yang sudah ter-deploy (`server.url` = `https://pms.citius.id`).
- **1 codebase Next.js** untuk desktop, browser HP, dan aplikasi; setiap update website otomatis berlaku di aplikasi tanpa rilis ulang APK.
- Plugin native: `@capacitor/app` (App Links / deep link), `@capacitor/camera` (lampiran), splash screen, status bar.
- Saat tidak ada internet tampil layar "Tidak ada koneksi — coba lagi".
- Distribusi: **APK diunduh dari server Citius**; tidak ada aplikasi iOS.
- *Opsi B (static export di dalam app) tidak dipakai.*

### 13.3 Arsitektur (ringkas)

```
[Mobile App (Capacitor)]──┐
                          ├──HTTPS──► [Next.js App: UI + API + Auth] ──► [PostgreSQL]
[Browser Desktop/Mobile]──┘                 │        │                       ▲
                                            │        └──► [Claude API]*      │
                                            ▼                                │
                                     [Outbox / pg-boss] ◄──── [Worker] ──────┘
                                                                 │
                                                                 ▼
                                                     [WAHA] ──► WhatsApp (Grup / Japri)
```
\* opsional, hanya jika AI diaktifkan di Pengaturan.

---

## 14. Model Data (Ringkas)

| Tabel | Kolom kunci |
|---|---|
| `organizations` | id, name (DSSP / Citius), type (customer/vendor) |
| `users` | id, org_id, name, username, wa_number, wa_verified_at, role_id, level (L1–L4), language (id/en), is_active |
| `roles` | id, name, description, org_type (vendor/customer), is_system (bawaan), is_locked (Super Admin), updated_by, updated_at |
| `role_permissions` | role_id, feature_key (dashboard, tickets, ticket_import, classification, board, my_tasks, mou, credit, release, reports, md_users, md_modules, roles, settings, audit_log), can_view, can_create, can_update, can_delete, can_approve, can_export, data_scope (all/org/own) |
| `user_notification_prefs` | user_id, event_key, wa_enabled |
| `user`, `session`, `account` | Tabel bawaan **Better Auth** (sesi 90 hari, perangkat, IP) |
| `modules` | id, name (SLP, Leave Permit, …), keywords (daftar kata kunci), is_active |
| `tickets` | id, number, org_id, reporter_id, module_id, reported_at (Tgl & Jam Lapor), title, description, expected_result, baseline_ref (Acuan Baseline/CR), response_status, responded_at, status, follow_up_note, classification, classification_stage (initial/final), developer_analysis, type_suggested, priority, urgency, current_level, assignee_id, sla_paused, updated_at, updated_by, closed_at, close_reason, replaces_ticket_id (CR pengganti), deleted_at, legacy_number (No. Tiket Lama), import_batch_id |
| `ticket_fields` | ticket_id, key (current_state, affected, steps…), value |
| `user_table_prefs` | user_id, table_key, visible_columns, page_size, sort |
| `ticket_messages` | id, ticket_id, author_id, body, is_internal, created_at |
| `ticket_events` | id, ticket_id, actor_id, from_status, to_status, note, created_at (audit & timeline) |
| `ticket_drafts` | id, user_id, answers jsonb, step, updated_at (draft halaman Buat Tiket) |
| `sla_timers` | id, ticket_id, kind (response/classify/fix/mou_draft/mou_sign/uat), due_at, paused_at, breached_at |
| `mous` | id, number, org_id, revision, total_mandays, schedule_start/end, signer_role, status (draft/waiting_sign/signed/rejected/expired), pdf_url, doc_hash |
| `mou_items` | id, mou_id, ticket_id (**unik per MoU aktif**), scope, out_of_scope, mandays, schedule_start/end |
| `mou_signatures` | id, mou_id, user_id, decision (approve/reject), reason, ip, user_agent, doc_hash, signed_at |
| `credit_periods` | id, org_id, start_date, end_date, initial_mandays, carried_over |
| `credit_ledger` | id, org_id, period_id, kind (topup/allocate/consume/unallocate/carry_over/expire), mandays, available_after (saldo Tersedia berjalan), mou_item_id, release_id, note, created_by |
| `boards` | id, name |
| `board_columns` | id, board_id, name, position, system_key (uat/done/null) |
| `cards` | id, board_id, column_id, ticket_id (nullable), title, description, priority, due_date, mandays, position |
| `card_assignees` | card_id, user_id |
| `card_checklist_items` | id, card_id, text, is_done, position |
| `card_comments` | id, card_id, author_id, body |
| `attachments` | id, owner_type (ticket/message/card/mou), owner_id, file_url, mime, size |
| `notifications` | id, user_id, title, body, link, read_at |
| `wa_outbox` | id, event, chat_id, message, status (queued/sent/failed), attempts, last_error, sent_at |
| `wa_templates` | id, event, lang (id/en), body, is_active |
| `settings` | key, value (jsonb), updated_by, updated_at — isi halaman Pengaturan |
| `audit_logs` | id, actor_id (null = Sistem), module, entity, entity_id, action (create/update/delete/approve/login), old_value, new_value, ip, user_agent, created_at — append-only, retensi 2 tahun |
| `api_keys` | id, org_id, name, description, prefix, key_hash, scopes, expires_at, last_used_at, revoked_at, created_by |
| `webhooks` | id, url, events, secret_hash, is_active, updated_by |
| `webhook_deliveries` | id, webhook_id, event, payload, status, attempts, response_code, sent_at |
| `holidays` | date, name |
| `releases` | id, version (Baseline v1.1, unik), summary, status (draft/published), published_at, published_by, pdf_url |
| `release_items` | id, release_id, ticket_id (**unik** — 1 tiket hanya di 1 release), change_note |
| `import_batches` | id, file_url, uploaded_by, total_rows, success_rows, failed_rows, options (jsonb), status, cancelled_at |

---

## 15. Kebutuhan Non-Fungsional

| Aspek | Kebutuhan |
|---|---|
| Kinerja | Halaman utama tampil < 2 detik di 4G; pindah langkah di halaman Buat Tiket < 300 ms |
| Keamanan | HTTPS, **RBAC dinamis dari tabel `role_permissions`** dicek di server (API, export, webhook), customer hanya melihat tiket organisasinya, komentar internal, Kanban, Analisis Developer & data SLA tidak bisa diakses customer, rate limit login & API (60 req/menit per key), API key & signing secret disimpan ter-hash |
| Audit | Setiap perubahan status, klasifikasi, MoU, kredit, master data, Pengaturan, dan Role & Hak Akses tercatat di Audit Log (siapa, kapan, sebelum → sesudah, IP/perangkat) |
| Ketersediaan | 99% jam kerja; backup PostgreSQL harian (retensi 30 hari) |
| Privasi | Tanpa AI, data tiket tidak keluar dari server Citius. Jika AI diaktifkan, hanya isi permintaan yang dikirim (tanpa no. WA/data pribadi) |
| Bahasa | Seluruh UI & template WA tersedia dalam Bahasa Indonesia dan Inggris |
| Aksesibilitas | Kontras teks AA, ukuran sentuh ≥ 44px, status tidak hanya bergantung warna |
| Responsif | Breakpoint: mobile < 768px, tablet 768–1023px, desktop ≥ 1024px. Tidak ada konten terpotong di lebar 800 / 1024 / 1280px (desktop) dan 360px (HP); aturan detail di §12.7 |
| Gerak & aksesibilitas interaksi | Animasi ≤ 300ms, menghormati *prefers-reduced-motion*; semua aksi dapat dilakukan dengan keyboard (fokus terlihat, Esc menutup dialog/dropdown) — §12.8 |
| Zona waktu | Semua waktu ditampilkan WIB (Asia/Jakarta) |

---

## 16. Kriteria Penerimaan (Acceptance Criteria) Utama

**Halaman Buat Tiket**
- [ ] Tombol **+** membuka halaman Buat Tiket; tidak ada form tiket lain.
- [ ] Mengetik *"rubah flow approval SLP"* → Modul = SLP dan Jenis = Minta perubahan terdeteksi **tanpa AI**; sistem hanya menanyakan **Hasil yang Diharapkan**.
- [ ] Jika modul/jenis tidak terdeteksi, chips pilihan muncul.
- [ ] **Kartu Ringkasan selalu tampil** sebelum tiket dibuat, semua field bisa diedit, dan tiket hanya dibuat setelah klik **Konfirmasi & Kirim**.
- [ ] Pelapor bisa Ubah/Batalkan tiket selama status masih *Diterima*.
- [ ] Tombol **Tanya via WA** di detail tiket (tim) membuka WA ke nomor pelapor dengan teks awal berisi no. tiket.

**Tiketing**
- [ ] Tiket baru → pesan masuk grup WA dalam ≤ 1 menit, berisi link yang membuka detail tiket.
- [ ] Customer melihat status sederhana (stepper) dan tidak pernah melihat istilah L1–L4 / komentar internal.
- [ ] L2 menetapkan Bug → kartu otomatis ada di kolom To Do; status customer = **Under Development**.
- [ ] MoU tidak dijawab sesuai batas di Pengaturan (default 5 HK) → tiket tertutup otomatis dengan catatan alasan.
- [ ] UAT tidak dijawab sesuai batas di Pengaturan (default 5 HK) → otomatis dianggap OK (*Menunggu Rilis*).
- [ ] MoU dengan **total** di atas batas (default 5 mandays) hanya bisa ditandatangani Approver.
- [ ] Sign MoU cukup klik **Setujui & Tanda Tangani** + pop-up konfirmasi, tanpa OTP; jejak audit tersimpan.

**Aturan CR**
- [ ] CR bisa dibatalkan selama tahap MoU (sebelum Under Development) tanpa potong kredit.
- [ ] CR yang Under Development / Siap UAT / Menunggu Rilis **tidak punya tombol Batalkan**, hanya **Tutup CR** (kredit dipotong penuh sesuai MoU).
- [ ] **Ubah Permintaan** menutup CR lama (kredit dipotong) dan membuat CR baru yang tertaut "Pengganti dari".

**MoU & Release (multi-CR)**
- [ ] L2 bisa membuat 1 MoU dari beberapa tiket CR sekaligus; total mandays = jumlah mandays semua item.
- [ ] 1 tiket CR tidak bisa dimasukkan ke 2 MoU aktif.
- [ ] Sign MoU mengubah status semua tiket di dalamnya bersamaan dan membuat 1 kartu Kanban per CR.
- [ ] L2 bisa membuat 1 Release dari beberapa tiket berstatus *Menunggu Rilis* (CR & Bug, dari MoU berbeda).
- [ ] Publish Release → semua tiketnya *Selesai*, kredit CR terpotong, PDF Release Doc terbit, WA grup & pelapor terkirim.

**Import Tiket**
- [ ] Hanya file Excel (`.xlsx`) yang diterima; template bisa diunduh; file dengan baris error tetap bisa diimport untuk baris valid, dan baris gagal bisa diunduh beserta alasannya.
- [ ] Tiket hasil import mendapat nomor baru `C-YYMM/NNNN` urut Tgl Lapor; No. Tiket Lama tersimpan & bisa dicari.
- [ ] Import tidak mengirim WA per tiket; batch bisa dibatalkan dalam 24 jam.
- [ ] Customer (PIC/Approver) bisa import dengan template versi customer; semua tiketnya masuk sebagai *Diterima*.

**Kanban**
- [ ] Kartu bisa di-drag antar kolom (desktop) dan dipindah via tombol (mobile).
- [ ] Kartu ke **Siap UAT** → status tiket = UAT, catatan UAT terposting, WA japri ke pelapor.
- [ ] UAT "Belum Sesuai" → kartu kembali ke To Do dengan catatan customer.
- [ ] Assign kartu → WA japri ke developer berisi link kartu.

**Tabel Data**
- [ ] Tabel tiket menampilkan 15 kolom minimum untuk tim (§7.7; customer tanpa Status Respon & Analisis Developer); tiap kolom hanya bisa diubah oleh peran di baris "Diisi oleh".
- [ ] Tidak ada kolom aksi "Lihat cepat" di kiri; aksi hanya di kolom kanan.
- [ ] Nomor tiket mengikuti format Citius `C-YYMM/NNNN` dan dimulai dari `0001` saat go-live.
- [ ] Analisis Developer tidak muncul di tampilan, export, maupun notifikasi customer.
- [ ] Semua tabel punya toolbar Kolom, Excel, PDF, Print, Show rows, Refresh, dan kotak Cari dengan urutan yang sama.
- [ ] Excel/PDF/Print mengikuti kolom yang tampil dan **seluruh** hasil filter/search, bukan hanya halaman aktif.
- [ ] Mengetik kurang dari 3 karakter tidak memicu pencarian.
- [ ] Input `C-2612/0014;C-2612/0020;0031` menampilkan semua tiket yang cocok dan menyebutkan token yang tidak ditemukan.
- [ ] Paste daftar No. Tiket dari kolom Excel otomatis terbaca sebagai pencarian multi.
- [ ] Refresh tidak menghapus search, sort, dan halaman aktif.
- [ ] Di mobile, tabel tampil sebagai daftar kartu dan search multi tetap berfungsi.

**Sesi & Mobile**
- [ ] Login hanya dengan username + password; setelah login, user tidak diminta login lagi selama aktif dalam 90 hari.
- [ ] Link WA di HP Android dengan APK terpasang → langsung terbuka di aplikasi pada halaman yang tepat.
- [ ] Link WA di HP Android tanpa APK → tampil tawaran **Install Aplikasi** / **Lanjut di Browser**.
- [ ] Link WA di laptop/desktop dan iPhone → langsung terbuka di browser.

**Pengaturan & Bahasa**
- [ ] Super Admin bisa mengubah SLA per prioritas, batas UAT, batas sign MoU, batas mandays tanda tangan, saldo & periode kredit, aturan sisa kredit — tanpa ubah kode.
- [ ] Setiap perubahan Pengaturan tercatat di Audit Log.
- [ ] User bisa mengganti bahasa Indonesia ↔ English; template WA terkirim sesuai bahasa penerima.
- [ ] Laporan bulanan hanya diexport ke Excel.
- [ ] Tab **API**: membuat API key menampilkan key **sekali saja**; key yang dicabut/kedaluwarsa langsung ditolak (401); webhook terkirim dengan header `X-PMS-Signature` yang valid.

**Role & Hak Akses**
- [ ] Super Admin bisa mencentang/menghapus izin Lihat/Buat/Ubah/Hapus/Setujui/Export dan mengubah cakupan data per menu untuk setiap role, lalu menyimpannya tanpa ubah kode.
- [ ] Menu tanpa izin **Lihat** hilang dari sidebar, bottom nav, dan menu ⋮ user role tersebut setelah refresh; akses langsung lewat URL/API ditolak (403).
- [ ] Tombol tanpa izin (mis. Hapus, Export, Publish Rilis) tidak tampil.
- [ ] Super Admin bisa membuat role baru (mis. *Auditor DSSP*), menyalin izin dari role lain, dan mereset role bawaan ke default.
- [ ] Role **Super Admin** tidak bisa diubah/dihapus; role yang masih punya user tidak bisa dihapus.
- [ ] Role customer tetap tidak bisa melihat Kanban, komentar internal, Analisis Developer, dan data SLA walaupun izinnya dicentang.
- [ ] Setiap perubahan izin tercatat di Audit Log (role, menu, sebelum → sesudah).

**Audit Log**
- [ ] Perubahan Pengaturan, Role & Hak Akses, master data, status tiket, MoU, kredit, Release, dan API key tampil di Audit Log dengan nilai sebelum & sesudah.
- [ ] Audit Log bisa difilter (modul, aksi, pengguna, tanggal), dicari, dan diexport Excel; tidak ada tombol ubah/hapus.

**Kredit & SLA**
- [ ] Kartu kredit hanya menampilkan **Total/Saldo awal · Terpakai · Tersedia**; menandatangani MoU tidak mengurangi Tersedia, Publish Release / Tutup CR (tahap developer) mengurangi Tersedia sebesar mandays CR.
- [ ] Membatalkan CR di tahap MoU melepas alokasinya tanpa mengurangi Tersedia.
- [ ] Status Respon, waktu respon awal, dan kepatuhan SLA **tidak tampil** di halaman, laporan, maupun export customer; tampil di Inbox, detail tiket tim, dan Laporan Tim.

**Navigasi & Akun**
- [ ] Bottom nav mobile maksimal 4 tab: Customer = Beranda/Tiket/MoU/UAT + tombol **+** mengambang di atas bottom nav; Tim = Dashboard/Tugas/Tiket/Board; menu lain lewat ⋮ kanan atas.
- [ ] Super Admin di mobile bisa membuka ⋮ → Master Data / Pengaturan → submenu → halaman edit untuk semua pengaturan yang ada di desktop.
- [ ] Setiap user (customer & tim L1–L4) bisa mengisi nomor WA sendiri di halaman Akun dan mengirim pesan tes; WA japri terkirim ke nomor tersebut.
- [ ] Import Tiket dibuka dari menu Tiket (desktop & mobile); baris pratinjau bisa diedit/dihapus sebelum import.

**Sidebar, Responsif & Interaksi (§12.3, §12.7, §12.8)**
- [ ] Di ≥ 1024px, sidebar bisa diciutkan menjadi rel ikon dan dilebarkan lagi lewat tombol maupun **Ctrl+B**; pilihan tetap setelah halaman di-refresh.
- [ ] Di < 1024px, sidebar tersembunyi dan terbuka sebagai drawer dari tombol ☰; tertutup lewat ✕, klik latar, Esc, atau pindah halaman.
- [ ] Tidak ada konten terpotong di semua halaman desktop pada lebar 800, 1024, dan 1280px; tabel lebar digeser di dalam kartunya.
- [ ] Membuka halaman desktop di HP (< 768px) otomatis menampilkan layar mobile padanannya; `?view=desktop` menampilkan versi desktop.
- [ ] Di mobile, status bar, header, bottom nav, dan bilah aksi bawah tetap terlihat saat di-scroll; tombol **+** mengambang ada di kanan bawah di atas bottom nav.
- [ ] Pindah halaman menampilkan transisi halus; sidebar/bottom nav tidak ikut beranimasi; animasi mati bila *reduce motion* aktif.
- [ ] Dialog Tutup CR / Batalkan / Hapus / Tidak Setuju / UAT Belum Sesuai: tombol konfirmasi nonaktif sampai alasan ≥ 10 karakter; Esc dan klik latar menutup dialog.
- [ ] Publish Rilis hanya bisa dikonfirmasi setelah "Sudah di-deploy ke server produksi" dicentang.
- [ ] Setiap aksi Simpan / Kirim / Kirim tes / Refresh menampilkan toast hasil yang hilang otomatis dalam 4 detik.
- [ ] Ctrl K memfokuskan pencarian global; pencarian tabel menyaring baris setelah ≥ 3 karakter dan mendukung banyak no. tiket dengan `;`.

---

## 17. Rencana Rilis Bertahap

| Fase | Isi | Estimasi |
|---|---|---|
| **Fase 1 — MVP** | Better Auth (username + password, sesi panjang), **Role & Hak Akses dinamis + Audit Log** (fondasi otorisasi), master data, halaman Akun (nomor WA + tes), **halaman Buat Tiket (kata kunci + Kartu Ringkasan)**, tiketing waterfall (tanpa MoU), diskusi, Kanban + sinkron status, **import tiket massal (Excel)**, halaman Pengaturan (SLA & jam kerja), WA notif grup & japri dasar, web responsif + navigasi mobile (bottom nav 4 + ⋮), kerangka i18n | 5–6 minggu |
| **Fase 2** | MoU multi-CR (editor, PDF, **sign 1 klik**), **Release Version multi-tiket**, kredit mandays (Total/Terpakai/Tersedia) + periode & sisa kredit, **aturan batal/ubah CR**, sengketa L4, SLA timer & reminder lengkap, ringkasan harian | 3 minggu |
| **Fase 3** | APK Android (Capacitor Opsi A) + App Links + layar tawaran install, dashboard, Laporan Tim (SLA & Respon) & laporan bulanan (Excel), **tab API (API key + webhook)**, terjemahan Bahasa Inggris, polishing UI | 2–3 minggu |
| Berikutnya | AI intake (opsional), iOS, Play Store, e-sign tersertifikasi, WhatsApp Business API resmi, integrasi Git, monitoring → tiket otomatis | — |

---

## 18. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Nomor WA diblokir (WAHA tidak resmi) | Nomor khusus, rate limit, notifikasi in-app sebagai cadangan, outbox siap diganti ke API resmi |
| Kata kunci salah mendeteksi modul/jenis | Hasil deteksi tampil di Kartu Ringkasan & bisa diubah customer; jenis final tetap oleh L1/L2; kata kunci bisa ditambah Super Admin |
| Customer tetap chat langsung via WA | Sosialisasi + tim L1 membalas "silakan buat tiket di link ini" (template balasan) |
| Sign MoU 1 klik dipertanyakan secara hukum | Jejak audit lengkap (user login, waktu, IP, perangkat, hash dokumen); mekanisme ini dicantumkan & disepakati dalam kontrak M&E; opsi PSrE di fase berikutnya |
| Android memberi peringatan saat install APK di luar Play Store | Panduan install 3 langkah di layar tawaran install; APK ditandatangani sertifikat resmi Citius; opsi Play Store di fase berikutnya |
| Customer keberatan CR yang sudah dikerjakan tidak bisa dibatalkan | Aturan ditampilkan jelas di halaman MoU & pop-up Tutup/Ubah CR (jumlah mandays yang akan dipotong) |
| Hak akses fleksibel salah diatur (mis. role kehilangan akses penting) | Super Admin terkunci; tombol **Reset ke default** per role; izin dicek di server; setiap perubahan tercatat di Audit Log sehingga mudah ditelusuri & dikembalikan |
| API key bocor | Key tampil sekali & disimpan ter-hash, scope minimal, tanggal kedaluwarsa, cabut/rotate 1 klik, rate limit, pemakaian terakhir tercatat |

---

## 19. Pertanyaan Terbuka & Persiapan Go-Live

Semua pertanyaan terbuka sudah dijawab. Yang perlu **disiapkan/diisi sebelum go-live**:

1. Angka **target perbaikan Bug Kritis / Tinggi / Normal** sesuai kontrak M&E → diisi Super Admin di Pengaturan.
2. **Saldo kredit awal**, **periode** (bulanan/tahunan), dan aturan **sisa kredit** → diisi di Pengaturan.
3. **Daftar kata kunci per modul** (mis. SLP: slp, saldo leave, cuti) untuk deteksi otomatis di halaman Buat Tiket.
4. **Nama domain final** (contoh di dokumen: `pms.citius.id`) & **sertifikat penandatangan APK** Citius (untuk App Links).
5. **ID grup WA Support** & nomor WA pengirim (WAHA), serta daftar user awal (username, no. WA, peran).

### Keputusan yang sudah disepakati

| Tanggal | Keputusan |
|---|---|
| 05-12-2026 | **Analisis Developer tidak boleh dilihat customer** (internal tim) |
| 05-12-2026 | **Format No. Tiket mengikuti format Citius** `C-YYMM/NNNN` (mis. `C-2612/0014`) |
| 05-12-2026 | ~~Chatbox auto-create tanpa konfirmasi~~ → **diganti** keputusan halaman Buat Tiket di bawah. Info tidak wajib tetap ditanyakan L1 via WA japri |
| 05-12-2026 | **Nomor tiket dimulai ulang dari `0001`** saat go-live; tiket hasil import juga diberi nomor baru, nomor lama disimpan sebagai No. Tiket Lama |
| 05-12-2026 | Ada fitur **import tiket massal (Excel saja)** — boleh dipakai tim Citius **dan customer** |
| 05-12-2026 | **1 MoU bisa untuk beberapa CR** |
| 05-12-2026 | **1 Dokumen Version Release bisa untuk beberapa CR** (dan Bug fix) |
| 05-12-2026 | **Hanya 1 form tiket**: halaman Buat Tiket gaya chat, dibuka dari tombol **+**; tanpa AI di Fase 1 (deteksi kata kunci); **Kartu Ringkasan editable + tombol Konfirmasi** sebelum tiket dibuat |
| 05-12-2026 | Export laporan bulanan **Excel saja** |
| 05-12-2026 | Bahasa aplikasi: **Indonesia & Inggris** |
| 05-12-2026 | **Sign MoU cukup klik tombol** (tanpa OTP / tanda tangan gambar) |
| 05-12-2026 | **CR hanya bisa dibatalkan selama tahap MoU**. Setelah Under Development tidak bisa dibatalkan, hanya ditutup dengan **potong kredit sesuai MoU**. Perubahan CR saat development = CR lama ditutup (potong kredit) + CR baru |
| 05-12-2026 | Link WA: HP Android → buka APK / tawarkan install / lanjut browser; laptop/desktop → browser |
| 05-12-2026 | Tech: **Drizzle ORM**, **Better Auth**, Capacitor **Opsi A** |
| 05-12-2026 | Target SLA per prioritas, batas UAT (default 5 HK → dianggap OK), saldo & periode kredit, dan aturan sisa kredit **diatur di halaman Pengaturan** |
| 05-12-2026 | Login customer: **username + password** saja |
| 05-12-2026 | Grup WA Support: **1 perwakilan DSSP**, sisanya tim operasional Citius |
| 05-12-2026 | Domain, server hosting, dan aplikasi **milik Citius** |
| 05-12-2026 | **Tidak ada aplikasi iOS** di tahap awal |
| 05-12-2026 | **Status Respon, waktu respon awal & kepatuhan SLA hanya untuk Tim Citius** — dihapus dari halaman & laporan customer (desktop & mobile) |
| 05-12-2026 | Kolom aksi kiri **"Lihat cepat" dihapus** dari semua tabel; aksi hanya di kolom kanan |
| 05-12-2026 | Kredit cukup **Total · Terpakai · Tersedia**; mandays yang dialokasikan ke MoU tetap masuk *Tersedia* sampai dipotong |
| 05-12-2026 | **Tutup CR**: kredit tetap dipotong jika sudah masuk tahap developer; alokasi dikembalikan ke saldo jika masih tahap MoU (logika di backend) |
| 05-12-2026 | **Import Tiket ada di menu Tiket**; pratinjau import bisa edit/hapus per baris |
| 05-12-2026 | Mobile: **bottom nav maks 4 tab**; Customer Beranda/Tiket/MoU/UAT + tombol **+** mengambang ala WhatsApp; Tim Dashboard/Tugas/Tiket/Board; menu lain lewat **⋮ kanan atas**; Super Admin: ⋮ → Master Data/Pengaturan → submenu → halaman edit |
| 05-12-2026 | **Setiap halaman desktop punya padanan mobile** (§12.4) |
| 05-12-2026 | Nomor WA tim (L1–L4) & customer diisi di **halaman Akun** (dengan kirim tes); Super Admin juga bisa mengubah di Master Data → User |
| 05-12-2026 | **Role & Hak Akses fleksibel**: setiap role bisa diatur izinnya per menu/fitur oleh Super Admin, termasuk membuat role baru (§5.1) |
| 05-12-2026 | Ada halaman **Audit Log** (desktop & mobile Super Admin) dan tab **API** di Pengaturan (API key + webhook) |
| 06-12-2026 | **Sidebar desktop bisa disembunyikan/dimunculkan**: rel ikon di ≥ 1024px (tombol / Ctrl+B, diingat), drawer di < 1024px (§12.3) |
| 06-12-2026 | **Aplikasi responsif**: halaman desktop mengikuti lebar jendela, tabel lebar digeser di dalam kartu, panel samping turun ke bawah < 1280px; HP otomatis ke layar mobile padanan (§12.7) |
| 06-12-2026 | **Standar interaksi**: transisi halaman, efek hover/tekan/fokus, toast 4 dtk, dialog dengan **alasan wajib min. 10 karakter** dan checklist wajib untuk Publish Rilis / Kirim MoU (§12.8) |
| 06-12-2026 | Data contoh mockup diseragamkan: MOU-2612-0002 (disetujui, 4 md) = C-2612/0006 + C-2612/0014; MOU-2612-0007 (menunggu TTD Approver, 6 md) = C-2612/0018 + 0022 + 0026; MOU-2612-0008 (draft) = C-2612/0033 + 0035; Budi Santoso = Approver DSSP |

---

## 20. Mockup & Prototype

| Item | Lokasi / cara pakai |
|---|---|
| Mockup desain | `design-mockup-dssp.pen` (pen.dev) — 8 page: 00 Design System & Daftar Isi · 01 Desktop Customer · 02 Desktop Tim · 03 Mobile Customer · 04 Mobile Tim · 04b Mobile Super Admin · 05 Pop-up & State · **06 Prototype (Run)** |
| Prototype klik | Folder `5_ProjectManagementSystem/prototype/` — klik ganda **`Jalankan Prototype.bat`**, lalu buka `http://localhost:8765` (atau page *06 Prototype (Run)* di pen.dev) |
| Fitur prototype | Semua 101 layar; klik tombol/menu/tab/kartu untuk berpindah layar; tombol mulai per peran (Customer/Tim/Super Admin × Desktop/Mobile); tombol **H** menampilkan area klik; checklist **Sudah direview** + catatan per layar → **Unduh catatan** (Markdown) |
| Pembaruan | Prototype memakai gambar hasil export mockup; setiap kali mockup berubah, gambar perlu di-export ulang |

## 21. Riwayat Versi

| Versi | Tanggal | Perubahan utama |
|---|---|---|
| v1.4 | 05-12-2026 | Halaman Buat Tiket tanpa AI + Kartu Ringkasan, aturan batal/ubah CR, sign MoU 1 klik, link WA pintar, Drizzle + Better Auth, halaman Pengaturan, bahasa ID/EN |
| v1.5 | 05-12-2026 | Disesuaikan dengan mockup final: §5.1 **Role & Hak Akses fleksibel**; §11.8 **Audit Log**; tab **API** (API key, webhook) di Pengaturan; §11.4 model kredit **Total/Terpakai/Tersedia** (`ALLOCATE`/`UNALLOCATE` menggantikan `RESERVE`/`RELEASE`); §11.5 pop-up Tutup CR; §7.5 SLA & respon awal **khusus Tim** + Laporan Tim; §7.7 Status Respon tidak tampil ke customer; §7.8 import di menu Tiket + edit/hapus baris pratinjau; §9.6 Tugas Saya vs Board; §11.6 halaman Akun (nomor WA, notifikasi, sesi); §12.3 navigasi (bottom nav maks 4, tombol + mengambang, menu ⋮); §12.4 daftar 101 layar desktop ↔ mobile; §12.6 kolom "Lihat cepat" dihapus; §14 tabel `roles`, `role_permissions`, `api_keys`, `webhooks`; §16 kriteria penerimaan baru; §20 mockup & prototype |
| v1.6 | 06-12-2026 | Frontend hidup & responsif: §12.3 **sidebar bisa disembunyikan/dimunculkan** (rel ikon / drawer); §12.7 baru **Responsif & Perilaku Lintas Perangkat**; §12.8 baru **Interaksi, Transisi & Umpan Balik** (dialog alasan wajib, checklist Publish/Kirim MoU, toast, Ctrl K); §10.3 contoh pesan MoU diselaraskan dengan data aplikasi; §15 NFR responsif & gerak; §16 kriteria penerimaan sidebar/responsif/interaksi; §19 keputusan 06-12-2026 |

---

*Dokumen ini disusun dari SOP Alur Tiket per Level (L1–L4) Paket M&E Intraweb DSSP dan referensi desain Intraweb PT DSSP Power Sumsel.*
