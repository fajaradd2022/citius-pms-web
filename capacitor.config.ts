import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Aplikasi Android Citius PMS - Capacitor **Opsi A** (PRD §13.2): APK memuat web app yang sudah ter-deploy
 * (`server.url`), sehingga setiap update website langsung berlaku di aplikasi tanpa rilis ulang APK.
 *
 * - `CAP_SERVER_URL` (default `https://pms.fajarsodiq.com`): URL web app. Untuk uji lokal di emulator pakai
 *   `http://10.0.2.2:3005` (dev server Docker; 10.0.2.2 = host dari dalam emulator) - cleartext hanya untuk http://.
 *   Build produksi memberi cookie sesi atribut Secure → login di emulator lewat http hanya jalan ke dev server.
 * - User-agent diberi penanda `CitiusPMS-App` → server tidak menawarkan install APK di dalam aplikasi (§10.5).
 * - Tanpa internet WebView membuka `offline.html` lokal ("Tidak ada koneksi - coba lagi", §13.2).
 * Sinkronkan dengan `npm run cap:sync` (menulis URL server ke halaman lokal lalu `cap sync android`).
 */
const serverUrl = (process.env.CAP_SERVER_URL ?? "https://pms.fajarsodiq.com").replace(/\/$/, "");
const cleartext = serverUrl.startsWith("http://");

const config: CapacitorConfig = {
  appId: process.env.ANDROID_APP_ID ?? "id.citius.pms",
  appName: "Citius PMS",
  webDir: "capacitor/www",
  appendUserAgent: "CitiusPMS-App/1.0",
  backgroundColor: "#F9FAFB",
  server: {
    url: serverUrl,
    cleartext,
    androidScheme: "https",
    errorPath: "offline.html",
  },
  android: {
    allowMixedContent: cleartext,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000,
      launchAutoHide: true,
      backgroundColor: "#DC2626",
      showSpinner: false,
      androidScaleType: "CENTER_INSIDE",
    },
    StatusBar: {
      style: "LIGHT",
      backgroundColor: "#FFFFFF",
      overlaysWebView: false,
    },
  },
};

export default config;
