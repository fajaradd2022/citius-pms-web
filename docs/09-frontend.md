# 09 · Frontend (App Router, layar, komponen UI)

Panduan lengkap untuk membangun atau mengubah layar di Citius PMS. Ringkasan singkatnya ada di
[INTEGRATION.md](INTEGRATION.md) §1–§5; dokumen ini adalah referensi lengkapnya.

> **Next.js 16.5 berbeda dari yang mungkin Anda kenal.** Baca [AGENTS.md](../AGENTS.md) dan panduan di
> `node_modules/next/dist/docs/` sebelum menulis kode. Hal yang paling sering terlewat:
> `params`/`searchParams` adalah **Promise** (wajib `await`), `middleware` diganti **proxy** (`src/proxy.ts`),
> dan `<ViewTransition>` dari React langsung jalan di App Router tanpa konfigurasi
> (`node_modules/next/dist/docs/app/guides/view-transitions.md`).

Dokumen terkait: arsitektur umum [01-arsitektur.md](01-arsitektur.md) · struktur folder
[03-struktur-proyek.md](03-struktur-proyek.md) · sesi & izin [05-auth-rbac.md](05-auth-rbac.md) ·
endpoint export/import [08-api-dan-webhook.md](08-api-dan-webhook.md) · bahasa [10-i18n.md](10-i18n.md) ·
pengujian [11-testing.md](11-testing.md) · Android [12-android.md](12-android.md) · konvensi kode
[14-konvensi-dan-kontribusi.md](14-konvensi-dan-kontribusi.md).

---

## 1. Routing: route group & URL

Setiap layar mockup punya URL datar sesuai kodenya (`C-D03` → `/c-d03`, `T-D09a` → `/t-d09a`,
`SA-M17` → `/sa-m17`). Route group (folder dalam kurung) tidak muncul di URL; fungsinya hanya memilih
**layout** yang membungkus halaman.

| Route group | Isi | `layout.tsx` | `template.tsx` |
| --- | --- | --- | --- |
| [`(customer)`](../src/app/(customer)/layout.tsx) | `c-d01` … `c-d12` (desktop customer) | `AppShell kind="desktop"` + `DesktopFrame` + `CustomerSidebar` | `PageTransition` |
| [`(team)`](../src/app/(team)/layout.tsx) | `t-d01` … `t-d14` (desktop tim & Super Admin) | `AppShell kind="desktop"` + `DesktopFrame` + `TimSidebar` | `PageTransition` |
| [`(mobile)`](../src/app/(mobile)/layout.tsx) | `c-m00`…`c-m18`, `t-m01`…`t-m17b`, `sa-m00`…`sa-m18` | `AppShell kind="mobile"` + `MobileFrame` | `MobileScroll` |
| [`(patterns)`](../src/app/(patterns)/layout.tsx) | `p-01` … `p-05` (spesifikasi pola mockup) | `notFound()` bila `NODE_ENV === "production"` | – |
| `(screens)` | `c-d00` (mockup login desktop) | – (halaman memakai `ScreenFrame`) | – |
| `(links)` | `/t/[slug]`, `/rilis/[version]`, `/board`, `/tugas`, `/tiket` | – (hanya `redirect`) | – |

Layar MoU (C-D05, C-D08, C-M08, C-M14, T-D07, T-D07a, T-M09, T-M15, T-D11c, SA-M09) dan `/mou/[number]` dihapus di
PRD v1.7 tanpa redirect (URL lama → 404). Ruang lingkup CR tampil sebagai kartu di Diskusi detail tiket
(C-D04 / C-M07 / T-D03 / T-M17) dengan data `getTicketDetail().scope` dan tombol dari `actions` / `team.actions`.

Halaman di luar group:

| Rute | Keterangan |
| --- | --- |
| [`/`](../src/app/page.tsx) | `redirect(homeFor(v, mobile))` atau `/login` |
| [`/login`](../src/app/login/page.tsx) | C-D00 di desktop / C-M01 di HP, dibungkus `ScreenFrame` |
| [`/layar`](../src/app/layar/page.tsx) | Galeri 101 layar (`SCREENS` dari `src/lib/screens.ts`), `notFound()` di produksi |
| `/api/**`, `/.well-known/assetlinks.json` | Route Handler - lihat [08-api-dan-webhook.md](08-api-dan-webhook.md) dan [12-android.md](12-android.md) |

Rute `(links)` adalah tujuan link di pesan WhatsApp (PRD §10.5). Mereka hanya mengalihkan ke layar yang
tepat menurut peran & perangkat, contoh [`(links)/t/[slug]/page.tsx`](../src/app/(links)/t/[slug]/page.tsx):

```tsx
const mobile = await isMobileRequest();
const no = encodeURIComponent(ticketFromSlug(slug));
if (v.orgType === "customer") redirect(`${mobile ? "/c-m07" : "/c-d04"}?no=${no}`);
redirect(`${mobile ? "/t-m17" : "/t-d03"}?no=${no}`);
```

### 1.1 Pohon layout

```mermaid
flowchart TD
  R["app/layout.tsx<br/>html lang, Inter, NextIntlClientProvider, NativeBridge"]
  R --> C["(customer)/layout.tsx"]
  R --> T["(team)/layout.tsx"]
  R --> M["(mobile)/layout.tsx"]
  R --> P["(patterns)/layout.tsx (dev saja)"]
  R --> L["(links)/* - redirect saja"]
  C --> CA["AppShell kind=desktop"] --> CD["DesktopFrame"] --> CS["CustomerSidebar + kolom konten"] --> CT["template.tsx → PageTransition"] --> CP["page.tsx → &lt;Screen/&gt;"]
  T --> TA["AppShell kind=desktop"] --> TD["DesktopFrame"] --> TS["TimSidebar + kolom konten"] --> TT["template.tsx → PageTransition"] --> TP["page.tsx → &lt;Screen/&gt;"]
  M --> MA["AppShell kind=mobile"] --> MF["MobileFrame"] --> MT["template.tsx → MobileScroll"] --> MP["page.tsx → &lt;Screen/&gt;"]
```

**Layout vs template.** `layout.tsx` dipasang sekali dan **tidak** dirender ulang saat berpindah halaman
di group yang sama - karena itu sidebar tetap menempel dan tidak ikut beranimasi (PRD §12.8).
`template.tsx` dibuat ulang setiap navigasi, sehingga animasi masuk halaman berjalan dan area scroll mobile
kembali ke atas. Konsekuensi penting: **otorisasi tidak boleh di layout** - setiap `page.tsx` wajib memanggil
`requireScreen()` (lihat §3).

### 1.2 Root layout

[`src/app/layout.tsx`](../src/app/layout.tsx) melakukan empat hal:

- `lang={locale}` dari `getLocale()` (next-intl, lihat [10-i18n.md](10-i18n.md)).
- Skrip inline `restoreSidebar` membaca `localStorage["pms-sidebar"]` dan menulis `data-sidebar` ke `<html>`
  **sebelum** halaman tampil, supaya sidebar yang diciutkan tidak berkedip. `<html>` juga diberi
  `data-drawer="closed"` dan `suppressHydrationWarning`.
- `<NextIntlClientProvider>` tanpa prop - pesan & locale dari `src/i18n/request.ts` diteruskan otomatis ke
  client component.
- `<NativeBridge />` untuk aplikasi Android (lihat §13).

Metadata root: `title.template = "%s · Citius PMS"`, `viewport.viewportFit = "cover"` (safe area HP),
`themeColor = "#DC2626"`.

---

## 2. Kerangka aplikasi: [`ScreenFrame.tsx`](../src/components/ScreenFrame.tsx)

| Export | Jenis | Fungsi |
| --- | --- | --- |
| `AppShell({ kind, children })` | async server component | `getViewer()` → `sessionOf(v)` + `navCounts(v)` → `<AppProvider>`; memasang `<Toaster/>`, `<DeviceSwitch kind>` (dalam `Suspense`), dan `<GalleryLink/>` bila `DEVICE_FRAME` |
| `DesktopFrame` | server | `min-h-screen bg-canvas` + `<SidebarController/>` + `<div id="overlay-root" className="pointer-events-none fixed inset-0 z-[70]">` |
| `MobileFrame` | server | Bingkai ponsel 390×844 (mode mockup) **atau** layar penuh maks. 480px dengan `pb-[env(safe-area-inset-bottom)]` (produksi). `#overlay-root` berada di dalam layar ponsel |
| `PageTransition({ className })` | server | `<ViewTransition enter="page" exit="page" update="none" default="none">` |
| `MobileScroll` | server | `<div data-scroll-root>` yang menggulir (tanpa scrollbar), menyetel CSS var `--statusbar-h`, membungkus `PageTransition` |
| `ScreenFrame({ kind })` | server | Gabungan semuanya untuk halaman lepas di luar group (login, `p-0x`, `c-d00`) |

`#overlay-root` adalah target portal untuk dialog, sheet, dan toast (`useOverlayRoot()` di
[`ui/overlay.tsx`](../src/components/ui/overlay.tsx)). Di mobile overlay sengaja dibatasi ke layar ponsel
agar sheet tidak keluar dari bingkai mockup. `getScrollRoot()` mengembalikan `[data-scroll-root]` (mobile)
atau `document.documentElement` (desktop) - dipakai `Dialog` untuk mengunci scroll.

### 2.1 Bingkai perangkat: `NEXT_PUBLIC_DEVICE_FRAME`

[`src/lib/device-frame.ts`](../src/lib/device-frame.ts):

```ts
export const DEVICE_FRAME = process.env.NEXT_PUBLIC_DEVICE_FRAME
  ? process.env.NEXT_PUBLIC_DEVICE_FRAME === "true"
  : process.env.NODE_ENV !== "production";
```

Nilainya di-inline saat build (prefix `NEXT_PUBLIC_`), aman dipakai di server & client. **Mengubahnya
memerlukan build ulang.**

| | `DEVICE_FRAME = true` (default dev) | `DEVICE_FRAME = false` (default produksi) |
| --- | --- | --- |
| Layar mobile | Bingkai ponsel 390×844 + `StatusBar` palsu (jam 09:41) | Layar penuh, `StatusBar` diganti pengisi setinggi `env(safe-area-inset-top)` |
| `--statusbar-h` | `52px` | `env(safe-area-inset-top, 0px)` |
| Tombol "Semua layar" (`GalleryLink`) | tampil | tidak |
| Tombol "Versi desktop / mobile" (`DeviceSwitch`) | tampil | tidak (pengalihan otomatis tetap jalan) |
| Judul tab | `"C-D03 Tiket · Citius PMS"` | `"Tiket · Citius PMS"` |

### 2.2 Desktop ↔ mobile: `DeviceSwitch` & `screen-pairs.ts`

PRD §12.7: HP (< 768px) yang membuka halaman desktop **otomatis pindah** ke layar mobile padanannya,
`?view=desktop` memaksa versi desktop. Implementasinya di [`DeviceSwitch.tsx`](../src/components/DeviceSwitch.tsx)
(client) dengan tabel di [`src/lib/screen-pairs.ts`](../src/lib/screen-pairs.ts):

- `DESKTOP_TO_MOBILE` - satu entri per layar desktop (`"/c-d03": "/c-m06"`, `"/t-d11b": "/sa-m08"`, …).
- `MOBILE_TO_DESKTOP` - kebalikannya, ditambah layar mobile tanpa pasangan langsung (`/c-m04`, `/c-m05` →
  `/c-d02`; `/t-m17b`, `/t-m06` → `/t-d03`; `/sa-m03` → `/t-d10`; …).

Perilaku:

1. Query string ikut dibawa (`?no=C-2612/0014` tetap ada), kecuali `view`.
2. Hanya `kind="desktop"` yang dialihkan otomatis: `matchMedia("(max-width: 767px)")` → `router.replace(target)`,
   juga saat jendela diperkecil (`change` listener). Dilewati bila `?view=desktop`.
3. Tombol pindah versi hanya tampil bila `DEVICE_FRAME` (alat bantu review).

**Kenapa pasangan tidak digabung jadi satu halaman responsif?** Mockup desktop dan mobile berbeda struktur
(tabel vs kartu, sidebar vs bottom nav, dialog vs bottom sheet), dan PRD §12.7 secara eksplisit meminta
*pindah ke layar mobile padanannya* - bukan tata letak responsif dari satu layar. Setiap kode layar juga
menjadi referensi PRD/QA, sehingga satu file per kode lebih mudah ditelusuri. Tambahkan pasangan baru di
`screen-pairs.ts` setiap kali membuat layar desktop yang punya versi mobile.

Pengalihan di server (`isMobileRequest()` di [`src/server/screen.ts`](../src/server/screen.ts), deteksi
user-agent) dipakai `/`, `/login`, dan rute `(links)`; pengalihan di client (`DeviceSwitch`) dipakai untuk
halaman desktop yang dibuka langsung.

---

## 3. Pola halaman (`page.tsx`)

Setiap `page.tsx` adalah server component tipis: **jaga akses → ambil data dari service → render layar**.

```tsx
// src/app/(customer)/c-d03/page.tsx
export const generateMetadata = screenMetadata("C-D03");

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D03");
  const query = ticketQueryFrom(await searchParams, { view: "active" });
  const [data, counts] = await Promise.all([listTickets(v, query), countTicketViews(v)]);
  return (
    <Screen
      {...data}
      view={query.view ?? "active"}
      counts={counts}
      canCreate={can(v, "tickets", "create")}
      canImport={can(v, "ticket_import", "create")}
      canExport={can(v, "tickets", "export")}
      orgName={v.orgName}
    />
  );
}
```

Halaman detail ([`c-d04/page.tsx`](../src/app/(customer)/c-d04/page.tsx)) memakai `?no=`; tanpa parameter →
`redirect` ke daftar, `NotFoundError` dari service → `notFound()`:

```tsx
const no = one((await searchParams).no);
if (!no) redirect("/c-d03");
const detail = await getTicketDetail(v, ticketFromSlug(no)).catch((e) => {
  if (e instanceof NotFoundError) notFound();
  throw e;
});
```

| Bagian | Sumber | Catatan |
| --- | --- | --- |
| `requireScreen(code)` | [`src/server/screen.ts`](../src/server/screen.ts) | Belum login → `/login?next=/<kode>`; audience dari prefix kode (`C` customer, `T` vendor, `SA` Super Admin); izin **Lihat** dari `SCREEN_FEATURE[code]`. Gagal → `redirect(homeFor(v, mobile))`. Detail RBAC: [05-auth-rbac.md](05-auth-rbac.md) |
| `SearchParams`, `one()`, `ticketQueryFrom()` | [`src/server/params.ts`](../src/server/params.ts) | `SearchParams = Promise<Record<string, string \| string[] \| undefined>>`; `ticketQueryFrom` membaca `view`, `q`, `page`, `size`, `sort`, `dir` |
| `can(v, feature, perm)` | `src/server/access.ts` | Kirim boolean ke layar sebagai props; tombol tanpa izin **disembunyikan**, bukan di-disable (PRD §12.6a) |
| `screenMetadata(code)` | [`src/i18n/metadata.ts`](../src/i18n/metadata.ts) | Judul tab dari katalog `meta` (kunci = kode layar). Lihat [10-i18n.md](10-i18n.md) §8 |

> **Kode layar harus sama dengan nama folder rute.** `requireScreen` membentuk path login-redirect dari
> `code.toLowerCase()`. Layar yang tidak terdaftar di `SCREEN_FEATURE` hanya dicek audience-nya - selalu
> tambahkan entri saat membuat layar baru.

Halaman publik (tanpa `requireScreen`): `/login`, `/c-m12` (tawaran install APK), `/c-m13` (tidak ada koneksi)
- juga didaftarkan di `PUBLIC` pada [`src/proxy.ts`](../src/proxy.ts).

---

## 4. Konvensi folder `src/screens`

| Folder | Kode | Dipasang di |
| --- | --- | --- |
| `src/screens/customer-desktop/` | C-D00 … C-D12 | `(customer)`; C-D00 di `/login` dan `(screens)/c-d00` |
| `src/screens/tim-desktop/` | T-D01 … T-D14 | `(team)` |
| `src/screens/customer-mobile/` | C-M00 … C-M18 | `(mobile)` |
| `src/screens/tim-mobile/` | T-M01 … T-M17b | `(mobile)` |
| `src/screens/superadmin-mobile/` | SA-M00 … SA-M18 | `(mobile)` |
| `src/screens/popup/` | P-01 … P-05 | `(patterns)` (dev saja) |

Aturan:

- **Nama file** = kode tanpa tanda hubung + nama layar mockup: `CD03DaftarTiketTabelStandar.tsx`,
  `TD10dMasterDataRoleHakAkses.tsx`.
- **Default export** komponen layar; **export type** props bernama `<Kode>Props` (`CD03Props`, `CM06Props`).
- **Komentar kepala** berisi kode & nama layar, node sumber di `design-mockup-dssp.pen`, dan service sumber data:
  ```tsx
  /**
   * C-D03 · Daftar Tiket (Tabel Standar)
   * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node m5w6Y), 1680x1006 px.
   * Data: `listTickets` (PRD §7.7 kolom customer 1–9 & 11–14, §12.6 standar tabel).
   */
  ```
- Layar adalah **server component** (tanpa `"use client"`) yang menerima data lewat props dan memakai
  `useTranslations("<Kode>")` (namespace = kode tanpa tanda hubung, mis. `CD03`, `TM17b`). Bagian interaktif
  dipisah ke `src/components/<domain>/*.tsx` dengan `"use client"` (folder `customer`, `customer-mobile`,
  `team`, `team-mobile`, `admin`, `sa`, `docs`, `board`, `create-ticket`, `tickets`).
- **Layar desktop tidak merender sidebar atau pembungkus.** Kembalikan fragmen yang dimulai dengan
  `DesktopTopbar`:
  ```tsx
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle", { org: p.orgName })} />
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[24px] items-start">…</div>
    </>
  );
  ```
- **Layar mobile merender header & tab bar sendiri** (berbeda per persona): `<StatusBar />`, header
  `sticky top-[var(--statusbar-h)]`, konten, lalu `<CustomerTabBar active="Tiket" />` / `<TimTabBar …/>`.
- Aturan bisnis **tidak** ditulis di layar: tampilkan `actions`/`can`/label dari service
  ([INTEGRATION.md](INTEGRATION.md) §1). Pertahankan kelas Tailwind hasil mockup (ukuran piksel eksplisit seperti
  `text-[13px]`, `gap-[8px]` adalah disengaja).
- Layar yang sudah direfactor **tidak boleh** ditimpa ulang dengan `tools/pen-export/convert.py`
  (lihat README §7).

---

## 5. Navigasi

### 5.1 Sidebar desktop

[`CustomerSidebar.tsx`](../src/components/layout/CustomerSidebar.tsx) dan
[`TimSidebar.tsx`](../src/components/layout/TimSidebar.tsx) adalah client component yang dipasang sekali di
layout group.

| Aspek | Customer | Tim |
| --- | --- | --- |
| Menu aktif | `ACTIVE_BY_PATH[pathname]` (map statis, mis. `/c-d04` → `"Tiket"`) | `activeOf(pathname)`: prefix `/t-d10` → Master Data, `/t-d11` → Pengaturan, sisanya map statis |
| Filter izin | `feature` per item; tampil bila `app.features.includes(feature)` | `features: [{ feature, href }]` - tampil bila salah satu diizinkan, **href ikut fitur pertama yang diizinkan** (mis. Master Data → `/t-d10b` bila tak punya `md_users`) |
| Badge | `count: { of: keyof NavCounts, tone: "neutral" \| "alert" }` | `tone: "muted" \| "alert"` |
| Tombol + Buat Tiket | tampil bila `app.perms.tickets?.create` | – |
| Kotak user | link ke `/c-d11` | link ke `/t-d13`, disorot saat `pathname === "/t-d13"` |
| Label | `useTranslations("nav")` → `customer.<Key>` | `team.<Key>` |

Prop `active` masih diterima untuk menimpa menu aktif, tetapi pada layar normal tidak perlu diisi.
Saat menambah menu: tambahkan item `NAV`, entri `ACTIVE_BY_PATH`/`activeOf`, dan kunci `nav.customer.*` /
`nav.team.*` di `messages/{id,en}/nav.json`.

**Ciutkan & drawer** (PRD §12.3) - [`sidebar-controls.tsx`](../src/components/layout/sidebar-controls.tsx):

| Lebar | Perilaku | Atribut `<html>` | Varian CSS |
| --- | --- | --- | --- |
| ≥ 1024px | `SidebarToggle` atau **Ctrl+B** (`metaKey` di macOS) → rel ikon 76px; disimpan di `localStorage["pms-sidebar"]` | `data-sidebar="collapsed" \| "expanded"` | `sb-collapsed:` |
| < 1024px | `DrawerButton` (☰ di topbar) membuka drawer; tutup lewat ✕, klik latar, Esc, atau ganti `pathname`; Ctrl+B men-toggle drawer | `data-drawer="open" \| "closed"` | `drawer-open:` |

Varian didefinisikan di `globals.css`:

```css
@custom-variant sb-collapsed (&:where([data-sidebar="collapsed"] *));
@custom-variant drawer-open (&:where([data-drawer="open"] *));
```

Kelas bersama ada di [`sidebar-classes.ts`](../src/components/layout/sidebar-classes.ts): `SIDEBAR_FRAME`,
`HIDE_COLLAPSED` (`lg:sb-collapsed:hidden`), `ITEM_COLLAPSED`, `COLLAPSED_DOT` (titik merah pengganti badge).
Karena status ada di atribut `<html>`, komponen tidak perlu state React untuk menyesuaikan tampilan.

### 5.2 Topbar desktop

[`DesktopTopbar`](../src/components/layout/DesktopTopbar.tsx) (wajib dipakai, jangan menyalin markup topbar):

| Prop | Tipe | Efek |
| --- | --- | --- |
| `title` | `string` | Judul `<h1>` |
| `subtitle?` | `string` | Teks kecil di bawah judul (disembunyikan < md) |
| `breadcrumb?` | `string` | Mode **detail**: tampil remah roti + `BackButton`, pencarian global **disembunyikan** |
| `actions?` | `ReactNode` | Elemen di ujung kanan (badge status, tombol halaman) |

Isi kanan selalu: `GlobalSearch` (bukan mode detail) · `LanguageToggle` · `NotificationBell` · `actions`.
Ketiganya ada di [`TopbarControls.tsx`](../src/components/layout/TopbarControls.tsx):

- **`LanguageToggle`** - tombol ID/EN (`aria-pressed`, atribut `lang`). Sudah login → `setLanguageAction(l)`
  (simpan di akun + cookie); belum login → `setGuestLocaleAction(l)` (cookie saja). Action menulis cookie
  sehingga Next.js merender ulang halaman; tidak ada `router.refresh()` tambahan (komentar di kode: hanya
  menggandakan render). Detail: [10-i18n.md](10-i18n.md) §9.
- **`NotificationBell`** - `Popover`; saat dibuka memanggil `notificationsAction()` (judul & isi sudah dirender
  dalam bahasa pembaca). Titik merah dari `app.counts.unread`. Klik item → `markReadAction([id])` lalu
  `router.push(link)`; Ctrl/⌘/Shift/klik tengah dibiarkan membuka tab baru. Ikon per event di `EVENT_STYLE`
  (event baru tanpa entri memakai `BellIcon`). "Lihat semua" → `/t-m16` (tim) atau `/c-m11` (customer).
- **`GlobalSearch`** - **Ctrl+K** memfokuskan input; Enter dengan < 3 karakter → toast `topbar.searchMin`;
  selain itu `router.push` ke `/t-d02?q=…` (vendor) atau `/c-d03?q=…` (customer). Disembunyikan < md.

### 5.3 Tab bar mobile

[`MobileTabBar.tsx`](../src/components/layout/MobileTabBar.tsx) - pill mengambang, maks. 4 tab (PRD §12.3):

| Komponen | Tab | FAB |
| --- | --- | --- |
| `CustomerTabBar` | `CUSTOMER_TABS`: Beranda `/c-m02`, Tiket `/c-m06` (badge `ticketsAction`, termasuk ruang lingkup CR yang menunggu persetujuan), UAT `/c-m15` (`uat`) | `+` → `/c-m03`, tampil bila `perms.tickets.create` |
| `TimTabBar` | `TIM_TABS`: Dashboard `/t-m14`, Tugas `/t-m01` (`tasks`), Tiket `/t-m02` (`inbox`), Board `/t-m03` | – |

Tab tanpa izin Lihat disembunyikan; prop `active` (kunci tab, mis. `"Tiket"`) menandai tab aktif - di mobile
**tidak** diturunkan dari rute. Label dari `nav.tabs.<Key>` (fallback ke kunci bila tidak ada).
`TAB_BAR_AREA_CLASS` membuat bar `sticky bottom-0 … mt-auto`. Sidebar dan tab bar dibungkus
`<ViewTransition name="…">` sehingga tidak ikut animasi halaman.

---

## 6. Konteks aplikasi di client

### 6.1 `useApp`, `useCan`, badge navigasi

[`src/components/app/app-context.tsx`](../src/components/app/app-context.tsx):

```ts
export type NavCounts = { tickets: number; ticketsAction: number; uat: number; inbox: number; tasks: number; unread: number };
export type AppState = (AppSession & { counts: NavCounts }) | null;
```

- `AppSession` (dari `sessionOf()` di `src/server/screen.ts`): `user` (`id`, `name`, `initials`, `username`,
  `roleName`, `roleKey`, `orgName`, `orgType`, `level`, `isSuperAdmin`, `language`), `features`
  (fitur yang punya izin Lihat), `perms`. Tidak memuat data sensitif.
- `counts` dihitung **sekali per render layout** oleh `navCounts(v)` ([`src/server/nav.ts`](../src/server/nav.ts)).
  Setelah Server Action, `revalidatePath("/", "layout")` di `run()` membuat badge ikut segar.
- `useApp()` bernilai `null` di halaman tanpa sesi (login, `/c-m12`). Komponen navigasi memperlakukan `null`
  sebagai "tampilkan semua" (mode mockup).
- `useCan()` → `(feature, perm = "view") => boolean` - **hanya untuk menyembunyikan UI**; penegakan tetap di
  server (service/`requirePermission`).

```tsx
"use client";
const can = useCan();
{can("tickets", "export") && <ExportButton />}
```

### 6.2 `useAction` - memanggil Server Action

[`src/components/app/use-action.ts`](../src/components/app/use-action.ts) membungkus action yang
mengembalikan `ActionResult<T>` (`{ ok: true; data } | { ok: false; error; code? }`,
[`src/lib/action-result.ts`](../src/lib/action-result.ts)):

| Opsi | Efek |
| --- | --- |
| `success?: string \| (data) => string` | Judul toast sukses (tanpa opsi ini, sukses tidak menampilkan toast) |
| `description?: string \| (data) => string \| undefined` | Teks kedua toast |
| `onSuccess?: (data) => void` | Callback (mis. tutup dialog, `router.push`) |
| `refresh?: boolean` | Default `true` → `router.refresh()` dalam `startTransition` |

Gagal → `toast(res.error, { tone: "error" })` (pesan sudah bahasa awam & diterjemahkan oleh `run()`, lihat
[10-i18n.md](10-i18n.md) §6). Exception jaringan → toast `common.networkError`. Hasil: `{ call, pending }`;
`pending` mencakup proses action **dan** refresh, jadi pakai untuk menonaktifkan tombol (PRD §12.8 "tombol
proses tidak bisa diklik ganda").

```tsx
"use client";
const t = useTranslations("customer.uatDecision");
const ok = useAction(uatAcceptAction, {
  success: t("okToast"),
  description: t("okToastDesc", { number }),
  onSuccess: () => listHref && router.push(listHref),
});
<Button loading={ok.pending} onClick={() => ok.call(ticketId)}>{t("ok")}</Button>
```

Server Action sendiri tipis dan selalu lewat `run()` ([`src/server/action.ts`](../src/server/action.ts)):

```ts
"use server";
export async function uatAcceptAction(id: number) {
  return run(async () => {
    await T.uatAccept(await requireViewer(), id);
  });
}
```

`run(fn, { revalidate: false })` untuk aksi baca/draft yang tidak mengubah data halaman. Daftar action ada di
`src/app/actions/{tickets,work,admin,docs,team}.ts`.

### 6.3 Dialog konfirmasi

**Pakai [`src/components/app/confirm-dialog.tsx`](../src/components/app/confirm-dialog.tsx)** untuk semua aksi
berdampak (PRD §12.8 & P-01):

```ts
export type ConfirmSpec = {
  icon: LucideIcon;
  tone: "success" | "danger" | "warning" | "info";
  title: string;
  description: React.ReactNode;
  body?: React.ReactNode;            // mis. <InfoRow label="Dipotong dari saldo" value="2 md" />
  confirm: string;
  confirmIcon?: LucideIcon;
  reason?: { label: string; placeholder: string; presets?: string[]; min?: number; initial?: string };
  ack?: string;                      // checklist wajib, mis. "Sudah di-deploy ke server produksi"
};
```

- `reason` → textarea wajib; tombol konfirmasi nonaktif sampai `text.trim().length >= (min ?? 10)`.
  `presets` menampilkan chip alasan cepat yang mengisi textarea.
- `ack` → kotak centang wajib sebelum tombol aktif (mis. Publish Rilis).
- `onConfirm(text)` harus mengembalikan `Promise<ActionResult>`; dialog **hanya menutup bila `ok`** - pada
  galat, toast dari `useAction` tampil dan dialog tetap terbuka.
- `ConfirmButton` = tombol pemicu + dialog dalam satu komponen (pola paling umum); `ConfirmDialog` bila
  state `open` dikelola sendiri; `InfoRow` untuk baris ringkasan di `body`.

```tsx
<ConfirmButton
  disabled={ok.pending || no.pending}
  className={buttonClass("secondary", "lg", "flex-1")}
  spec={{
    icon: ThumbsDownIcon,
    tone: "warning",
    title: t("rejectTitle"),
    description: t("rejectDesc"),
    reason: { label: t("reasonLabel"), placeholder: t("reasonPlaceholder") },
    confirm: t("rejectConfirm"),
    confirmIcon: ThumbsDownIcon,
  }}
  onConfirm={(note) => no.call(ticketId, note)}
>
  {t("reject")}
</ConfirmButton>
```

Validasi panjang alasan **juga** ada di service (mis. pesan `"Alasan penutupan minimal 10 karakter."`) - UI
hanya memberi umpan balik lebih awal.

> **`src/components/dialogs/registry.tsx` + `DialogTrigger.tsx` adalah peninggalan mockup.** Isinya teks
> Indonesia statis (`"Tutup CR C-2612/0014?"`), toast palsu, dan `TODO (API)`; tidak ada komponen aplikasi
> yang memakainya. Jangan dipakai untuk fitur baru - gunakan `ConfirmButton`/`ConfirmDialog`. Saran di
> README §4 ("`<DialogTrigger dialog="tutup-cr">`") belum diperbarui.

### 6.4 Toast

[`src/components/ui/toast.tsx`](../src/components/ui/toast.tsx) - store modul (`useSyncExternalStore`),
dipasang sekali oleh `AppShell` (`<Toaster/>`).

```ts
toast(title: string, opts?: { description?: string; tone?: "success" | "error" | "info"; duration?: number });
```

Default `tone: "success"`, `duration: 4000` ms (animasi keluar 200 ms sudah termasuk, PRD §12.8/§16), maks. 3
toast sekaligus (`items.slice(-2)` + yang baru). Posisi: atas layar (mobile), kanan-atas lebar 360px (≥ sm).
`ToastButton` hanya untuk pola mockup (toast setelah 450 ms, tanpa action) - untuk aksi sungguhan pakai
`useAction`.

---

## 7. Primitif UI (`src/components/ui/*`) & `cn()`

### 7.1 `cn()`

[`src/lib/cn.ts`](../src/lib/cn.ts) - `twMerge` atas bagian yang truthy; kelas belakangan **menimpa** kelas
Tailwind yang bentrok:

```ts
cn("px-4 h-10", "h-[48px]");                     // "px-4 h-[48px]"
cn("rounded-[12px] p-[20px]", dense && "p-[12px]"); // p-[12px] menang bila dense
```

Semua primitif menggabungkan `className` pemanggil lewat `cn()`, jadi ukuran khusus mockup cukup ditulis di
`className` tanpa `!important`.

### 7.2 Daftar primitif

| File | Export | Ringkasan API |
| --- | --- | --- |
| [`button.tsx`](../src/components/ui/button.tsx) | `Button`, `buttonClass`, `ButtonVariant`, `ButtonSize` | `variant`: `primary` (default), `secondary`, `soft`, `success`, `danger` (= primary), `ghost` · `size`: `sm` (toolbar, teks 13), `md` (default, dialog/form), `lg` (tinggi 48) · `icon`, `iconClassName`, `loading` (spinner + `disabled` + `aria-busy`), `pill`, `href` (dirender sebagai `next/link`), `type` default `"button"` |
| [`badge.tsx`](../src/components/ui/badge.tsx) | `Badge`, `BadgeTone` | `tone`: `gray` (default), `blue`, `yellow`, `purple`, `navy`, `lime`, `green`, `dark` (= `StatusTone` dari `lib/ticket-status.ts`) + `red` · `dot` · `size: "sm" \| "md"` |
| [`card.tsx`](../src/components/ui/card.tsx) | `Card`, `CardHeader` | `Card`: `as` (`section` default, `div`, `article`, `aside`), `padded` (default `true` → `gap-[14px] p-[20px]`; `false` → `overflow-hidden`, untuk tabel) · `CardHeader`: `title`, `description`, `actions` |
| [`field.tsx`](../src/components/ui/field.tsx) | `TextField`, `TextAreaField`, `SelectField`, `CONTROL_CLASS` | `label`, `hint`, `error` (tampil `role="alert"`, set `aria-invalid`), `required` + atribut input bawaan; `SelectField` butuh `options: { value; label }[]`. `CONTROL_CLASS` = gaya kontrol standar untuk input buatan sendiri |
| [`dialog.tsx`](../src/components/ui/dialog.tsx) | `Dialog`, `DialogClose`, `DialogAction` | `Dialog({ open, onClose, label, variant: "center" \| "sheet" })`: portal ke `#overlay-root`, Esc & klik latar menutup, scroll dikunci, fokus ke `input, textarea, [data-autofocus]` lalu kembali ke pemicu; animasi keluar 180 ms. `DialogClose` menutup dialog terdekat (di luar dialog = `router.back()`) |
| [`controls.tsx`](../src/components/ui/controls.tsx) | `Popover`, `Switch`, `Checkbox`, `ChoiceGroup` | `Popover({ trigger, triggerLabel, align, panelClassName, onOpen, children })`, `children` boleh `(close) => …`; tutup lewat klik luar/Esc. `Switch`/`Checkbox`/`ChoiceGroup` **tidak terkontrol** (hanya `defaultChecked`/`defaultIndex`, tanpa `onChange`) - dipakai halaman pola P-0x |
| [`overlay.tsx`](../src/components/ui/overlay.tsx) | `useOverlayRoot`, `getScrollRoot` | Lihat §2 |
| [`toast.tsx`](../src/components/ui/toast.tsx) | `toast`, `Toaster`, `ToastButton` | Lihat §6.4 |

Untuk form sungguhan yang butuh saklar/centang **terkontrol**, pakai `Toggle` dan `Check` dari
[`src/components/admin/settings-ui.tsx`](../src/components/admin/settings-ui.tsx) (`checked` + `onChange`),
bersama `NumberBox`, `TextBox`, `SelectBox`, `ChipEditor`, `SaveBar`, dan hook `useSettingForm(key, initial)`.

### 7.3 Contoh

```tsx
import { Button, buttonClass } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";

<Button href="/c-d02" icon={PlusIcon}>{t("create")}</Button>
<Button variant="secondary" size="sm" loading={save.pending} onClick={() => save.call(form)}>{tc("save")}</Button>

// Link/anchor biasa dengan gaya tombol
<a href="/api/import" download className={buttonClass("ghost", "sm", "hover:bg-surface")}>…</a>

<Badge tone="green" size="sm" dot>{t("active")}</Badge>

<Card>
  <CardHeader title={t("wa.title")} description={t("wa.hint")} actions={<Button size="sm">…</Button>} />
  <TextField label={t("wa.number")} required value={wa} onChange={(e) => setWa(e.target.value)} error={err} />
</Card>

// Kartu tabel: tanpa padding, isi meluap digulir di dalam kartu
<Card as="div" padded={false} className="h-fit shrink-0">…</Card>
```

---

## 8. Tabel data standar (PRD §12.6)

Semua tabel memakai tiga komponen di [`src/components/data-table/`](../src/components/data-table/):

```
┌ TableToolbar ──────────────────────────────────────────────────────────────┐
│ Kolom · Excel · PDF · Print · Show rows · Refresh · [actions] · Cari       │
├ <div data-table-scroll className="w-full overflow-x-auto"> ───────────────┤
│   <div role="table"> header (SortHeader) + baris role="row" ...           │
├ TablePagination ───────────────────────────────────────────────────────────┤
│ Menampilkan 1–10 dari 245 data                         « ‹ 1 2 3 … N › »   │
└────────────────────────────────────────────────────────────────────────────┘
```

Urutan tombol tetap (PRD §12.6a); aksi khusus tabel (Import, aksi massal, …) masuk prop `actions`.
Baris dibungkus `data-table-scroll` agar tabel lebar menggulir di dalam kartu, bukan halaman (PRD §12.7).

### 8.1 `TableToolbar`: mode server vs mode klien

| | Mode server (`server={…}`) | Mode klien (`exportTable={…}` + `onSearch`) |
| --- | --- | --- |
| Kapan | Data dipaginasi & dicari di server (tiket, audit, ledger, release, user, …) | Semua baris sudah dimuat di browser (Tugas Saya, Modul, API key) |
| Pencarian | Ditulis ke URL `?q=` (`router.replace`, `page` dihapus); page server menjalankan query | `onSearch(parsed)` dipanggil; komponen menyaring sendiri dengan `rowMatches()` |
| Show rows | `?size=` (10 = default, tidak ditulis) | `pageSize` + `onPageSizeChange` |
| Info multi | `found = server.total`, `missing = server.notFound` | Tanpa angka "ditemukan" (`found = -1`) |
| Refresh | `router.refresh()` - filter/sort/halaman tetap karena ada di URL | Hanya stempel "Diperbarui HH:MM" + toast |
| Excel/PDF | Tampil bila `server.canExport` | Tampil kecuali `exportTable.canExport === false` |

Tanpa `server`, `onSearch`, maupun `exportTable`, toolbar menyaring baris **statis** di kartu yang sama lewat
atribut `hidden` (dipakai layar mockup lama).

Props lengkap:

| Prop | Fungsi |
| --- | --- |
| `columns?: string[]` | Label kolom untuk dropdown **Kolom** |
| `defaultHidden?: string[]` | Kolom opsional yang tersembunyi default; tombol **Reset** kembali ke sini |
| `onColumnsChange?(hidden: Set<string>)` | Dipanggil setiap kolom ditampilkan/disembunyikan |
| `exportName?` | Nama di toast export (default `"Data"`) |
| `updatedAt?` | Teks awal "Diperbarui …" |
| `actions?` | Tombol khusus tabel sebelum kotak Cari |
| `searchWidth?` | Lebar kotak Cari (default 280) |
| `server?: { table, total, notFound, canExport, columnKeys?, params? }` | Mode server |
| `exportTable?: { table, canExport?, columnKeys? }` | Export untuk mode klien |

**`columnKeys`** memetakan *label kolom yang tampil* → *key export*. Saat Excel/PDF diklik, kolom yang
tersembunyi dibuang dan sisanya dikirim sebagai `cols=key1,key2`. Contoh dari
[`CustomerTicketTable.tsx`](../src/components/tickets/CustomerTicketTable.tsx):

```tsx
<TableToolbar
  updatedAt={tt("updatedAt", { time: updatedAt })}
  exportName={tr("label")}
  columns={toggleable.map(label)}
  …
  server={{ table: "tickets", total, notFound, canExport, columnKeys: Object.fromEntries(toggleable.map((c) => [label(c), c.exportKey!])) }}
/>
```

**URL export** (`exportHref`): `/api/export/<table>?format=xlsx|pdf` + `q` (mode server: dari URL; mode
klien: kata kunci aktif) + `view`, `sort`, `dir` dari URL (kecuali `view=desktop|mobile`, itu pilihan
perangkat) + `server.params` + `cols`. Endpoint mengekspor **seluruh** hasil filter, bukan hanya halaman aktif.
Daftar `table` yang didukung = `case` di `buildExport()` ([`src/server/exports.ts`](../src/server/exports.ts)):
`tickets`, `audit`, `ledger`, `releases`, `users`, `sla-report`, `monthly`, `tasks`, `cards`, `modules`,
`api-keys`. Detail endpoint: [08-api-dan-webhook.md](08-api-dan-webhook.md).

### 8.2 Aturan pencarian

[`search.ts`](../src/components/data-table/search.ts) (`parseSearch`, `rowMatches`) + `TableToolbar`:

| Aturan | Implementasi |
| --- | --- |
| Debounce 400 ms | `setTimeout(…, 400)` di `useEffect` |
| Mode tunggal: min. 3 karakter | `active: q.length >= 3`; < 3 karakter → hint `table.minChars`, tidak mencari |
| Mode multi bila ada `;` | Token dipisah `;`, **semua spasi dibuang**, token < 3 karakter & duplikat dibuang, maks. 100 token, digabung OR |
| Paste dari kolom Excel | `onPaste`: teks berisi baris baru/koma dipecah `[\n,;]+` dan digabung dengan `"; "` |
| Bar info multi | `table.searchingMulti` · `table.found` · `table.notFound` + chip per token (bisa dihapus) + "Hapus semua"; token tidak ditemukan dicoret |
| Tidak ada hasil (tunggal) | `table.noMatch` |
| Tombol ✕ | Mengosongkan input |

Di server, tiket dicari oleh `parseSearch`/`tokenCondition` di `src/server/services/ticket-query.ts` (multi:
No. Tiket/No. Tiket Lama "mengandung", format link WA `C-2612-0014` dinormalkan). Logika server ini terpisah
dari `search.ts` - lihat catatan di bagian akhir.

### 8.3 `TablePagination` & `SortHeader`

```tsx
<TablePagination urlState summary={tt("summary", { from, to, total: p.total })} pageCount={p.pageCount} />
```

- `urlState` → halaman disimpan di `?page=` (halaman 1 tidak ditulis), `router.replace(…, { scroll: false })`.
  Tanpa `urlState`: terkontrol (`page` + `onPageChange`) atau state internal.
- Item halaman: ≤ 5 halaman tampil semua; selebihnya `1 … p-1 p p+1 … N`.
- Elemen akar punya `data-pagination` (dipakai penyaring baris statis).

```tsx
<SortHeader sortKey="reportedAt" className="text-[11px] font-bold uppercase text-ink-2">{label(col)}</SortHeader>
```

`SortHeader` adalah `Link` (`replace`, `scroll={false}`) yang menulis `?sort=<key>&dir=desc|asc` dan menghapus
`page`. Klik kolom yang belum aktif → `desc`; klik lagi → bergantian `asc`/`desc`. `aria-sort` diisi. Kunci sort
tiket yang diterima server: `number`, `reportedAt`, `module`, `title`, `status`, `updatedAt`, `priority`
(`SORTS` di `src/server/params.ts`).

---

## 9. Design token & gaya global

[`src/app/globals.css`](../src/app/globals.css) (Tailwind v4, tanpa `tailwind.config`):

- **Token** di `:root` (`--primary`, `--ink`, `--ink-2`, `--canvas`, `--surface`, `--line`, `--info`,
  `--success`, `--warning`, `--purple`, `--teal`, `--navy`, `--radius`, …) dipetakan ke utilitas lewat
  `@theme inline` (`--color-primary: var(--primary)` → `bg-primary`, `text-primary`, `outline-primary`).
  Alias tambahan: `danger` = `primary`, `danger-tint` = `primary-tint`, `rounded-card` = `--radius` (12px),
  `font-sans` = Inter. Tabel nilai warna ada di README §3; nilai sesuai PRD §12.2.
- **`line-height: normal`** di `html` (seperti pen.dev), bukan 1.5 bawaan Tailwind.
- **Animasi** sebagai utilitas: `animate-fade-in`, `animate-fade-out`, `animate-dialog-in/out`,
  `animate-sheet-in/out`, `animate-toast-in/out`, `animate-pop-in`. Kelas `.stagger` memunculkan anak satu per
  satu (`rise-in`, jeda 30 ms). `.no-scrollbar` menyembunyikan scrollbar.
- **Interaksi global** (`@layer base`): transisi 150 ms; hover `filter: brightness(0.97)`; tekan tombol
  `scale(0.97)`; `:focus-visible` → `outline-color: var(--primary)` dan cincin `box-shadow` 3px untuk kontrol
  non-teks (tautan, tombol, `role=switch|checkbox|tab|menuitem`, …). Field teks memakai garis fokus dari
  `CONTROL_CLASS`; field tanpa garis di dalam kotak bergaris (`.outline-line` yang berisi
  `input.outline-none`) menyalakan garis kotaknya saat fokus.
- **View transition**: `PageTransition` memberi kelas `page` → `::view-transition-old(.page)` (`page-out`
  140 ms) dan `::view-transition-new(.page)` (`page-in` 260 ms, fade + naik 8px). Sidebar/tab bar punya
  `name` sendiri sehingga tidak ikut animasi.
- **Reduce motion**: `@media (prefers-reduced-motion: reduce)` membuat semua animasi, transisi, dan
  `::view-transition-*` 1 ms (PRD §12.8).

Warna yang jarang dipakai ditulis sebagai hex arbitrer (`bg-[#0F766E]`). Border "inside" dari pen.dev
diterjemahkan menjadi `outline outline-offset-[-0.5px] outline-line` - tidak menggeser layout.

---

## 10. Mention `@Nama` di diskusi tiket

[`src/components/tickets/mentions.tsx`](../src/components/tickets/mentions.tsx):

- **`useMentions({ ticketId, internal, textareaRef, text, setText })`** dipakai `ReplyBox`. Mengetik `@` di awal
  teks/setelah spasi (`TRIGGER = /(^|\s)@([^@\n]{0,30})$/`) memuat kandidat lewat
  `mentionCandidatesAction(ticketId, internal)` - **di-cache per mode** publik/internal. Maks. 6 kandidat
  (`MAX_SHOWN`), ↑/↓ pilih, Enter/Tab sisipkan `@Nama `, Esc tutup. Kata kunci berspasi tanpa hasil menutup
  daftar (dianggap kalimat biasa).
- Kembalian: `onChange(value, caret)`, `onKeyDown(e)` (`true` bila tombol dipakai daftar), `mentionIds()`,
  `reset()`, `popup` (elemen listbox untuk dirender di atas textarea), `textareaProps` (atribut ARIA combobox).
- `mentionIds()` hanya mengembalikan id yang namanya **masih tertulis** `@Nama` di teks saat dikirim.
  `ReplyBox` mengirim `{ internal, attachmentIds, mentionIds }`; server memvalidasi ulang kandidat dan mengirim
  notifikasi `ticket_mention` (aturan di [06-alur-bisnis.md](06-alur-bisnis.md) dan
  [07-notifikasi-dan-worker.md](07-notifikasi-dan-worker.md)).
- **`MentionText({ body, mentions })`** menyorot `@Nama` yang benar-benar di-mention di `TicketThread`
  (mention ke diri sendiri: `bg-primary-tint`; orang lain: `bg-info-tint`).

---

## 11. Aplikasi Android: `NativeBridge`

[`src/components/app/NativeBridge.tsx`](../src/components/app/NativeBridge.tsx) dipasang di root layout dan
hanya aktif bila `Capacitor.isNativePlatform()`: plugin `@capacitor/app`, `splash-screen`, `status-bar`
diimpor dinamis; `appUrlOpen` (App Links) → `router.push(path)`; tombol Back Android → `history.back()` atau
keluar aplikasi. Di browser tidak memuat plugin apa pun. Detail build, App Links, dan kamera:
[12-android.md](12-android.md).

---

## 12. Resep

### 12.1 Menambah layar desktop baru

Contoh fiktif: layar tim **T-D15 Laporan Kunjungan** dengan padanan mobile **T-M18** (`listVisits`, `VisitRow`,
`createVisitAction` di resep ini hanyalah nama contoh).

1. **Izin layar** - tambahkan ke `SCREEN_FEATURE` di [`src/server/screen.ts`](../src/server/screen.ts):
   `"T-D15": "reports"`. (Fitur baru di RBAC → lihat [05-auth-rbac.md](05-auth-rbac.md).)
2. **Service** - fungsi baca di `src/server/services/*.ts` yang menerima `Viewer` dan menegakkan izin
   (`requirePermission`). Aturan bisnis hanya di sini.
3. **Layar** - `src/screens/tim-desktop/TD15LaporanKunjungan.tsx`:
   ```tsx
   import { useTranslations } from "next-intl";
   import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
   import { Card } from "@/components/ui/card";

   /**
    * T-D15 · Laporan Kunjungan
    * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node …).
    * Data: `listVisits` (PRD §…).
    */
   export type TD15Props = { rows: VisitRow[]; canExport: boolean };

   export default function TD15LaporanKunjungan(p: TD15Props) {
     const t = useTranslations("TD15");
     return (
       <>
         <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
         <div className="flex w-full flex-col gap-[20px] p-[24px]">
           <Card as="div" padded={false}>{/* tabel, lihat 12.2 */}</Card>
         </div>
       </>
     );
   }
   ```
4. **Rute** - `src/app/(team)/t-d15/page.tsx` (nama folder = kode huruf kecil):
   ```tsx
   import { can } from "@/server/access";
   import { requireScreen } from "@/server/screen";
   import Screen from "@/screens/tim-desktop/TD15LaporanKunjungan";
   import { screenMetadata } from "@/i18n/metadata";

   export const generateMetadata = screenMetadata("T-D15");

   export default async function Page() {
     const v = await requireScreen("T-D15");
     return <Screen rows={await listVisits(v)} canExport={can(v, "reports", "export")} />;
   }
   ```
5. **Teks** - `messages/id/TD15.json` + `messages/en/TD15.json`, dan kunci `"T-D15"` di
   `messages/{id,en}/meta.json` ([10-i18n.md](10-i18n.md) §11).
6. **Menu** - bila layar punya menu sendiri: item `NAV` + `activeOf()` di `TimSidebar.tsx` dan kunci
   `nav.team.<Key>`; bila sub-halaman menu yang ada, cukup tambahkan ke map `activeOf`.
7. **Padanan mobile** - `"/t-d15": "/t-m18"` di `DESKTOP_TO_MOBILE` ([`screen-pairs.ts`](../src/lib/screen-pairs.ts)).
8. **(Opsional)** entri di `SCREENS` ([`src/lib/screens.ts`](../src/lib/screens.ts)) agar muncul di galeri `/layar`.
9. Verifikasi: `npx tsc --noEmit`, `npm test` (termasuk paritas i18n), buka layar di 1280/1024/800px dan di HP
   ([11-testing.md](11-testing.md)).

### 12.2 Menambah tabel dengan export (mode server)

1. **Service** - kembalikan `{ rows, total, page, size, pageCount, notFound }` dari query yang menerima
   `q/page/size/sort/dir`.
2. **Page** - baca parameter dari `await searchParams` (pakai `one()`), panggil service, kirim
   `canExport={can(v, "<fitur>", "export")}`.
3. **Komponen tabel** (client):
   ```tsx
   "use client";
   import { TableToolbar } from "@/components/data-table/TableToolbar";
   import { SortHeader } from "@/components/data-table/SortHeader";

   const COLS = [
     { key: "date", sort: "date", label: t("cols.date") },
     { key: "customer", label: t("cols.customer") },
   ];
   const [hidden, setHidden] = useState<Set<string>>(new Set());

   <TableToolbar
     exportName={t("exportName")}
     columns={COLS.map((c) => c.label)}
     onColumnsChange={setHidden}
     server={{ table: "visits", total, notFound, canExport, columnKeys: Object.fromEntries(COLS.map((c) => [c.label, c.key])) }}
   />
   <div data-table-scroll className="w-full overflow-x-auto">
     <div role="table" aria-label={t("label")} className="w-max min-w-full">
       <div role="row" className="flex h-[41px] border-y border-line bg-canvas">
         {COLS.filter((c) => !hidden.has(c.label)).map((c) => (
           <div role="columnheader" key={c.key}>
             {c.sort ? <SortHeader sortKey={c.sort}>{c.label}</SortHeader> : c.label}
           </div>
         ))}
       </div>
       {/* baris role="row" … kolom Aksi di kanan (PRD §12.6c) */}
     </div>
   </div>
   ```
4. **Pagination** di bawah, dalam `Card padded={false}` yang sama:
   `<TablePagination urlState summary={tt("summary", { from, to, total })} pageCount={pageCount} />`.
5. **Export** - tambahkan `case "visits"` di `buildExport()` ([`src/server/exports.ts`](../src/server/exports.ts)):
   `requirePermission(v, …, "export"/"view")`, ambil **semua** baris hasil filter (`q` dari parameter),
   kembalikan `{ title, subtitle, columns: pickColumns([...], cols), rows }`. Kolom `key` harus sama dengan
   nilai di `columnKeys`. Judul, subjudul, dan header ditulis Indonesia lalu tambahkan terjemahannya di
   [`src/i18n/export-terms.ts`](../src/i18n/export-terms.ts) (`TERMS` / `SUBTITLES`).
6. Tes export di `tests/acceptance.test.ts` (pola "Excel/PDF di semua tabel", [11-testing.md](11-testing.md)).

Mode klien: ganti `server` dengan `exportTable={{ table, columnKeys }}`, isi `onSearch`, `pageSize`,
`onPageSizeChange`, dan saring/paginasi di komponen - contoh lengkap di
[`src/components/team/TaskTable.tsx`](../src/components/team/TaskTable.tsx).

### 12.3 Menambah dialog

**Konfirmasi aksi berdampak** - `ConfirmButton` + `useAction` (§6.3). Untuk aksi yang butuh alasan, isi
`reason`; untuk checklist, isi `ack`; validasi minimal tetap dijaga di service.

**Dialog form** - `Dialog` dari `ui/dialog.tsx`; tutup di `onSuccess`:

```tsx
"use client";
const [open, setOpen] = useState(false);
const create = useAction(createVisitAction, { success: t("created"), onSuccess: () => setOpen(false) });

<Button size="sm" icon={PlusIcon} onClick={() => setOpen(true)}>{t("add")}</Button>
<Dialog open={open} onClose={() => setOpen(false)} label={t("addTitle")}>
  <form
    onSubmit={(e) => { e.preventDefault(); void create.call(form); }}
    className="flex w-full max-w-[480px] flex-col gap-[14px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]"
  >
    <h2 className="text-[17px] font-bold text-ink">{t("addTitle")}</h2>
    <TextField label={t("name")} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
    <div className="flex justify-end gap-[10px]">
      <DialogClose className={buttonClass("secondary")}>{tc("cancel")}</DialogClose>
      <Button type="submit" loading={create.pending}>{tc("save")}</Button>
    </div>
  </form>
</Dialog>
```

**Bottom sheet mobile** - `variant="sheet"` (panel dirender di bawah `#overlay-root` layar ponsel). Contoh nyata:
`src/components/team-mobile/BoardMoveSheet.tsx`, `src/components/customer-mobile/ticket-actions.tsx`.

---

## 13. Catatan & ketidaksesuaian yang diketahui

Didokumentasikan apa adanya (belum diperbaiki):

- **Dialog registry mockup** (`src/components/dialogs/registry.tsx`, `DialogTrigger.tsx`) tidak dipakai
  komponen mana pun dan berisi teks statis; README §4 masih menyarankannya.
- **Preferensi tabel tidak disimpan**: pilihan Kolom & Show rows hanya state komponen/URL; tabel
  `user_table_prefs` (PRD §12.6g) belum dipakai (`TODO (API)` di kepala `TableToolbar`).
- **Siklus sort** `SortHeader` hanya `desc ↔ asc`; PRD §12.6b meminta "naik → turun → kembali default".
- **Print** memanggil `window.print()`; toolbar & paginasi `print:hidden`, tetapi sidebar dan topbar belum
  punya gaya cetak (PRD §12.6a "tanpa sidebar & tombol").
- **Dua `parseSearch`**: client (`data-table/search.ts`) hanya memecah `;`, membuang token < 3 karakter dan
  membatasi 100 token; server (`ticket-query.ts`) memecah `; \n \t \r ,` tanpa batas token/panjang. Karena
  client menulis input mentah (`query.trim()`) ke `?q=`, token pendek tetap dicari di server.
- **Komentar route export** (`src/app/api/export/[table]/route.ts`) dan INTEGRATION.md §4 hanya menyebut 8 tabel;
  `buildExport` mendukung 12 (+ `tasks`, `cards`, `modules`, `api-keys`).
- Beberapa teks UI masih literal: `aria-label="Tutup notifikasi"` di `Toaster`, daftar kolom fallback
  `["No. Tiket", …]` dan `exportName = "Data"` di `TableToolbar`, toast `LanguageToggle` (sengaja dwibahasa),
  judul metadata halaman pola `p-0x`.
- `Switch`/`Checkbox`/`ChoiceGroup` di `ui/controls.tsx` tidak terkontrol dan hanya dipakai halaman pola;
  README §4 menyebutnya sebagai komponen siap pakai.
- Komentar `screen-pairs.ts` merujuk PRD §12.4 untuk aturan pindah otomatis; aturannya ada di PRD §12.7
  (§12.4 berisi daftar pasangan).
