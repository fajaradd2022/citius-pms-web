# Dokumentasi Pengembang - Citius PMS (Intraweb DSSP)

Referensi teknis lengkap untuk developer yang menjalankan, mengubah, dan men-deploy Citius PMS.
Aturan bisnis bersumber dari [PRD-Project-Management-System-DSSP.md](../PRD-Project-Management-System-DSSP.md);
dokumen di sini menjelaskan **bagaimana** aturan itu diimplementasikan di kode.

> Baru bergabung? Baca berurutan **01 → 03**, jalankan aplikasi dengan **02**, lalu buka bagian yang sesuai tugas Anda.

## Daftar isi

| # | Dokumen | Isi |
|---|---|---|
| 01 | [Arsitektur](01-arsitektur.md) | Gambaran besar: lapisan, alur request, worker & outbox, keputusan desain |
| 02 | [Setup & menjalankan](02-setup-dan-menjalankan.md) | Prasyarat, variabel `.env`, database, dev di host / Docker, skrip npm, masalah umum |
| 03 | [Struktur proyek](03-struktur-proyek.md) | Peta folder, penamaan kode layar ↔ file ↔ rute, tempat menambah kode baru |
| 04 | [Database](04-database.md) | Skema tabel, relasi (ER), migrasi, seed, soft delete, zona waktu |
| 05 | [Auth & RBAC](05-auth-rbac.md) | Better Auth, sesi 90 hari, proxy, `Viewer`, izin per role & menu, guardrail customer |
| 06 | [Alur bisnis](06-alur-bisnis.md) | State machine tiket, SLA jam kerja, ruang lingkup CR di tiket, kredit, CR, Kanban, release, import, mention |
| 07 | [Notifikasi & worker](07-notifikasi-dan-worker.md) | In-app, antrean WhatsApp (WAHA), webhook, template event, job terjadwal |
| 08 | [API & webhook](08-api-dan-webhook.md) | REST API v1 (API key, scope, rate limit), webhook bertanda tangan, Route Handler & Server Action |
| 09 | [Frontend](09-frontend.md) | Route group & layout, layar desktop/mobile, komponen UI, tabel standar, dialog, resep |
| 10 | [Bahasa (i18n)](10-i18n.md) | next-intl tanpa prefix URL, katalog, label & format, teks sistem tersimpan |
| 11 | [Testing](11-testing.md) | Tes integrasi & penerimaan PRD §16, stub Route Handler, verifikasi browser |
| 12 | [Aplikasi Android](12-android.md) | Capacitor Opsi A, App Links, NativeBridge, kamera, keystore, build APK |
| 13 | [Deploy & operasional](13-deploy-operasional.md) | Docker (prod / dev / WAHA), HTTPS, backup, migrasi, runbook |
| 14 | [Konvensi & kontribusi](14-konvensi-dan-kontribusi.md) | Gaya kode, checklist PR, cara menambah kolom / izin / event / pengaturan / export |

Panduan ringkas yang sudah ada:

- [INTEGRATION.md](INTEGRATION.md) - pola menyambungkan layar ke backend (ringkasan cepat bab 06–10).
- [README proyek](../README.md) - cara menjalankan singkat, design token, aturan UI wajib.

## Ringkasan teknologi

| Lapisan | Teknologi |
|---|---|
| Web app | Next.js 16.5 (App Router, Turbopack), React 19, Tailwind CSS v4 |
| Bahasa | next-intl (Indonesia default, Inggris) |
| Database | PostgreSQL 17 + Drizzle ORM (migrasi `drizzle/`) |
| Auth | Better Auth (username + password, sesi 90 hari bergulir) |
| Job & antrean | pg-boss (worker terpisah), outbox WhatsApp & webhook |
| WhatsApp | WAHA (mode dry-run bila `WAHA_URL` kosong) |
| Dokumen | `@react-pdf/renderer` (PDF), ExcelJS (import/export Excel) |
| Aplikasi Android | Capacitor 8 (Opsi A - memuat web app ter-deploy) |
| Deploy | Docker Compose (profil `prod`, `dev`, `wa`) |
