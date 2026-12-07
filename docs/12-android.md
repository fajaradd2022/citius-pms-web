# 12 · Aplikasi Android (Capacitor, Opsi A)

APK Citius PMS adalah **WebView Capacitor 8 yang memuat web app ter-deploy** (`server.url`), bukan salinan statis.
Setiap deploy web langsung berlaku di aplikasi tanpa rilis APK baru (PRD §13.2). APK hanya perlu dibangun ulang bila
konfigurasi native berubah: plugin Capacitor, host App Links, ikon/splash, izin Android, atau versi.

Ringkasan singkat ada di [README §6](../README.md#6-aplikasi-android-capacitor-prd-132-opsi-a); dokumen ini versi lengkapnya.

## Daftar isi

1. [Gambaran](#1-gambaran)
2. [Konfigurasi Capacitor](#2-konfigurasi-capacitor)
3. [Skrip `cap:sync` & `apk:build`](#3-skrip-capsync--apkbuild)
4. [Proyek `android/`](#4-proyek-android)
5. [Build di Android Studio](#5-build-di-android-studio)
6. [Kode web yang sadar-aplikasi](#6-kode-web-yang-sadar-aplikasi)
7. [App Links & `assetlinks.json`](#7-app-links--assetlinksjson)
8. [Alur tawaran install (C-M12)](#8-alur-tawaran-install-c-m12)
9. [Keystore & keamanan](#9-keystore--keamanan)
10. [Uji di emulator](#10-uji-di-emulator)
11. [Checklist rilis APK](#11-checklist-rilis-apk)

---

## 1. Gambaran

```mermaid
flowchart LR
  WA["Link WA<br/>https://pms.fajarsodiq.com/t/C-2612-0014"] --> Q{HP Android?}
  Q -- tidak --> BR[Browser: halaman tujuan]
  Q -- ya, APK terpasang & App Links terverifikasi --> APP["APK: MainActivity<br/>appUrlOpen → router.push(path)"]
  Q -- ya, tanpa APK --> PX["proxy.ts: UA Android,<br/>tanpa 'CitiusPMS-App',<br/>tanpa cookie pms-browser-ok"]
  PX --> CM12["/c-m12?next=/t/…<br/>Install · Lanjut di Browser · Buka di aplikasi"]
  CM12 -- Install --> APK["/download/pms.apk"]
  CM12 -- Lanjut di Browser<br/>(cookie 30 hari) --> BR
  CM12 -- intent:// --> APP
```

| Fitur | Implementasi |
|---|---|
| Memuat web app | `server.url` di [capacitor.config.ts](../capacitor.config.ts) (default `https://pms.fajarsodiq.com`) |
| Penanda aplikasi | `appendUserAgent: "CitiusPMS-App/1.0"` → server tidak menampilkan tawaran install di dalam APK |
| Link WA → aplikasi | Android App Links (`autoVerify`) + `/.well-known/assetlinks.json` |
| Navigasi, tombol Back, status bar, splash | [NativeBridge.tsx](../src/components/app/NativeBridge.tsx) |
| Kamera | `@capacitor/camera` di [ReplyBox.tsx](../src/components/tickets/ReplyBox.tsx) |
| Offline | `capacitor/www/offline.html` (`server.errorPath`) |
| Distribusi | `GET /download/pms.apk` = file `public/download/pms.apk` |

Plugin terpasang (`package.json`, versi dipin): `@capacitor/core` & `@capacitor/android` 8.6.2, `@capacitor/app` 8.1.2,
`@capacitor/camera` 8.2.6, `@capacitor/splash-screen` 8.0.2, `@capacitor/status-bar` 8.0.4, `@capacitor/cli` 8.6.2 (dev).

## 2. Konfigurasi Capacitor

[capacitor.config.ts](../capacitor.config.ts) dibaca saat `npx cap sync` dan ditulis ke
`android/app/src/main/assets/capacitor.config.json` (file hasil generate, di-ignore `android/.gitignore`).

| Kunci | Nilai | Catatan |
|---|---|---|
| `appId` | `ANDROID_APP_ID` atau `id.citius.pms` | Lihat catatan konsistensi di bagian 4 |
| `appName` | `Citius PMS` | |
| `webDir` | `capacitor/www` | Hanya halaman cadangan (`index.html`, `offline.html`), dibuat `cap-sync.mjs` |
| `appendUserAgent` | `CitiusPMS-App/1.0` | Dicek `src/proxy.ts` & `androidInstallOffer()` |
| `server.url` | `CAP_SERVER_URL` atau `https://pms.fajarsodiq.com` (slash akhir dibuang) | |
| `server.cleartext` / `android.allowMixedContent` | `true` hanya bila URL `http://` | Untuk uji lokal |
| `server.androidScheme` | `https` | |
| `server.errorPath` | `offline.html` | Ditampilkan hanya untuk gangguan **jaringan** (tanpa internet, DNS, timeout). Bawaan Capacitor juga memakainya untuk respons HTTP 4xx/5xx - dimatikan di [MainActivity.java](../android/app/src/main/java/id/citius/pms/MainActivity.java) agar halaman verifikasi Cloudflare (403) & halaman 404 tidak tampil sebagai "Tidak ada koneksi" |
| `plugins.SplashScreen` | 3000 ms, auto hide, latar `#DC2626`, tanpa spinner, `CENTER_INSIDE` | |
| `plugins.StatusBar` | style `LIGHT`, latar `#FFFFFF`, tidak menimpa WebView | |

## 3. Skrip `cap:sync` & `apk:build`

### `npm run cap:sync` → [scripts/cap-sync.mjs](../scripts/cap-sync.mjs)

1. Membentuk URL dari `CAP_SERVER_URL` (default `https://pms.fajarsodiq.com`).
2. Menulis `capacitor/www/index.html` (spinner + `location.replace(url)`) dan `capacitor/www/offline.html`
   ("Tidak ada koneksi" ID/EN + tombol **Coba lagi · Retry**, otomatis memuat ulang saat event `online`).
   Halaman ini tidak punya akses plugin Capacitor.
3. Menjalankan `npx cap sync android` dengan `CAP_SERVER_URL` yang sama (kecuali `CAP_SKIP_SYNC` diisi).

Jalankan ulang setiap kali `capacitor.config.ts`, daftar plugin Capacitor, atau URL server berubah.

```powershell
npm run cap:sync                                                # produksi: https://pms.fajarsodiq.com
$env:CAP_SERVER_URL="https://pms-staging.contoh.id"; npm run cap:sync
```

### `npm run apk:build` / `apk:debug` → [scripts/apk-build.mjs](../scripts/apk-build.mjs)

1. Mencari JDK 17–21: `JAVA_HOME` bila diisi; jika tidak, mencoba `C:/Program Files/Android/Android Studio/jbr`,
   `~/.jdks/*`, `~/.gradle/jdks/*` dan memilih yang versinya 17–21. Tidak ketemu → error `JDK 17–21 tidak ditemukan - isi JAVA_HOME.`
2. `node scripts/cap-sync.mjs`.
3. `gradlew(.bat) assembleRelease|assembleDebug -PPMS_HOST=<host dari CAP_SERVER_URL> -PPMS_VERSION=… -PPMS_BUILD=… --no-daemon`.
4. Menyalin APK bertanda tangan (nama file tanpa `unsigned`) dari `android/app/build/outputs/apk/<varian>/` ke
   `public/download/pms.apk`. Tanpa `android/keystore.properties`, APK release tidak ditandatangani → skrip gagal
   dengan pesan `APK bertanda tangan tidak ditemukan …`.

```powershell
$env:CAP_SERVER_URL="https://pms.fajarsodiq.com"; $env:PMS_VERSION="1.1.0"; $env:PMS_BUILD="2"; npm run apk:build
```

> Perhatian: `apk:debug` juga **menimpa** `public/download/pms.apk`. Jangan deploy web setelah build debug tanpa membangun
> ulang release.

## 4. Proyek `android/`

Dihasilkan `npx cap add android` lalu diubah untuk Citius. Modul Capacitor dirujuk dari `../node_modules/@capacitor/*`
([capacitor.settings.gradle](../android/capacitor.settings.gradle), generated) - jalankan `npm install` sebelum membuka
proyek di Android Studio.

| Versi | Nilai | File |
|---|---|---|
| Android Gradle Plugin | 8.13.0 | `android/build.gradle` |
| Gradle wrapper | 8.14.3 - **jangan** dinaikkan ke 9.x (AGP 8.13 butuh API internal Gradle yang dihapus di 9.7) | `android/gradle/wrapper/gradle-wrapper.properties` |
| `minSdk` / `compileSdk` / `targetSdk` | 24 / 36 / 36 | `android/variables.gradle` |
| JVM Gradle | `-Xmx1536m` | `android/gradle.properties` |

### `android/app/build.gradle`

[android/app/build.gradle](../android/app/build.gradle) menambahkan:

- **Properti Gradle** (`-P…` atau `android/gradle.properties`):

  | Properti | Default | Efek |
  |---|---|---|
  | `PMS_HOST` | `pms.fajarsodiq.com` | `manifestPlaceholders.appLinkHost` → host App Links di manifest |
  | `PMS_VERSION` | `1.0.0` | `versionName` |
  | `PMS_BUILD` | `1` | `versionCode` - **wajib naik** setiap rilis agar Android mau meng-update |

- **Signing release** dari `android/keystore.properties` (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`;
  `storeFile` relatif terhadap `android/`). Bila file tidak ada, `signingConfigs.release` tidak dibuat dan varian release
  tidak ditandatangani.
- `applicationId` & `namespace` = `id.citius.pms`, `minifyEnabled false`.

### `AndroidManifest.xml`

[android/app/src/main/AndroidManifest.xml](../android/app/src/main/AndroidManifest.xml):

```xml
<intent-filter android:autoVerify="true">
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="https" />
    <data android:host="${appLinkHost}" />
    <data android:pathPrefix="/t/" />
    <data android:pathPrefix="/rilis/" />
    <data android:path="/board" />
    <data android:path="/tugas" />
    <data android:path="/tiket" />
</intent-filter>
```

- Path sama dengan route group [`(links)`](<../src/app/(links)>) dan `links` di [notify.ts](../src/server/notify.ts).
  Bila menambah jenis link WA baru, tambahkan juga di sini lalu rilis APK baru.
- Link `/mou/…` dihapus di PRD v1.7 (tanpa redirect) beserta `pathPrefix`-nya di `AndroidManifest.xml`. APK lama yang
  masih memuatnya tidak bermasalah (halaman tujuannya 404); APK berikutnya otomatis mengikuti blok di atas.
- `MainActivity` `launchMode="singleTask"` → link yang dibuka saat aplikasi sudah jalan masuk sebagai event `appUrlOpen`.
- Izin: `INTERNET`, `ACCESS_NETWORK_STATE`, `CAMERA` (+ `uses-feature android.hardware.camera required=false`).
- `FileProvider` (`${applicationId}.fileprovider`, `res/xml/file_paths.xml`) untuk plugin kamera.

### Ikon & splash

| Resource | Isi |
|---|---|
| `res/drawable/ic_launcher_foreground_pms.xml` | Vector ikon tiket putih (sama dengan [src/app/icon.svg](../src/app/icon.svg)) - foreground ikon adaptif & ikon splash |
| `res/values/ic_launcher_background.xml` | `#DC2626` |
| `res/mipmap-anydpi-v26/ic_launcher(_round).xml` | Ikon adaptif: latar `@color/ic_launcher_background` + foreground di atas |
| `res/mipmap-*dpi/ic_launcher*.png` | Ikon bitmap untuk launcher lama |
| `res/values/styles.xml` → `AppTheme.NoActionBarLaunch` | Splash Android 12+ (`Theme.SplashScreen`): latar `#DC2626`, ikon `ic_launcher_foreground_pms`, lalu `AppTheme.NoActionBar` |
| `res/drawable*/splash.png` | Aset splash bitmap dari template Capacitor |
| `res/values/strings.xml` | `app_name` / `title_activity_main` = `Citius PMS` |

Mengganti branding: ubah vector foreground + warna latar, perbarui PNG mipmap (Android Studio → *New → Image Asset*),
lalu rilis APK baru.

## 5. Build di Android Studio

1. `npm install` (modul Capacitor Android ada di `node_modules`).
2. `npm run cap:sync` (atau dengan `CAP_SERVER_URL` lain).
3. Buka `android/` - `npx cap open android` atau *File → Open*.
4. **Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle JDK** = JDK **17–21** (mis. `jbr-21`).
   JDK 25 bawaan Android Studio terbaru belum didukung Gradle 8.14.3. Jangan terima saran Android Studio menaikkan Gradle ke 9.x: AGP 8.13 (Capacitor 8) gagal dengan
   `InternalProblems` di Gradle 9.7.
5. Release:
   - *Build → Generate Signed App Bundle / APK…*, atau
   - pilih *Build Variant* `release` lalu *Build → Build APK(s)* - otomatis ditandatangani bila `android/keystore.properties` ada.
   - Properti `PMS_*` bisa diisi di `android/gradle.properties` (mis. `PMS_BUILD=2`) karena Android Studio tidak memakai
     env `apk-build.mjs`.
6. Hasil: `android/app/build/outputs/apk/release/app-release.apk` → salin ke `public/download/pms.apk`.

Alternatif terminal: `npm run apk:build` (langkah 2–6 sekaligus).

## 6. Kode web yang sadar-aplikasi

### `NativeBridge`

[src/components/app/NativeBridge.tsx](../src/components/app/NativeBridge.tsx) dipasang sekali di
[src/app/layout.tsx](../src/app/layout.tsx). Bila `Capacitor.isNativePlatform()` false (browser biasa) ia tidak melakukan
apa pun; plugin di-`import()` dinamis sehingga tidak membebani bundle browser.

| Listener / panggilan | Perilaku |
|---|---|
| `App.addListener("appUrlOpen")` | URL App Link → `router.push(pathname + search + hash)` |
| `App.addListener("backButton")` | `canGoBack` → `history.back()`, selain itu `App.exitApp()` |
| `StatusBar.setStyle(Style.Light)` + `setBackgroundColor("#FFFFFF")` | Status bar putih, ikon gelap |
| `SplashScreen.hide()` | Splash ditutup setelah halaman pertama tampil |

Helper `isNativeApp()` (diekspor dari file yang sama) aman dipanggil di browser - pakai untuk percabangan perilaku native.

### Kamera di kotak balasan

`useAttachments().takePhoto(fallback)` di [ReplyBox.tsx](../src/components/tickets/ReplyBox.tsx):

- Di APK: `Camera.getPhoto({ source: Camera, resultType: Uri, quality: 80, width: 2000, correctOrientation: true })`,
  `webPath` di-`fetch` menjadi `Blob` → `File` `foto-<timestamp>.<format>` → unggah biasa ke `POST /api/files`.
  Batal / izin ditolak diabaikan diam-diam.
- Di browser: memanggil `fallback` = klik `<input type="file" accept="image/*" capture="environment">`.

Batas unggahan sama dengan lampiran lain (10 MB, tipe gambar termasuk `image/jpeg`) - lihat `saveUpload()` di
[files.ts](../src/server/services/files.ts).

## 7. App Links & `assetlinks.json`

Route [src/app/.well-known/assetlinks.json/route.ts](<../src/app/.well-known/assetlinks.json/route.ts>):

```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": { "namespace": "android_app", "package_name": "<ANDROID_APP_ID>", "sha256_cert_fingerprints": ["<ANDROID_CERT_SHA256>", "…"] }
}]
```

- Dibaca dari env **server** saat request (bukan saat build): `ANDROID_APP_ID` (default `id.citius.pms`),
  `ANDROID_CERT_SHA256` (dipisah koma). Tanpa sidik jari → `[]` dan verifikasi gagal.
- `Cache-Control: public, max-age=3600`. Path ini publik di proxy dan juga dilewati matcher (ekstensi `.json`).
- Agar terverifikasi: domain harus **HTTPS dengan sertifikat valid**, host = `PMS_HOST` saat build APK, dan sidik jari =
  sertifikat penandatangan APK yang terpasang.

Ambil sidik jari:

```powershell
keytool -list -v -keystore android/keystore/pms-release.jks -alias citius-pms
# salin nilai "SHA256: AA:BB:…" ke ANDROID_CERT_SHA256 di .env server
```

Cek di perangkat (Android 12+):

```powershell
adb shell pm get-app-links id.citius.pms
adb shell pm verify-app-links --re-verify id.citius.pms
```

Bila tidak cocok, link WA tetap terbuka di browser (lalu tawaran install), bukan error.

## 8. Alur tawaran install (C-M12)

Diimplementasikan di dua lapis agar tetap bekerja walau salah satu terlewati:

1. **[src/proxy.ts](../src/proxy.ts)** - untuk path `/t/…`: bila user-agent `Android`, tidak mengandung
   `CitiusPMS-App`, dan tidak ada cookie `pms-browser-ok` → redirect `/c-m12?next=<path+query>` **sebelum** cek login.
2. **`androidInstallOffer(path)`** di [src/server/screen.ts](../src/server/screen.ts) - dipanggil page
   [`(links)/t/[slug]`](<../src/app/(links)/t/[slug]/page.tsx>) dengan logika yang sama (cookie `pms-browser-ok=1`).

Halaman [`/c-m12`](<../src/app/(mobile)/c-m12/page.tsx>) (publik di proxy, tanpa login):

- `next` disanitasi: harus diawali `/`, bukan `//`, bukan `/c-m12` → selain itu `/`.
- `apkUrl` dari Pengaturan → Umum (`general.apkUrl`, default `/download/pms.apk`).
- `intentUrl = intent://<host><next>#Intent;scheme=https;package=id.citius.pms;end` (host dari `x-forwarded-host`/`host`).

Tombol di [install-offer.tsx](../src/components/customer-mobile/install-offer.tsx):

| Tombol | Aksi |
|---|---|
| **Install** | Unduh `apkUrl` + tampilkan panduan 3 langkah (`customerMobile.install.step1..3`) |
| **Lanjut di Browser** | `localStorage["pms-browser-ok"]` = kedaluwarsa 30 hari + cookie `pms-browser-ok=1; max-age=30 hari` → `router.replace(next)` |
| **Buka di aplikasi** | Link `intent://…` (untuk browser bawaan aplikasi lain) |

Bila localStorage masih berlaku tetapi cookie hilang, komponen menyetel ulang cookie dan langsung lanjut.

Versi & tautan APK yang tampil di halaman Akun (C-D11, C-M10) berasal dari `general.apkVersion` / `general.apkUrl`
(Pengaturan → Umum, SA-M13 / T-D11g).

## 9. Keystore & keamanan

| File | Isi | Di-commit? |
|---|---|---|
| `android/keystore/pms-release.jks` | Kunci penandatangan (alias `citius-pms`) | **Tidak** (`*.jks` di `android/.gitignore`) |
| `android/keystore.properties` | `storeFile=keystore/pms-release.jks`, `storePassword`, `keyAlias=citius-pms`, `keyPassword` | **Tidak** |
| `android/local.properties` | `sdk.dir` lokal | Tidak |

Aturan:

- **Kehilangan keystore = APK baru tidak bisa meng-update APK lama** (user harus uninstall dulu) dan sidik jari App Links
  berubah. Simpan `.jks` + password di password manager / vault tim, dengan cadangan offline.
- Sebelum `git add android/`, pastikan `git status` tidak menampilkan `keystore.properties` atau `*.jks`.
- Jangan menaruh password keystore di `gradle.properties` yang ikut di-commit.
- Membuat keystore baru (hanya bila belum ada / disengaja ganti):
  ```powershell
  keytool -genkeypair -v -keystore android/keystore/pms-release.jks -alias citius-pms -keyalg RSA -keysize 2048 -validity 10000
  ```
  lalu tulis `android/keystore.properties` dan perbarui `ANDROID_CERT_SHA256` di server. `ANDROID_CERT_SHA256` boleh berisi
  dua sidik jari (dipisah koma) selama masa transisi.
- APK diunduh dari server sendiri (bukan Play Store); user perlu mengizinkan "Instal aplikasi tidak dikenal".

## 10. Uji di emulator

`10.0.2.2` adalah alamat host dari dalam emulator Android.

```powershell
# 1) Jalankan DEV server di Docker (port 3005) - lihat alasan di catatan di bawah:
docker compose --profile dev up -d dev
# 2) Sinkronkan APK ke host emulator (http → cleartext otomatis diizinkan):
$env:CAP_SERVER_URL="http://10.0.2.2:3005"; npm run cap:sync
# 3) Jalankan dari Android Studio (Run ▶) atau:
npm run apk:debug
adb install -r public/download/pms.apk
```

Catatan:

- **Pakai dev server, bukan build produksi.** Image produksi (`NODE_ENV=production`) memberi cookie sesi atribut
  `Secure` (terverifikasi: `Set-Cookie: pms.session_token=…; HttpOnly; Secure; SameSite=Lax`). Browser menerima cookie
  `Secure` di `http://localhost`, tetapi WebView emulator membuka `http://10.0.2.2` sehingga cookie ditolak dan login
  terpental ke `/login`. Di dev server cookie tidak `Secure`. Untuk menguji build produksi dari HP/emulator,
  pakai domain HTTPS (staging) atau tunnel HTTPS.
- `next dev` memblokir request dev-asset lintas origin; `10.0.2.2` sudah didaftarkan di `allowedDevOrigins`
  ([next.config.ts](../next.config.ts)).
- App Links tidak bisa diverifikasi untuk `10.0.2.2` (bukan HTTPS). Uji navigasi link dengan
  `adb shell am start -a android.intent.action.VIEW -d "https://pms.fajarsodiq.com/t/C-2612-0014" id.citius.pms`
  (APK harus dibangun dengan `PMS_HOST` itu) atau langsung di dalam aplikasi.
- Samakan `PUBLIC_URL` dengan URL yang dibuka emulator bila link di notifikasi perlu diuji.
- Kembalikan ke produksi sebelum build rilis: `npm run cap:sync` tanpa `CAP_SERVER_URL`.

## 11. Checklist rilis APK

Rilis APK hanya perlu bila ada perubahan native (lihat pembuka). Perubahan web cukup deploy web.

- [ ] `CAP_SERVER_URL` = URL produksi (atau kosong → `https://pms.fajarsodiq.com`); host = domain App Links.
- [ ] `PMS_BUILD` dinaikkan (> versionCode terpasang), `PMS_VERSION` diperbarui.
- [ ] `android/keystore.properties` + `pms-release.jks` tersedia (keystore **yang sama** dengan rilis sebelumnya).
- [ ] `npm run apk:build` sukses → `public/download/pms.apk` diperbarui.
- [ ] Tes di HP fisik: login, buka link WA `/t/…` & `/rilis/…` (masuk aplikasi), tombol Back, kamera di kotak balasan, mode
      pesawat → `offline.html` → **Coba lagi**.
- [ ] `ANDROID_CERT_SHA256` di `.env` server = SHA-256 sertifikat; `https://<host>/.well-known/assetlinks.json` berisi sidik jari.
- [ ] Deploy ulang web agar APK baru ikut di image (`public/` disalin ke image saat build):
      `docker compose --profile prod up -d --build` - lihat [13-deploy-operasional.md](13-deploy-operasional.md#9-publikasi-apk).
- [ ] Pengaturan → Umum: `apkVersion` = `PMS_VERSION` (tampil di halaman Akun).
- [ ] Cadangkan keystore bila baru dibuat.
