import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { NativeBridge } from "@/components/app/NativeBridge";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Citius PMS · Intraweb DSSP", template: "%s · Citius PMS" },
  description: "Project Management System DSSP - PT Citius Solusi Indonesia",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#DC2626",
};

/** Pulihkan status sidebar (diciutkan/lebar) sebelum halaman tampil, agar tidak berkedip. */
const restoreSidebar = `try{document.documentElement.dataset.sidebar=localStorage.getItem("pms-sidebar")||"expanded"}catch(e){}`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={inter.variable} data-drawer="closed" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: restoreSidebar }} />
        {/* Pesan & bahasa dari src/i18n/request.ts diteruskan otomatis ke client component. */}
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        {/* Aplikasi Android (Capacitor): link WA, tombol Back, status bar - tidak aktif di browser. */}
        <NativeBridge />
      </body>
    </html>
  );
}
