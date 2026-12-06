"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { MenuIcon, PanelLeftCloseIcon, PanelLeftOpenIcon, XIcon } from "lucide-react";

/**
 * Sidebar bisa disembunyikan/dimunculkan.
 * - ≥ lg: tombol (atau Ctrl+B) menciutkan sidebar jadi rel ikon; pilihan diingat (localStorage).
 * - < lg: sidebar jadi drawer, dibuka lewat tombol menu di topbar, ditutup lewat ✕ / latar / Esc / pindah halaman.
 * Status ditulis ke atribut <html> sehingga sidebar (server component) cukup memakai varian CSS
 * `sb-collapsed:` dan `drawer-open:` (globals.css). Skrip awal di layout.tsx mencegah kedip saat load.
 */
export const SIDEBAR_KEY = "pms-sidebar";
const html = () => document.documentElement;

export function setCollapsed(collapsed: boolean) {
  html().dataset.sidebar = collapsed ? "collapsed" : "expanded";
  try {
    localStorage.setItem(SIDEBAR_KEY, collapsed ? "collapsed" : "expanded");
  } catch {}
}
export function setDrawer(open: boolean) {
  html().dataset.drawer = open ? "open" : "closed";
}

export function SidebarController() {
  const pathname = usePathname();
  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        if (window.matchMedia("(min-width: 1024px)").matches) setCollapsed(html().dataset.sidebar !== "collapsed");
        else setDrawer(html().dataset.drawer !== "open");
      }
      if (e.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div
      aria-hidden
      onClick={() => setDrawer(false)}
      className="pointer-events-none fixed inset-0 z-[55] bg-ink/45 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 drawer-open:pointer-events-auto drawer-open:opacity-100 lg:hidden"
    />
  );
}

/** Tombol ciutkan/lebarkan (≥ lg) atau tutup drawer (< lg) di kepala sidebar. */
export function SidebarToggle({ tone = "light" }: { tone?: "light" | "dark" }) {
  const cls = tone === "dark" ? "text-ink-3 hover:bg-panel hover:text-white" : "text-ink-2 hover:bg-canvas hover:text-ink";
  const t = useTranslations("nav");
  return (
    <>
      <button
        type="button"
        aria-label={t("collapse")}
        title={t("collapse")}
        onClick={() => setCollapsed(html().dataset.sidebar !== "collapsed")}
        className={`hidden size-[30px] shrink-0 items-center justify-center rounded-[8px] lg:flex ${cls}`}
      >
        <PanelLeftCloseIcon className="size-[17px] sb-collapsed:hidden" />
        <PanelLeftOpenIcon className="hidden size-[17px] sb-collapsed:block" />
      </button>
      <button type="button" aria-label={t("closeMenu")} onClick={() => setDrawer(false)} className={`flex size-[30px] shrink-0 items-center justify-center rounded-[8px] lg:hidden ${cls}`}>
        <XIcon className="size-[18px]" />
      </button>
    </>
  );
}

/** Tombol menu (hamburger) di topbar - hanya tampil saat sidebar menjadi drawer (< lg). */
export function DrawerButton() {
  const t = useTranslations("nav");
  return (
    <button
      type="button"
      aria-label={t("openMenu")}
      onClick={() => setDrawer(true)}
      className="flex size-[40px] shrink-0 items-center justify-center rounded-[10px] outline outline-offset-[-0.5px] outline-line hover:bg-canvas lg:hidden"
    >
      <MenuIcon className="size-[19px] text-ink" />
    </button>
  );
}
