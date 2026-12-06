import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={inter.variable} data-drawer="closed" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: restoreSidebar }} />
        {children}
      </body>
    </html>
  );
}
