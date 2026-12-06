import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/** Bahasa Indonesia & Inggris (PRD §13.1 `next-intl`) - konfigurasi per request di src/i18n/request.ts. */
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Paket Node murni (PDF, Excel) dimuat apa adanya di server, tidak dibundel.
  serverExternalPackages: ["@react-pdf/renderer", "exceljs"],
  experimental: {
    // Unggah file import Excel (maks 5 MB) & lampiran lewat Server Action.
    serverActions: { bodySizeLimit: "12mb" },
  },
};

export default withNextIntl(nextConfig);
