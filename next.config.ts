import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/** Bahasa Indonesia & Inggris (PRD §13.1 `next-intl`) - konfigurasi per request di src/i18n/request.ts. */
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Uji aplikasi Android di emulator ke dev server (http://10.0.2.2:3005 = host dari dalam emulator).
  allowedDevOrigins: ["10.0.2.2"],
  // Hanya untuk dev server di Docker Desktop (Windows/macOS) bila event file dari host tidak sampai ke container.
  ...(process.env.NEXT_DEV_POLL_MS ? { watchOptions: { pollIntervalMs: Number(process.env.NEXT_DEV_POLL_MS) } } : {}),
  // Paket Node murni (PDF, Excel) dimuat apa adanya di server, tidak dibundel.
  serverExternalPackages: ["@react-pdf/renderer", "exceljs"],
  experimental: {
    // Unggah file import Excel (maks 5 MB) & lampiran lewat Server Action.
    serverActions: { bodySizeLimit: "12mb" },
  },
};

export default withNextIntl(nextConfig);
