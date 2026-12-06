# Citius PMS · Intraweb DSSP (web)

UI **Project Management System DSSP** hasil export mockup pen.dev (`design-mockup-dssp.pen`) ke
**Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + TypeScript + lucide-react**.

Isinya 101 layar dari mockup (Customer & Tim, desktop & mobile, Super Admin, pop-up). Setiap layar
sudah jadi komponen React dan bisa dibuka sebagai halaman. Ukuran tiap layar sudah dicocokkan
dengan mockup. Navigasi antarlayar memakai alur yang sama dengan prototype klik.
Ini masih **UI statis**: data masih contoh dan belum tersambung ke API.

---

## 1. Menjalankan di VS Code

> **Penting:** salin dulu folder `citius-pms-web` ke disk lokal (misalnya `D:\dev\citius-pms-web`)
> sebelum `npm install`. Jangan menjalankannya di folder Google Drive, karena
> `node_modules` (±300 MB, ribuan file) akan ikut tersinkron dan bikin lambat/konflik.

Kebutuhan: **Node.js 20.9+** (sudah dicoba dengan Node 24) dan npm.

```powershell
cd D:\dev\citius-pms-web
npm install
npm run dev
```

Buka http://localhost:3000. Halaman `/` berisi daftar semua layar; klik salah satu untuk membukanya.
Tombol **"Semua layar"** di kiri bawah membawa Anda kembali ke daftar.

| Perintah            | Fungsi                                    |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Server pengembangan + hot reload          |
| `npm run build`     | Build produksi (sudah diuji: lolos)       |
| `npm run start`     | Menjalankan hasil build                   |
| `npm run typecheck` | Cek TypeScript tanpa build                |

Saat proyek dibuka, VS Code akan menyarankan ekstensi **Tailwind CSS IntelliSense**. Pasang ekstensi
ini supaya autocomplete dan preview warna token (`bg-primary`, `text-ink-2`, ...) muncul.

## 2. Struktur

```
src/
  app/
    layout.tsx            # font Inter (next/font) + globals.css
    globals.css           # design token (warna, radius) -> utilitas Tailwind
    page.tsx              # daftar semua layar
    (screens)/<kode>/     # satu route per layar, mis. /c-d01, /t-m14, /sa-m17
  screens/
    customer-desktop/     # C-D00 … C-D12
    tim-desktop/          # T-D01 … T-D14
    customer-mobile/      # C-M00 … C-M18
    tim-mobile/           # T-M01 … T-M17b
    superadmin-mobile/    # SA-M00 … SA-M18
    popup/                # P-01 … P-05 (papan dialog, toast, empty/loading/error state)
  components/
    layout/CustomerSidebar.tsx   # sidebar customer desktop (prop `active`)
    layout/TimSidebar.tsx        # sidebar tim desktop (prop `active`, `user`)
    layout/DesktopTopbar.tsx     # topbar desktop: judul/remah roti, cari global, ID/EN, lonceng, `actions`
    layout/MobileTabBar.tsx      # CustomerTabBar / TimTabBar (prop `active`)
    layout/StatusBar.tsx         # status bar ponsel (hanya bingkai mockup)
    data-table/TableToolbar.tsx  # toolbar standar SEMUA tabel (PRD §12.6a)
    data-table/TablePagination.tsx # "Menampilkan x–y dari n" + « ‹ 1 2 3 … N › » (PRD §12.6e)
    TicketStatusBadge.tsx        # badge status tiket, label customer / internal (PRD §7.3)
    BackButton.tsx               # tombol kembali (router.back)
    ScreenFrame.tsx              # bingkai tampilan desktop/ponsel + tombol "Semua layar"
  lib/screens.ts                 # registry 101 layar (kode, judul, grup, ukuran, file)
  lib/ticket-status.ts           # status tiket internal -> label customer, warna, aturan aksi (PRD §7.3-7.4)
tools/pen-export/                # skrip konversi + HTML mentah export pen.dev
```

Nama file komponen mengikuti kode dan nama layar di mockup, misalnya
`src/screens/tim-desktop/TD10dMasterDataRoleHakAkses.tsx` untuk layar **T-D10d Master Data – Role & Hak Akses**.
Di bagian atas setiap file ada komentar berisi kode layar, halaman `.pen`, dan node id sumbernya.

## 3. Design token

Semua warna utama dari mockup dipetakan ke token di `src/app/globals.css`:

| Token                                              | Nilai                         | Contoh kelas                     |
| -------------------------------------------------- | ----------------------------- | -------------------------------- |
| `primary` / `primary-hover` / `primary-tint`       | #DC2626 / #B91C1C / #FEE2E2   | `bg-primary`, `text-primary`     |
| `ink` / `ink-soft` / `ink-2` / `ink-3`             | #111827 / #374151 / #6B7280 / #9CA3AF | `text-ink-2`             |
| `canvas` / `surface` / `panel`                     | #F9FAFB / #FFFFFF / #1F2937   | `bg-canvas`, `bg-surface`        |
| `line` / `line-2` / `line-strong`                  | #E5E7EB / #F3F4F6 / #D1D5DB   | `border-line`, `outline-line`    |
| `info`, `success`, `warning` (+ `-tint`, `-dark`)  | biru / hijau / kuning         | `bg-success-tint text-success-dark` |
| `danger-dark`, `purple(-tint)`, `teal`, `navy`     |                               | `bg-purple-tint`                 |

Untuk mengganti tema, ubah nilainya di `:root`. Warna yang jarang dipakai masih ditulis sebagai
hex arbitrer (mis. `bg-[#0F766E]`).

Catatan teknis:

- `line-height` dasar diset `normal` (seperti di pen.dev), bukan 1.5 bawaan Tailwind.
- Border "inside" dari pen.dev diterjemahkan menjadi `outline` + `outline-offset` negatif. Hasilnya
  identik dengan desain dan tidak menggeser layout.

## 4. Aturan yang wajib diikuti (PRD v1.5)

- **Topbar desktop** selalu lewat `<DesktopTopbar>`; jangan menyalin markup topbar ke layar baru.
- **Setiap tabel** memakai `<TableToolbar>` + `<TablePagination>` (urutan Kolom · Excel · PDF · Print ·
  Show rows · Refresh · aksi khusus · Cari). Aksi baris hanya di kolom **Aksi kanan** (tanpa "Lihat cepat").
- **Status tiket** diambil dari `lib/ticket-status.ts`; customer melihat label sederhana, tim melihat enum.
  Contoh tabel berbasis data: `C-D03` (kolom customer PRD §7.7 no. 1–9 & 11–14, kolom Aksi menempel).
- Halaman/laporan/export **customer tidak boleh** menampilkan Status Respon, waktu respon awal, SLA,
  Analisis Developer, Kanban, atau komentar internal.
- Kredit hanya **Total · Terpakai · Tersedia**; menandatangani MoU tidak mengurangi Tersedia
  (`ALLOCATE`), potong saat Release dipublish / Tutup CR (`CONSUME`).
- Satu tiket CR hanya di **satu MoU aktif**; satu tiket hanya di **satu Release**.

### Interaksi & responsif (komponen siap pakai)

| Kebutuhan | Pakai |
| --- | --- |
| Dialog konfirmasi / sheet aksi | `<DialogTrigger dialog="tutup-cr">…</DialogTrigger>` - isi dialog di `components/dialogs/registry.tsx` (alasan wajib, checklist, toast hasil) |
| Notifikasi singkat | `toast("Judul", { description })` atau `<ToastButton message="…">` (`components/ui/toast.tsx`) |
| Saklar, centang, chip pilihan | `<Switch>`, `<Checkbox>`, `<ChoiceGroup>` + `<button data-choice>` (`components/ui/controls.tsx`) |
| Dropdown | `<Popover trigger={…}>` |
| Sidebar | Diciutkan (Ctrl+B / tombol) di ≥ 1024px, jadi drawer di < 1024px; status di `<html data-sidebar / data-drawer>` + varian CSS `sb-collapsed:` / `drawer-open:` |
| Tabel lebar | Baris di dalam `<div data-table-scroll className="w-full overflow-x-auto">` agar menggulir di dalam kartu |
| HP | Layar desktop di layar < 768px pindah otomatis ke padanan mobile (`lib/screen-pairs.ts`); `?view=desktop` untuk memaksa versi desktop |

Transisi antarhalaman memakai React `<ViewTransition>` (lihat `ScreenFrame`), efek hover/tekan/fokus
global ada di `globals.css`, dan semua animasi menghormati `prefers-reduced-motion`.

> Catatan dev: bila kelas Tailwind baru tidak muncul setelah file diubah dari luar editor (mis. disinkron),
> hentikan `npm run dev`, hapus folder `.next`, lalu jalankan lagi.

## 5. Langkah lanjut yang disarankan

Hasil export ini adalah titik awal yang **akurat secara visual**. Ukuran masih tetap (px) dan
datanya masih statis. Urutan refactor yang disarankan:

1. **Layout aplikasi**: pindahkan `CustomerSidebar`/`TimSidebar` ke `layout.tsx` route group
   (mis. `app/(customer)/layout.tsx`) dan buat sidebar `sticky`. Hapus `ScreenFrame` dan
   `StatusBar` untuk versi produksi (`NEXT_PUBLIC_DEVICE_FRAME=false`).
2. **Komponen UI berulang**: ekstrak Button, Badge/Status Pill, Card, Table, Input, Dialog dari
   layar-layar (polanya sudah konsisten, lihat P-01 s.d. P-05) ke `src/components/ui/`.
3. **Responsif**: ganti lebar tetap (`w-[1440px]`, `w-[390px]`) dengan `w-full`/`max-w-*`.
   Gabungkan pasangan desktop dan mobile (mis. C-D03 + C-M06) menjadi satu halaman responsif.
4. **Data & API**: ganti teks contoh dengan data dari backend sesuai PRD §14 (skema) dan §13
   (RBAC), lalu tampilkan menu sesuai hak akses role (PRD §5.1).
5. **Form & interaksi**: elemen bertanda `<button type="button">` dan field input masih
   tampilan saja. Sambungkan ke state/form (mis. react-hook-form + zod).

## 6. Membuat ulang dari mockup

Kalau desain di pen.dev berubah, export ulang layar ke `tools/pen-export/html/<nodeId>.html`
(format *html-tailwind*), lalu jalankan:

```powershell
python tools/pen-export/convert.py tools/pen-export/html tools/pen-export/proto-hotspots.json tools/pen-export/map.json .
```

> Perintah ini **menimpa** `src/screens/` dan `src/app/(screens)/`. Jangan pakai lagi setelah
> layar mulai direfactor manual. Untuk perubahan setelah itu, salin potongan JSX yang perlu saja.

`map.json` berisi aturan link antarlayar (sama dengan prototype). `proto-hotspots.json` berisi
daftar layar dan elemen yang bisa diklik.

---

Sumber desain: `design-mockup-dssp.pen` · PRD: `PRD-Project-Management-System-DSSP.md` (v1.5) ·
Prototype klik: folder `prototype/`.
